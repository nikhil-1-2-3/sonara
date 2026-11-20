// SONORA YouTube Audio Engine for Genuine Studio Recordings
declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
    YT?: any;
  }
}

class YouTubeAudioEngine {
  public static extractVideoId(input: string): string {
    if (!input) return "";
    const match = input.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    if (match) return match[1];
    if (input.includes("_")) {
      const part = input.split("_")[0];
      if (/^[\w-]{11}$/.test(part)) return part;
    }
    if (/^[\w-]{11}$/.test(input)) return input;
    return input;
  }

  private player: any = null;
  private isReady = false;
  private timer: any = null;
  private pendingVideoId: string | null = null;
  private pendingStartSeconds = 0;
  private currentVideoId: string | null = null;
  private hasTriggeredEnded = false;
  private isTransitioning = false;
  private currentVolume = 85;
  private onTimeUpdateCallback: ((current: number, total: number) => void) | null = null;
  private onStateChangeCallback: ((isPlaying: boolean, isEnded: boolean) => void) | null = null;
  private onErrorCallback: ((errorCode: number, videoId: string | null) => void) | null = null;

  init() {
    if (this.player || typeof window === "undefined") return;

    // Create in-viewport non-zero container so Chromium doesn't suspend iframe audio decoding
    let container = document.getElementById("sonora-youtube-player");
    if (!container) {
      container = document.createElement("div");
      container.id = "sonora-youtube-player";
      container.style.position = "fixed";
      container.style.bottom = "0px";
      container.style.right = "0px";
      container.style.width = "200px";
      container.style.height = "160px";
      container.style.opacity = "0.001";
      container.style.pointerEvents = "none";
      container.style.zIndex = "-999";
      document.body.appendChild(container);
    }

    // Load YouTube IFrame API script if not loaded
    if (window.YT && window.YT.Player) {
      this.instantiatePlayer();
    } else {
      const prevHandler = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (prevHandler) prevHandler();
        this.instantiatePlayer();
      };

      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        const firstScriptTag = document.getElementsByTagName("script")[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      }
    }
  }

  private instantiatePlayer() {
    if (this.player || typeof window === "undefined" || !window.YT || !window.YT.Player) return;

    try {
      this.player = new window.YT.Player("sonora-youtube-player", {
        height: "160",
        width: "200",
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            this.isReady = true;
            if (this.player.unMute) {
              this.player.unMute();
            }
            if (this.player.setVolume) {
              this.player.setVolume(this.currentVolume);
            }
            if (this.pendingVideoId) {
              const vid = this.pendingVideoId;
              const sec = this.pendingStartSeconds || 0;
              this.pendingVideoId = null;
              this.pendingStartSeconds = 0;
              this.play(vid, sec);
            }
          },
          onStateChange: (event: any) => {
            // YT.PlayerState: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 video cued
            if (event.data === 1) {
              // Playing
              this.isTransitioning = false;
              this.hasTriggeredEnded = false;
              this.startTimer();
              if (this.onStateChangeCallback) this.onStateChangeCallback(true, false);
            } else if (event.data === 3) {
              // Buffering
              this.isTransitioning = true;
            } else if (event.data === 2) {
              // Paused
              this.stopTimer();
              if (!this.isTransitioning && this.onStateChangeCallback) {
                this.onStateChangeCallback(false, false);
              }
            } else if (event.data === 0) {
              // Ended
              if (!this.hasTriggeredEnded) {
                this.hasTriggeredEnded = true;
                this.stopTimer();
                if (this.onStateChangeCallback) this.onStateChangeCallback(false, true);
              }
            }
          },
          onError: (err: any) => {
            const errorCode = typeof err?.data === "number" ? err.data : 0;
            console.warn("[YouTube Audio Engine Error]", errorCode, "for video:", this.currentVideoId);
            this.stopTimer();
            this.isTransitioning = false;
            if (this.onErrorCallback) {
              this.onErrorCallback(errorCode, this.currentVideoId);
            }
          },
        },
      });
    } catch (err) {
      console.warn("[YouTube Instantiate Error]", err);
    }
  }

  private startTimer() {
    this.stopTimer();
    this.timer = setInterval(() => {
      if (this.player && this.player.getCurrentTime && this.player.getDuration) {
        const cur = this.player.getCurrentTime() || 0;
        const dur = this.player.getDuration() || 0;
        if (this.onTimeUpdateCallback) {
          this.onTimeUpdateCallback(cur, dur);
        }

        // Dual End Detection: If song reaches within 0.5s of total duration, trigger completion
        if (dur > 5 && cur >= dur - 0.5 && !this.hasTriggeredEnded) {
          this.hasTriggeredEnded = true;
          this.stopTimer();
          if (this.onStateChangeCallback) {
            this.onStateChangeCallback(false, true);
          }
        }
      }
    }, 250);
  }

  private stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  play(videoId: string, startSeconds = 0) {
    const cleanId = YouTubeAudioEngine.extractVideoId(videoId);
    this.init();
    this.currentVideoId = cleanId;
    this.hasTriggeredEnded = false;
    this.isTransitioning = true;

    if (!this.isReady || !this.player || !this.player.loadVideoById) {
      this.pendingVideoId = cleanId;
      this.pendingStartSeconds = startSeconds;
      return;
    }

    // Small timeout ensures YouTube player state transition doesn't conflict
    setTimeout(() => {
      try {
        if (this.player && this.player.loadVideoById) {
          this.player.loadVideoById({
            videoId: cleanId,
            startSeconds: Math.max(0, Math.floor(startSeconds)),
          });
          if (this.player.unMute) {
            this.player.unMute();
          }
          if (this.player.setVolume) {
            this.player.setVolume(this.currentVolume);
          }
          if (this.player.playVideo) {
            this.player.playVideo();
          }
        }
      } catch (err) {
        console.warn("[YouTube Play Error]", err);
      }
    }, 50);
  }

  pause() {
    this.isTransitioning = false;
    if (this.player && this.player.pauseVideo) {
      this.player.pauseVideo();
    }
  }

  resume() {
    this.isTransitioning = false;
    if (this.player && this.player.playVideo) {
      if (this.player.unMute) {
        this.player.unMute();
      }
      if (this.player.setVolume) {
        this.player.setVolume(this.currentVolume);
      }
      this.player.playVideo();
    }
  }

  seek(seconds: number) {
    this.hasTriggeredEnded = false;
    if (this.player && this.player.seekTo) {
      this.player.seekTo(seconds, true);
    }
  }

  setVolume(vol: number) {
    // vol is 0 to 1, YouTube takes 0 to 100
    this.currentVolume = Math.round(vol * 100);
    if (this.player && this.player.setVolume) {
      this.player.setVolume(this.currentVolume);
    }
  }

  setMute(mute: boolean) {
    if (this.player) {
      if (mute && this.player.mute) this.player.mute();
      else if (!mute && this.player.unMute) {
        this.player.unMute();
        this.player.setVolume(this.currentVolume);
      }
    }
  }

  getCurrentVideoId(): string | null {
    return this.currentVideoId;
  }

  onTimeUpdate(cb: (current: number, total: number) => void) {
    this.onTimeUpdateCallback = cb;
  }

  onStateChange(cb: (isPlaying: boolean, isEnded: boolean) => void) {
    this.onStateChangeCallback = cb;
  }

  onError(cb: (errorCode: number, videoId: string | null) => void) {
    this.onErrorCallback = cb;
  }
}

export const ytAudio = new YouTubeAudioEngine();
export { YouTubeAudioEngine };


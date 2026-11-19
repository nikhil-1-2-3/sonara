import { create } from "zustand";
import { TrackSummary, AudioQuality, RightsType } from "@sonora/contracts";

const DEFAULT_INITIAL_TRACK: TrackSummary = {
  id: "aBB7a",
  title: "Nashe Si Chadh Gayi (Arijit Singh)",
  durationSeconds: 238,
  artistId: "art-arijit",
  artistName: "Arijit Singh",
  albumTitle: "Befikre / YRF Hits",
  coverUrl: "https://val002.open-audio-validator.com/content/QmdCnPVkNifbVL6c7zSBLxz7bKti8oyQJug4F6zidNqVPa/480x480.jpg",
  audioUrl: "https://api.audius.co/v1/tracks/aBB7a/stream?app_name=SONORA",
  audioQuality: AudioQuality.LOSSLESS,
  licenseType: RightsType.CREATIVE_COMMONS,
};

interface PlayerState {
  currentTrack: TrackSummary | null;
  queue: TrackSummary[];
  currentIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  isRepeat: boolean;
  isFullPlayerOpen: boolean;
  audioElement: HTMLAudioElement | null;

  // Actions
  initAudio: () => void;
  playTrack: (track: TrackSummary, newQueue?: TrackSummary[]) => void;
  togglePlay: () => void;
  pause: () => void;
  resume: () => void;
  seek: (seconds: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  setFullPlayerOpen: (open: boolean) => void;
  addToQueue: (track: TrackSummary) => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: DEFAULT_INITIAL_TRACK,
  queue: [DEFAULT_INITIAL_TRACK],
  currentIndex: 0,
  isPlaying: false,
  isLoading: false,
  currentTime: 0,
  duration: 238,
  volume: 0.85,
  isMuted: false,
  isShuffle: false,
  isRepeat: false,
  isFullPlayerOpen: false,
  audioElement: null,

  initAudio: () => {
    if (get().audioElement) return;

    const audio = new Audio();
    audio.volume = get().volume;
    audio.preload = "auto";

    audio.ontimeupdate = () => {
      set({ currentTime: audio.currentTime, duration: audio.duration || get().duration || 0 });
    };

    audio.onloadstart = () => {
      set({ isLoading: true });
    };

    audio.oncanplay = () => {
      set({ isLoading: false });
    };

    audio.onwaiting = () => {
      set({ isLoading: true });
    };

    audio.onplaying = () => {
      set({ isPlaying: true, isLoading: false });
    };

    audio.onerror = () => {
      const track = get().currentTrack;
      console.warn("[Player Error] Source failed:", audio.src, audio.error);
      set({ isLoading: false });

      // Fallback: if external URL fails, attempt through local streaming proxy
      if (track && !audio.src.includes("/api/v1/streaming/stream/")) {
        console.log("[Player] Attempting fallback proxy for track:", track.id);
        audio.src = `/api/v1/streaming/stream/${track.id}`;
        audio.play().catch((err) => {
          console.warn("[Player Fallback Error]", err);
        });
      }
    };

    audio.onended = () => {
      if (get().isRepeat) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        get().nextTrack();
      }
    };

    audio.onplay = () => set({ isPlaying: true });
    audio.onpause = () => set({ isPlaying: false });

    // Set initial track source so play can be triggered immediately
    audio.src = DEFAULT_INITIAL_TRACK.audioUrl || `https://api.audius.co/v1/tracks/${DEFAULT_INITIAL_TRACK.id}/stream?app_name=SONORA`;

    set({ audioElement: audio });
  },

  playTrack: (track: TrackSummary, newQueue?: TrackSummary[]) => {
    let audio = get().audioElement;
    if (!audio) {
      get().initAudio();
      audio = get().audioElement;
    }

    if (!audio) return;

    const queue = newQueue && newQueue.length > 0 ? newQueue : (get().queue.length > 0 ? get().queue : [track]);
    const index = queue.findIndex(t => t.id === track.id);

    set({
      currentTrack: track,
      queue,
      currentIndex: index >= 0 ? index : 0,
      isPlaying: true,
      isLoading: true,
      currentTime: 0,
      duration: track.durationSeconds || 0,
    });

    const streamUrl = track.audioUrl || `https://api.audius.co/v1/tracks/${track.id}/stream?app_name=SONORA`;

    audio.src = streamUrl;
    audio.currentTime = 0;
    audio.play().then(() => {
      set({ isPlaying: true, isLoading: false });
    }).catch((err) => {
      console.warn("[Player Play Error]", err);
      // If direct play had issues, try local streaming endpoint
      if (!streamUrl.includes("/api/v1/streaming/stream/")) {
        audio!.src = `/api/v1/streaming/stream/${track.id}`;
        audio!.play().then(() => {
          set({ isPlaying: true, isLoading: false });
        }).catch((proxyErr) => {
          console.error("[Player Proxy Play Error]", proxyErr);
          set({ isPlaying: false, isLoading: false });
        });
      } else {
        set({ isPlaying: false, isLoading: false });
      }
    });

    // Media Session API integration
    if ("mediaSession" in navigator && track) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.artistName,
          album: track.albumTitle || "SONORA Desi",
          artwork: track.coverUrl ? [{ src: track.coverUrl, sizes: "512x512", type: "image/jpeg" }] : [],
        });
        navigator.mediaSession.setActionHandler("play", () => get().resume());
        navigator.mediaSession.setActionHandler("pause", () => get().pause());
        navigator.mediaSession.setActionHandler("nexttrack", () => get().nextTrack());
        navigator.mediaSession.setActionHandler("previoustrack", () => get().prevTrack());
      } catch (msErr) {
        console.debug("[MediaSession Notice]", msErr);
      }
    }
  },

  togglePlay: () => {
    let audio = get().audioElement;
    if (!audio) {
      get().initAudio();
      audio = get().audioElement;
    }

    if (!audio || !get().currentTrack) return;

    if (get().isPlaying) {
      audio.pause();
    } else {
      if (!audio.src || audio.src === "") {
        const track = get().currentTrack!;
        audio.src = track.audioUrl || `https://api.audius.co/v1/tracks/${track.id}/stream?app_name=SONORA`;
      }
      audio.play().catch((err) => {
        console.warn("[Toggle Play Error]", err);
      });
    }
  },

  pause: () => {
    const audio = get().audioElement;
    if (audio) audio.pause();
  },

  resume: () => {
    const audio = get().audioElement;
    if (audio && get().currentTrack) {
      audio.play().catch((err) => {
        console.warn("[Resume Error]", err);
      });
    }
  },

  seek: (seconds: number) => {
    const audio = get().audioElement;
    if (audio) {
      audio.currentTime = seconds;
      set({ currentTime: seconds });
    }
  },

  nextTrack: () => {
    const { queue, currentIndex, isShuffle } = get();
    if (queue.length === 0) return;

    let nextIndex = currentIndex + 1;
    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else if (nextIndex >= queue.length) {
      nextIndex = 0; // loop back
    }

    const next = queue[nextIndex];
    if (next) {
      get().playTrack(next, queue);
    }
  },

  prevTrack: () => {
    const { queue, currentIndex, currentTime } = get();
    if (currentTime > 3) {
      get().seek(0);
      return;
    }

    if (queue.length === 0) return;
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : queue.length - 1;
    const prev = queue[prevIndex];
    if (prev) {
      get().playTrack(prev, queue);
    }
  },

  setVolume: (val: number) => {
    const clamped = Math.max(0, Math.min(1, val));
    const audio = get().audioElement;
    if (audio) {
      audio.volume = clamped;
    }
    set({ volume: clamped, isMuted: clamped === 0 });
  },

  toggleMute: () => {
    const audio = get().audioElement;
    const { isMuted, volume } = get();
    if (!audio) return;

    if (isMuted) {
      audio.volume = volume > 0 ? volume : 0.5;
      set({ isMuted: false });
    } else {
      audio.volume = 0;
      set({ isMuted: true });
    }
  },

  toggleShuffle: () => set(state => ({ isShuffle: !state.isShuffle })),
  toggleRepeat: () => set(state => ({ isRepeat: !state.isRepeat })),
  setFullPlayerOpen: (open: boolean) => set({ isFullPlayerOpen: open }),

  addToQueue: (track: TrackSummary) => {
    set(state => ({
      queue: [...state.queue, track],
    }));
  },
}));

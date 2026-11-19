import { create } from "zustand";
import { TrackSummary, AudioQuality, RightsType } from "@sonora/contracts";
import { ytAudio } from "../services/youtubeAudioEngine.js";

const DEFAULT_INITIAL_TRACK: TrackSummary = {
  id: "BddP6PYo2gs", // Kesariya - Brahmastra
  title: "Kesariya",
  durationSeconds: 268,
  artistId: "art-arijit-singh",
  artistName: "Arijit Singh & Pritam",
  albumTitle: "Brahmāstra: Part One – Shiva",
  coverUrl: "https://i.ytimg.com/vi/BddP6PYo2gs/hqdefault.jpg",
  audioUrl: "https://www.youtube.com/watch?v=BddP6PYo2gs",
  audioQuality: AudioQuality.LOSSLESS,
  licenseType: RightsType.EXCLUSIVE_LICENSE,
};

function isYouTubeTrack(track: TrackSummary): boolean {
  if (track.audioUrl && (track.audioUrl.includes("youtube.com") || track.audioUrl.includes("youtu.be"))) {
    return true;
  }
  // Standard YouTube video IDs are 11 characters (e.g. BddP6PYo2gs, 4NRXx6U8ABQ)
  return /^[a-zA-Z0-9_-]{11}$/.test(track.id);
}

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
  duration: 268,
  volume: 0.85,
  isMuted: false,
  isShuffle: false,
  isRepeat: false,
  isFullPlayerOpen: false,
  audioElement: null,

  initAudio: () => {
    // Initialize YouTube Audio Engine callbacks
    ytAudio.init();
    ytAudio.onTimeUpdate((current, total) => {
      set({ currentTime: current, duration: total || get().duration });
    });
    ytAudio.onStateChange((playing, isEnded) => {
      if (isEnded) {
        if (get().isRepeat) {
          ytAudio.seek(0);
          ytAudio.resume();
        } else {
          get().nextTrack();
        }
      } else {
        set({ isPlaying: playing, isLoading: false });
      }
    });

    if (get().audioElement) return;

    const audio = new Audio();
    audio.volume = get().volume;
    audio.preload = "auto";

    audio.ontimeupdate = () => {
      set({ currentTime: audio.currentTime, duration: audio.duration || get().duration || 0 });
    };

    audio.onended = () => {
      if (get().isRepeat) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        get().nextTrack();
      }
    };

    audio.onplay = () => set({ isPlaying: true, isLoading: false });
    audio.onpause = () => set({ isPlaying: false });

    set({ audioElement: audio });
  },

  playTrack: (track: TrackSummary, newQueue?: TrackSummary[]) => {
    get().initAudio();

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

    // Check if YouTube genuine studio track
    if (isYouTubeTrack(track)) {
      // Pause HTML5 audio if playing
      const audio = get().audioElement;
      if (audio) audio.pause();

      ytAudio.play(track.id);
    } else {
      // Standard MP3 audio
      ytAudio.pause();

      const audio = get().audioElement;
      if (audio) {
        const streamUrl = track.audioUrl || `/api/v1/streaming/stream/${track.id}`;
        audio.src = streamUrl;
        audio.currentTime = 0;
        audio.play().catch((err) => {
          console.warn("[HTML5 Play Error]", err);
        });
      }
    }

    // Media Session API integration
    if ("mediaSession" in navigator && track) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.artistName,
          album: track.albumTitle || "SONORA Studio Masters",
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
    get().initAudio();
    const track = get().currentTrack;
    if (!track) return;

    if (isYouTubeTrack(track)) {
      if (get().isPlaying) {
        ytAudio.pause();
      } else {
        ytAudio.resume();
      }
    } else {
      const audio = get().audioElement;
      if (!audio) return;
      if (get().isPlaying) {
        audio.pause();
      } else {
        audio.play().catch(() => {});
      }
    }
  },

  pause: () => {
    const track = get().currentTrack;
    if (track && isYouTubeTrack(track)) {
      ytAudio.pause();
    } else {
      const audio = get().audioElement;
      if (audio) audio.pause();
    }
  },

  resume: () => {
    const track = get().currentTrack;
    if (track && isYouTubeTrack(track)) {
      ytAudio.resume();
    } else {
      const audio = get().audioElement;
      if (audio) audio.play().catch(() => {});
    }
  },

  seek: (seconds: number) => {
    const track = get().currentTrack;
    if (track && isYouTubeTrack(track)) {
      ytAudio.seek(seconds);
    } else {
      const audio = get().audioElement;
      if (audio) {
        audio.currentTime = seconds;
      }
    }
    set({ currentTime: seconds });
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
    ytAudio.setVolume(clamped);

    const audio = get().audioElement;
    if (audio) {
      audio.volume = clamped;
    }
    set({ volume: clamped, isMuted: clamped === 0 });
  },

  toggleMute: () => {
    const { isMuted, volume } = get();
    if (isMuted) {
      const restoreVol = volume > 0 ? volume : 0.8;
      ytAudio.setMute(false);
      ytAudio.setVolume(restoreVol);
      const audio = get().audioElement;
      if (audio) audio.volume = restoreVol;
      set({ isMuted: false });
    } else {
      ytAudio.setMute(true);
      const audio = get().audioElement;
      if (audio) audio.volume = 0;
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

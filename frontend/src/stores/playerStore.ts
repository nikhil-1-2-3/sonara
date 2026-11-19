import { create } from "zustand";
import { TrackSummary } from "@sonora/contracts";

interface PlayerState {
  currentTrack: TrackSummary | null;
  queue: TrackSummary[];
  currentIndex: number;
  isPlaying: boolean;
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
  currentTrack: null,
  queue: [],
  currentIndex: -1,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.8,
  isMuted: false,
  isShuffle: false,
  isRepeat: false,
  isFullPlayerOpen: false,
  audioElement: null,

  initAudio: () => {
    if (get().audioElement) return;

    const audio = new Audio();
    audio.volume = get().volume;

    audio.ontimeupdate = () => {
      set({ currentTime: audio.currentTime, duration: audio.duration || 0 });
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

    set({ audioElement: audio });
  },

  playTrack: (track: TrackSummary, newQueue?: TrackSummary[]) => {
    let audio = get().audioElement;
    if (!audio) {
      get().initAudio();
      audio = get().audioElement;
    }

    if (!audio) return;

    const queue = newQueue || (get().queue.length > 0 ? get().queue : [track]);
    const index = queue.findIndex(t => t.id === track.id);

    set({
      currentTrack: track,
      queue,
      currentIndex: index >= 0 ? index : 0,
      isPlaying: true,
      currentTime: 0,
    });

    if (track.audioUrl) {
      audio.src = track.audioUrl;
      audio.currentTime = 0;
      audio.play().catch((err) => {
        console.warn("[Player Play Error]", err);
      });
    }

    // Media Session API integration
    if ("mediaSession" in navigator && track) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artistName,
        album: track.albumTitle || "SONORA",
        artwork: track.coverUrl ? [{ src: track.coverUrl, sizes: "512x512", type: "image/jpeg" }] : [],
      });
      navigator.mediaSession.setActionHandler("play", () => get().resume());
      navigator.mediaSession.setActionHandler("pause", () => get().pause());
      navigator.mediaSession.setActionHandler("nexttrack", () => get().nextTrack());
      navigator.mediaSession.setActionHandler("previoustrack", () => get().prevTrack());
    }
  },

  togglePlay: () => {
    const audio = get().audioElement;
    if (!audio || !get().currentTrack) return;

    if (get().isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
    }
  },

  pause: () => {
    const audio = get().audioElement;
    if (audio) audio.pause();
  },

  resume: () => {
    const audio = get().audioElement;
    if (audio && get().currentTrack) audio.play().catch(() => {});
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


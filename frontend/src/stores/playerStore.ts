import { create } from "zustand";
import { TrackSummary, AudioQuality, RightsType } from "@sonora/contracts";
import { ytAudio, YouTubeAudioEngine } from "../services/youtubeAudioEngine.js";
import { api } from "../services/api.js";
import { useUserTasteStore } from "./userTasteStore.js";

const STORAGE_KEY = "sonora_player_persistence_v2";

interface PersistedState {
  currentTrack: TrackSummary | null;
  queue: TrackSummary[];
  currentIndex: number;
  currentTime: number;
  duration: number;
  volume: number;
  isPlaying: boolean;
  isAutoplay: boolean;
  isShuffle: boolean;
  isRepeat: boolean;
}

const ID_MIGRATION: Record<string, string> = {
  "r_0Jj33qCX8": "LK7-_dgAVQE", // Tauba Tauba
  "IJq0ywgH7Gk": "Umqb9KENgmk", // Tum Hi Ho
  "n_FCrCQ6-9U": "C9OmyNRyz4E", // 295
  "D-YDEusLEW8": "34Na4j8AVgA", // Starboy
  "vxT8u6Y4q5U": "GWNrPJyRTcA", // Chuttamalle
  "gvyUuxdRdR4": "iAIBF2ngbWY", // Pehle Bhi Main
  "cl0a3i2wFcc": "mH_LFkWxpI0", // Lover
};

function loadPersistedState(): PersistedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const state: PersistedState = JSON.parse(raw);
    if (state.currentTrack && ID_MIGRATION[state.currentTrack.id]) {
      state.currentTrack.id = ID_MIGRATION[state.currentTrack.id];
      state.currentTrack.coverUrl = `https://i.ytimg.com/vi/${state.currentTrack.id}/hq720.jpg`;
      state.currentTrack.audioUrl = `https://www.youtube.com/watch?v=${state.currentTrack.id}`;
    }
    if (state.queue && Array.isArray(state.queue)) {
      state.queue = state.queue.map(t => {
        if (ID_MIGRATION[t.id]) {
          return {
            ...t,
            id: ID_MIGRATION[t.id],
            coverUrl: `https://i.ytimg.com/vi/${ID_MIGRATION[t.id]}/hq720.jpg`,
            audioUrl: `https://www.youtube.com/watch?v=${ID_MIGRATION[t.id]}`,
          };
        }
        return t;
      });
    }
    return state;
  } catch {
    return null;
  }
}

function savePersistedState(data: Partial<PersistedState>) {
  if (typeof window === "undefined") return;
  try {
    const prev = loadPersistedState() || ({} as PersistedState);
    const updated = { ...prev, ...data };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {}
}

const DEFAULT_INITIAL_TRACK: TrackSummary = {
  id: "BddP6PYo2gs", // Kesariya - Brahmastra
  title: "Kesariya",
  durationSeconds: 268,
  artistId: "art-arijit-singh",
  artistName: "Arijit Singh & Pritam",
  albumTitle: "Brahmāstra: Part One – Shiva",
  coverUrl: "https://i.ytimg.com/vi/BddP6PYo2gs/hq720.jpg",
  audioUrl: "https://www.youtube.com/watch?v=BddP6PYo2gs",
  audioQuality: AudioQuality.LOSSLESS,
  licenseType: RightsType.EXCLUSIVE_LICENSE,
};

const initialSaved = loadPersistedState();

function isYouTubeTrack(track: TrackSummary): boolean {
  if (track.audioUrl && (track.audioUrl.includes("youtube.com") || track.audioUrl.includes("youtu.be"))) {
    return true;
  }
  const cleanId = YouTubeAudioEngine.extractVideoId(track.id);
  return /^[a-zA-Z0-9_-]{11}$/.test(cleanId);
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
  isAutoplay: boolean;
  isFullPlayerOpen: boolean;
  audioElement: HTMLAudioElement | null;

  // Actions
  initAudio: () => void;
  restorePlayback: () => void;
  playTrack: (track: TrackSummary, newQueue?: TrackSummary[], startSeconds?: number) => void;
  togglePlay: () => void;
  pause: () => void;
  resume: () => void;
  seek: (seconds: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  handleTrackEnded: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  toggleAutoplay: () => void;
  setFullPlayerOpen: (open: boolean) => void;
  addToQueue: (track: TrackSummary) => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: initialSaved?.currentTrack || DEFAULT_INITIAL_TRACK,
  queue: initialSaved?.queue && initialSaved.queue.length > 0 ? initialSaved.queue : [initialSaved?.currentTrack || DEFAULT_INITIAL_TRACK],
  currentIndex: initialSaved?.currentIndex || 0,
  isPlaying: false,
  isLoading: false,
  currentTime: initialSaved?.currentTime || 0,
  duration: initialSaved?.duration || (initialSaved?.currentTrack?.durationSeconds || 268),
  volume: initialSaved?.volume ?? 0.85,
  isMuted: false,
  isShuffle: initialSaved?.isShuffle ?? false,
  isRepeat: initialSaved?.isRepeat ?? false,
  isAutoplay: initialSaved?.isAutoplay ?? true,
  isFullPlayerOpen: false,
  audioElement: null,

  initAudio: () => {
    // Initialize YouTube Audio Engine callbacks
    ytAudio.init();
    ytAudio.onTimeUpdate((current, total) => {
      set({ currentTime: current, duration: total || get().duration });

      // Periodically persist state so refresh never loses the playback position
      savePersistedState({
        currentTrack: get().currentTrack,
        queue: get().queue,
        currentIndex: get().currentIndex,
        currentTime: current,
        duration: total || get().duration,
        volume: get().volume,
        isPlaying: get().isPlaying,
        isAutoplay: get().isAutoplay,
        isShuffle: get().isShuffle,
        isRepeat: get().isRepeat,
      });
    });

    ytAudio.onStateChange((playing, isEnded) => {
      if (isEnded) {
        get().handleTrackEnded();
      } else {
        set({ isPlaying: playing, isLoading: false });
        savePersistedState({ isPlaying: playing });
      }
    });

    ytAudio.onError((code, videoId) => {
      console.warn("[PlayerStore Received YouTube Error]", code, "for video:", videoId);
      set({ isLoading: false });
      // If embed error 150/101/100, wait briefly and try next track without fast cascading loops
      setTimeout(() => {
        if (get().isPlaying) {
          get().nextTrack();
        }
      }, 1500);
    });

    // Window beforeunload listener captures the exact current playback position
    if (typeof window !== "undefined" && !(window as any)._sonoraUnloadAttached) {
      (window as any)._sonoraUnloadAttached = true;
      window.addEventListener("beforeunload", () => {
        savePersistedState({
          currentTrack: get().currentTrack,
          queue: get().queue,
          currentIndex: get().currentIndex,
          currentTime: get().currentTime,
          duration: get().duration,
          volume: get().volume,
          isPlaying: get().isPlaying,
          isAutoplay: get().isAutoplay,
          isShuffle: get().isShuffle,
          isRepeat: get().isRepeat,
        });
      });
    }

    if (get().audioElement) return;

    const audio = new Audio();
    audio.volume = get().volume;
    audio.preload = "auto";

    audio.ontimeupdate = () => {
      set({ currentTime: audio.currentTime, duration: audio.duration || get().duration || 0 });
    };

    audio.onended = () => {
      get().handleTrackEnded();
    };

    audio.onplay = () => {
      set({ isPlaying: true, isLoading: false });
      savePersistedState({ isPlaying: true });
    };
    audio.onpause = () => {
      set({ isPlaying: false });
      savePersistedState({ isPlaying: false });
    };

    set({ audioElement: audio });
  },

  restorePlayback: () => {
    const saved = loadPersistedState();
    if (!saved || !saved.currentTrack || !saved.isPlaying) return;

    const track = saved.currentTrack;
    const startSec = Math.max(0, Math.floor(saved.currentTime || 0));

    // Restore state and resume audio right from the exact second
    get().playTrack(track, saved.queue, startSec);

    // In case browser policy blocked autoplay on refresh, resume on first user interaction
    const handleFirstInteraction = () => {
      if (!get().isPlaying && isYouTubeTrack(track)) {
        const ytId = YouTubeAudioEngine.extractVideoId(track.audioUrl || "") || YouTubeAudioEngine.extractVideoId(track.id);
        ytAudio.play(ytId || track.id, get().currentTime || startSec);
        set({ isPlaying: true });
      }
      window.removeEventListener("click", handleFirstInteraction);
      window.removeEventListener("touchstart", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };

    window.addEventListener("click", handleFirstInteraction, { once: true });
    window.addEventListener("touchstart", handleFirstInteraction, { once: true });
    window.addEventListener("keydown", handleFirstInteraction, { once: true });
  },

  playTrack: (track: TrackSummary, newQueue?: TrackSummary[], startSeconds = 0) => {
    get().initAudio();

    const queue = newQueue && newQueue.length > 0 ? newQueue : (get().queue.length > 0 ? get().queue : [track]);
    const index = queue.findIndex(t => t.id === track.id);

    set({
      currentTrack: track,
      queue,
      currentIndex: index >= 0 ? index : 0,
      isPlaying: true,
      isLoading: true,
      currentTime: startSeconds,
      duration: track.durationSeconds || 0,
    });

    savePersistedState({
      currentTrack: track,
      queue,
      currentIndex: index >= 0 ? index : 0,
      isPlaying: true,
      currentTime: startSeconds,
      duration: track.durationSeconds || 0,
    });

    // Record interaction in User Taste Profile & Listening History
    try {
      useUserTasteStore.getState().recordListen(track);
    } catch {}

    // Check if YouTube genuine studio track
    if (isYouTubeTrack(track)) {
      // Pause HTML5 audio if playing
      const audio = get().audioElement;
      if (audio) audio.pause();

      const ytId = YouTubeAudioEngine.extractVideoId(track.audioUrl || "") || YouTubeAudioEngine.extractVideoId(track.id);
      ytAudio.play(ytId || track.id, startSeconds);
    } else {
      // Standard MP3 audio
      ytAudio.pause();

      const audio = get().audioElement;
      if (audio) {
        const streamUrl = track.audioUrl || `/api/v1/streaming/stream/${track.id}`;
        audio.src = streamUrl;
        audio.currentTime = startSeconds;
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

    if (get().isPlaying) {
      get().pause();
    } else {
      get().resume();
    }
  },

  pause: () => {
    const track = get().currentTrack;
    set({ isPlaying: false });
    savePersistedState({ isPlaying: false });

    if (track && isYouTubeTrack(track)) {
      ytAudio.pause();
    } else {
      const audio = get().audioElement;
      if (audio) audio.pause();
    }
  },

  resume: () => {
    const track = get().currentTrack;
    if (!track) return;

    set({ isPlaying: true, isLoading: false });
    savePersistedState({ isPlaying: true });

    if (isYouTubeTrack(track)) {
      const ytId = YouTubeAudioEngine.extractVideoId(track.audioUrl || "") || YouTubeAudioEngine.extractVideoId(track.id);
      // If no video is currently loaded in engine or video changed, load and play immediately
      if (!ytAudio.getCurrentVideoId() || ytAudio.getCurrentVideoId() !== ytId) {
        ytAudio.play(ytId || track.id, get().currentTime || 0);
      } else {
        ytAudio.resume();
      }
    } else {
      const audio = get().audioElement;
      if (audio) {
        if (!audio.src) {
          audio.src = track.audioUrl || `/api/v1/streaming/stream/${track.id}`;
          audio.currentTime = get().currentTime || 0;
        }
        audio.play().catch(() => {});
      }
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

  handleTrackEnded: async () => {
    const { isRepeat, isAutoplay, isShuffle, queue, currentIndex, currentTrack } = get();

    // 1. Single Track Repeat Mode
    if (isRepeat && currentTrack) {
      if (isYouTubeTrack(currentTrack)) {
        ytAudio.seek(0);
        ytAudio.resume();
      } else {
        const audio = get().audioElement;
        if (audio) {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        }
      }
      set({ currentTime: 0, isPlaying: true });
      return;
    }

    // 2. Play next in queue if shuffle is active and queue has multiple tracks
    if (isShuffle && queue.length > 1) {
      let nextIndex = Math.floor(Math.random() * queue.length);
      while (nextIndex === currentIndex && queue.length > 1) {
        nextIndex = Math.floor(Math.random() * queue.length);
      }
      get().playTrack(queue[nextIndex], queue);
      return;
    }

    // 3. Normal queue progression
    if (currentIndex + 1 < queue.length) {
      get().playTrack(queue[currentIndex + 1], queue);
      return;
    }

    // 4. Reached end of queue! If Autoplay is ON (default true), dynamically fetch & queue similar tracks
    if (isAutoplay && currentTrack) {
      try {
        set({ isLoading: true });
        const recommendations = await api.getRecommendations(currentTrack.id, currentTrack.artistName);
        const existingIds = new Set(queue.map(t => t.id));
        const freshTracks = recommendations.filter(t => !existingIds.has(t.id));

        if (freshTracks.length > 0) {
          const updatedQueue = [...queue, ...freshTracks];
          const nextTrackToPlay = freshTracks[0];
          set({ queue: updatedQueue });
          get().playTrack(nextTrackToPlay, updatedQueue);
          return;
        }
      } catch (err) {
        console.warn("[Autoplay Discovery Error]", err);
      }
    }

    // 5. Fallback loop if Autoplay is ON but no new recommendations
    if (isAutoplay && queue.length > 0) {
      get().playTrack(queue[0], queue);
      return;
    }

    // If Autoplay is OFF, halt playback at queue end
    set({ isPlaying: false, currentTime: 0 });
  },

  nextTrack: async () => {
    const { queue, currentIndex, isShuffle, isAutoplay, currentTrack } = get();
    if (queue.length === 0) return;

    if (isShuffle && queue.length > 1) {
      let nextIndex = Math.floor(Math.random() * queue.length);
      while (nextIndex === currentIndex && queue.length > 1) {
        nextIndex = Math.floor(Math.random() * queue.length);
      }
      get().playTrack(queue[nextIndex], queue);
      return;
    }

    if (currentIndex + 1 < queue.length) {
      get().playTrack(queue[currentIndex + 1], queue);
      return;
    }

    // At end of queue - dynamically discover next if Autoplay is active
    if (isAutoplay && currentTrack) {
      try {
        set({ isLoading: true });
        const recommendations = await api.getRecommendations(currentTrack.id, currentTrack.artistName);
        const existingIds = new Set(queue.map(t => t.id));
        const freshTracks = recommendations.filter(t => !existingIds.has(t.id));

        if (freshTracks.length > 0) {
          const updatedQueue = [...queue, ...freshTracks];
          set({ queue: updatedQueue });
          get().playTrack(freshTracks[0], updatedQueue);
          return;
        }
      } catch (err) {
        console.warn("[NextTrack Autoplay Error]", err);
      }
    }

    // Default loop to beginning of queue
    get().playTrack(queue[0], queue);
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
  toggleAutoplay: () => set(state => ({ isAutoplay: !state.isAutoplay })),
  setFullPlayerOpen: (open: boolean) => set({ isFullPlayerOpen: open }),

  addToQueue: (track: TrackSummary) => {
    set(state => ({
      queue: [...state.queue, track],
    }));
  },
}));

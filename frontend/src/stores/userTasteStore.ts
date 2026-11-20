import { create } from "zustand";
import { TrackSummary } from "@sonora/contracts";

const TASTE_CACHE_KEY = "sonora_user_interaction_cache_v2";

export interface InteractionRecord {
  track: TrackSummary;
  playedAt: number;
  count: number;
}

interface UserTasteState {
  history: InteractionRecord[];
  likedTracks: TrackSummary[];
  likedIds: Set<string>;
  artistFrequency: Record<string, number>;

  // Actions
  recordListen: (track: TrackSummary) => void;
  recordLike: (track: TrackSummary, isLiked: boolean) => void;
  isLiked: (trackId: string) => boolean;
  getPersonalizedRecommendations: (candidateTracks: TrackSummary[], limit?: number) => TrackSummary[];
  getRecentlyPlayed: (limit?: number) => TrackSummary[];
  getTopArtists: () => Array<{ artistName: string; count: number }>;
}

function loadPersistedTaste() {
  if (typeof window === "undefined") return { history: [], likedTracks: [], artistFrequency: {} };
  try {
    const raw = localStorage.getItem(TASTE_CACHE_KEY);
    if (!raw) return { history: [], likedTracks: [], artistFrequency: {} };
    const parsed = JSON.parse(raw);
    return {
      history: Array.isArray(parsed.history) ? parsed.history : [],
      likedTracks: Array.isArray(parsed.likedTracks) ? parsed.likedTracks : [],
      artistFrequency: typeof parsed.artistFrequency === "object" ? parsed.artistFrequency : {},
    };
  } catch {
    return { history: [], likedTracks: [], artistFrequency: {} };
  }
}

function savePersistedTaste(history: InteractionRecord[], likedTracks: TrackSummary[], artistFrequency: Record<string, number>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      TASTE_CACHE_KEY,
      JSON.stringify({
        history: history.slice(0, 50),
        likedTracks: likedTracks.slice(0, 50),
        artistFrequency,
      })
    );
  } catch {}
}

const initialTaste = loadPersistedTaste();

export const useUserTasteStore = create<UserTasteState>((set, get) => ({
  history: initialTaste.history,
  likedTracks: initialTaste.likedTracks,
  likedIds: new Set(initialTaste.likedTracks.map((t: TrackSummary) => t.id)),
  artistFrequency: initialTaste.artistFrequency,

  recordListen: (track: TrackSummary) => {
    if (!track || !track.id) return;
    const { history, artistFrequency, likedTracks } = get();

    // 1. Update Artist Affinity Count
    const artistName = track.artistName || "Unknown Artist";
    const newFreq = {
      ...artistFrequency,
      [artistName]: (artistFrequency[artistName] || 0) + 1,
    };

    // 2. Update History
    const existingIdx = history.findIndex((h) => h.track.id === track.id);
    let newHistory: InteractionRecord[];
    if (existingIdx >= 0) {
      const prev = history[existingIdx];
      newHistory = [
        { track, playedAt: Date.now(), count: prev.count + 1 },
        ...history.filter((_, i) => i !== existingIdx),
      ];
    } else {
      newHistory = [{ track, playedAt: Date.now(), count: 1 }, ...history];
    }

    set({ history: newHistory, artistFrequency: newFreq });
    savePersistedTaste(newHistory, likedTracks, newFreq);
  },

  recordLike: (track: TrackSummary, isLiked: boolean) => {
    if (!track || !track.id) return;
    const { likedTracks, history, artistFrequency } = get();

    let newLiked: TrackSummary[];
    if (isLiked) {
      if (!likedTracks.some((t) => t.id === track.id)) {
        newLiked = [track, ...likedTracks];
      } else {
        newLiked = likedTracks;
      }
    } else {
      newLiked = likedTracks.filter((t) => t.id !== track.id);
    }

    const newLikedIds = new Set(newLiked.map((t) => t.id));
    set({ likedTracks: newLiked, likedIds: newLikedIds });
    savePersistedTaste(history, newLiked, artistFrequency);
  },

  isLiked: (trackId: string) => {
    return get().likedIds.has(trackId);
  },

  getPersonalizedRecommendations: (candidateTracks: TrackSummary[], limit = 6) => {
    const { artistFrequency, history, likedIds } = get();
    if (!candidateTracks || candidateTracks.length === 0) return [];

    // Score candidate tracks based on user interaction affinity
    const scored = candidateTracks.map((track) => {
      let score = 0;

      // 1. Liked artist affinity
      const artistPlays = artistFrequency[track.artistName] || 0;
      score += artistPlays * 3;

      // 2. Liked track bonus
      if (likedIds.has(track.id)) {
        score += 5;
      }

      // 3. Recently played penalty (we want fresh discoveries, not just same track)
      const recentIndex = history.findIndex((h) => h.track.id === track.id);
      if (recentIndex === 0) {
        score -= 2; // just played
      } else if (recentIndex > 0) {
        score += 1;
      }

      return { track, score };
    });

    // Sort descending by score
    scored.sort((a, b) => b.score - a.score);

    const result = scored.map((s) => s.track);
    return result.slice(0, limit);
  },

  getRecentlyPlayed: (limit = 10) => {
    return get().history.slice(0, limit).map((h) => h.track);
  },

  getTopArtists: () => {
    const freq = get().artistFrequency;
    return Object.entries(freq)
      .map(([artistName, count]) => ({ artistName, count }))
      .sort((a, b) => b.count - a.count);
  },
}));


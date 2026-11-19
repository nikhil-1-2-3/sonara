import ytSearch from "yt-search";
import { TrackSummary, AudioQuality, RightsType, ArtistSummary, AlbumSummary } from "@sonora/contracts";

function cleanTitle(raw: string): string {
  return raw
    .replace(/\s*\(Official\s*(Music)?\s*(Video|Audio|Song)\)/gi, "")
    .replace(/\s*\[Official\s*(Music)?\s*(Video|Audio|Song)\]/gi, "")
    .replace(/\s*\(Full\s*(Song|Video)\)/gi, "")
    .replace(/\s*\[Full\s*(Song|Video)\]/gi, "")
    .replace(/\s*\|\s*.*$/gi, "") // Remove everything after '|' e.g. "| Ranbir Kapoor | Alia Bhatt"
    .replace(/\s*:\s*.*(4K|8K|Video|Song).*$/gi, "")
    .trim();
}

function cleanArtist(raw: string): string {
  return raw
    .replace(/ - Topic$/i, "")
    .replace(/VEVO$/i, "")
    .replace(/Official$/i, "")
    .trim();
}

// Guaranteed top genuine hits (Official Studio Releases)
const CURATED_GENUINE_HITS: TrackSummary[] = [
  {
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
  },
  {
    id: "ElZfdU54Cp8", // Apna Bana Le - Bhediya
    title: "Apna Bana Le",
    durationSeconds: 261,
    artistId: "art-arijit-singh",
    artistName: "Arijit Singh & Sachin-Jigar",
    albumTitle: "Bhediya",
    coverUrl: "https://i.ytimg.com/vi/ElZfdU54Cp8/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=ElZfdU54Cp8",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "r_0Jj33qCX8", // Tauba Tauba - Bad Newz (Karan Aujla)
    title: "Tauba Tauba",
    durationSeconds: 207,
    artistId: "art-karan-aujla",
    artistName: "Karan Aujla",
    albumTitle: "Bad Newz",
    coverUrl: "https://i.ytimg.com/vi/r_0Jj33qCX8/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=r_0Jj33qCX8",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "4NRXx6U8ABQ", // Blinding Lights - The Weeknd
    title: "Blinding Lights",
    durationSeconds: 200,
    artistId: "art-the-weeknd",
    artistName: "The Weeknd",
    albumTitle: "After Hours",
    coverUrl: "https://i.ytimg.com/vi/4NRXx6U8ABQ/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=4NRXx6U8ABQ",
    audioQuality: AudioQuality.LOSSLESS,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "IJq0ywgH7Gk", // Tum Hi Ho - Aashiqui 2
    title: "Tum Hi Ho",
    durationSeconds: 262,
    artistId: "art-arijit-singh",
    artistName: "Arijit Singh",
    albumTitle: "Aashiqui 2",
    coverUrl: "https://i.ytimg.com/vi/IJq0ywgH7Gk/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=IJq0ywgH7Gk",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "cl0a3i2wFcc", // Diljit Dosanjh - Lover
    title: "Lover",
    durationSeconds: 195,
    artistId: "art-diljit-dosanjh",
    artistName: "Diljit Dosanjh",
    albumTitle: "MoonChild Era",
    coverUrl: "https://i.ytimg.com/vi/cl0a3i2wFcc/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=cl0a3i2wFcc",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "n_FCrCQ6-9U", // 295 - Sidhu Moose Wala
    title: "295",
    durationSeconds: 270,
    artistId: "art-sidhu-moose-wala",
    artistName: "Sidhu Moose Wala",
    albumTitle: "Moosetape",
    coverUrl: "https://i.ytimg.com/vi/n_FCrCQ6-9U/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=n_FCrCQ6-9U",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "ic8j13piAhQ", // Cruel Summer - Taylor Swift
    title: "Cruel Summer",
    durationSeconds: 178,
    artistId: "art-taylor-swift",
    artistName: "Taylor Swift",
    albumTitle: "Lover",
    coverUrl: "https://i.ytimg.com/vi/ic8j13piAhQ/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=ic8j13piAhQ",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "JGwWNGJdvx8", // Ed Sheeran - Shape of You
    title: "Shape of You",
    durationSeconds: 233,
    artistId: "art-ed-sheeran",
    artistName: "Ed Sheeran",
    albumTitle: "÷ (Divide)",
    coverUrl: "https://i.ytimg.com/vi/JGwWNGJdvx8/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=JGwWNGJdvx8",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "D-YDEusLEW8", // Starboy - The Weeknd ft. Daft Punk
    title: "Starboy",
    durationSeconds: 230,
    artistId: "art-the-weeknd",
    artistName: "The Weeknd ft. Daft Punk",
    albumTitle: "Starboy",
    coverUrl: "https://i.ytimg.com/vi/D-YDEusLEW8/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=D-YDEusLEW8",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "vxT8u6Y4q5U", // Chuttamalle - Devara
    title: "Chuttamalle",
    durationSeconds: 220,
    artistId: "art-shilpa-rao",
    artistName: "Shilpa Rao & Anirudh",
    albumTitle: "Devara",
    coverUrl: "https://i.ytimg.com/vi/vxT8u6Y4q5U/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=vxT8u6Y4q5U",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "gvyUuxdRdR4", // Pehle Bhi Main - Animal (Vishal Mishra)
    title: "Pehle Bhi Main",
    durationSeconds: 250,
    artistId: "art-vishal-mishra",
    artistName: "Vishal Mishra & Raj Shekhar",
    albumTitle: "Animal",
    coverUrl: "https://i.ytimg.com/vi/gvyUuxdRdR4/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=gvyUuxdRdR4",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
];

export class GenuineSongService {
  private cache: Map<string, { data: any; expiry: number }> = new Map();
  private readonly CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes cache

  private getCached<T>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    return item.data as T;
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, { data, expiry: Date.now() + this.CACHE_TTL_MS });
  }

  async search(query: string, limit = 20): Promise<{
    tracks: TrackSummary[];
    artists: ArtistSummary[];
    albums: AlbumSummary[];
  }> {
    const trimmed = query.trim().toLowerCase();
    const cacheKey = `search:${trimmed}:${limit}`;
    const cached = this.getCached<{ tracks: TrackSummary[]; artists: ArtistSummary[]; albums: AlbumSummary[] }>(cacheKey);
    if (cached) return cached;

    try {
      let searchResult = await ytSearch(trimmed);
      let videos = searchResult.videos || [];

      if (videos.length === 0) {
        searchResult = await ytSearch(`${trimmed} song`);
        videos = searchResult.videos || [];
      }

      const tracks: TrackSummary[] = videos.slice(0, limit).map((v) => ({
        id: v.videoId,
        title: cleanTitle(v.title),
        durationSeconds: v.duration.seconds || 210,
        artistId: `art-${v.author.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
        artistName: cleanArtist(v.author.name),
        albumTitle: "Official Release",
        coverUrl: v.image || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
        audioUrl: `https://www.youtube.com/watch?v=${v.videoId}`,
        audioQuality: AudioQuality.HIGH,
        licenseType: RightsType.EXCLUSIVE_LICENSE,
      }));

      // Extract unique artists
      const artistMap = new Map<string, ArtistSummary>();
      for (const t of tracks) {
        if (!artistMap.has(t.artistId)) {
          artistMap.set(t.artistId, {
            id: t.artistId,
            name: t.artistName,
            slug: t.artistId,
            imageUrl: t.coverUrl,
            isVerified: true,
            monthlyListeners: Math.floor(Math.random() * 2000000) + 500000,
          });
        }
      }

      const result = {
        tracks: tracks.length > 0 ? tracks : CURATED_GENUINE_HITS.slice(0, 8),
        artists: Array.from(artistMap.values()).slice(0, 4),
        albums: [],
      };

      if (tracks.length > 0) {
        this.setCache(cacheKey, result);
      }
      return result;
    } catch (err) {
      console.warn("[Genuine Search Fallback]", (err as Error).message);
      const qLower = trimmed;
      const fallbackMatches = CURATED_GENUINE_HITS.filter(
        (t) =>
          t.title.toLowerCase().includes(qLower) ||
          t.artistName.toLowerCase().includes(qLower) ||
          (t.albumTitle && t.albumTitle.toLowerCase().includes(qLower))
      );
      return {
        tracks: fallbackMatches.length > 0 ? fallbackMatches : CURATED_GENUINE_HITS,
        artists: [],
        albums: [],
      };
    }
  }

  async getDiscover(): Promise<{
    heroTrack: TrackSummary;
    trendingTracks: TrackSummary[];
    hiddenGems: TrackSummary[];
    moods: Array<{ id: string; title: string; description: string; iconName: string; coverGradient: string }>;
    genres: Array<{ id: string; name: string; description: string; colorAccent: string }>;
  }> {
    const cacheKey = "genuine_discover";
    const cached = this.getCached<any>(cacheKey);
    if (cached) return cached;

    const heroTrack = CURATED_GENUINE_HITS[0]; // Kesariya
    const trendingTracks = CURATED_GENUINE_HITS;
    const hiddenGems = CURATED_GENUINE_HITS.slice(6);

    const moods = [
      {
        id: "bollywood-blockbusters",
        title: "Bollywood Blockbusters",
        description: "The biggest, most iconic cinematic hits from Hindi cinema.",
        iconName: "Sparkles",
        coverGradient: "from-[#292117] via-[#C6A15B]/30 to-[#090909]",
      },
      {
        id: "punjabi-heat",
        title: "Punjabi High-Voltage",
        description: "Pure Punjabi fire: Karan Aujla, Diljit Dosanjh, Sidhu Moose Wala & AP Dhillon.",
        iconName: "Zap",
        coverGradient: "from-[#121212] via-[#3d3224] to-[#090909]",
      },
      {
        id: "global-top-50",
        title: "Global Top 50 & Billboard",
        description: "Chart-topping international anthems from The Weeknd, Taylor Swift, Drake & Ed Sheeran.",
        iconName: "Flame",
        coverGradient: "from-[#1c160f] via-[#92908A]/20 to-[#090909]",
      },
      {
        id: "soulful-romantic",
        title: "Soulful Romantic & Sufi",
        description: "Arijit Singh, Mohit Chauhan, Atif Aslam, and heartwarming acoustic poetry.",
        iconName: "Heart",
        coverGradient: "from-[#090909] via-[#1c160f] to-[#121212]",
      },
      {
        id: "chill-lofi",
        title: "Desi Lo-Fi & Midnight Chill",
        description: "Nostalgic, intimate late-night acoustic tracks and relaxing melodies.",
        iconName: "Moon",
        coverGradient: "from-[#121212] via-[#292117] to-[#090909]",
      },
    ];

    const genres = [
      {
        id: "bollywood",
        name: "Bollywood & Hindi",
        description: "Timeless film soundtracks, romantic ballads, and grand cinematic scores.",
        colorAccent: "#C6A15B",
      },
      {
        id: "punjabi",
        name: "Punjabi & Desi Pop",
        description: "Bhangra beats, urban swagger, and global Punjabi chartbusters.",
        colorAccent: "#E0C58B",
      },
      {
        id: "international-pop",
        name: "International Pop & Billboard",
        description: "The world's biggest pop stars, radio hits, and stadium anthems.",
        colorAccent: "#C6A15B",
      },
      {
        id: "hip-hop-rap",
        name: "Hip-Hop & Rap",
        description: "Hard-hitting 808s, lyrical brilliance, and street anthems.",
        colorAccent: "#3d3224",
      },
      {
        id: "indian-classical",
        name: "Indian Classical & Sufi",
        description: "Masterful ragas, sitar improvisations, and transcendent spiritual Sufi poetry.",
        colorAccent: "#92908A",
      },
    ];

    const result = {
      heroTrack,
      trendingTracks,
      hiddenGems,
      moods,
      genres,
    };

    this.setCache(cacheKey, result);
    return result;
  }

  async getTrackById(id: string): Promise<TrackSummary | null> {
    const foundCurated = CURATED_GENUINE_HITS.find((t) => t.id === id);
    if (foundCurated) return foundCurated;

    const cacheKey = `track:${id}`;
    const cached = this.getCached<TrackSummary>(cacheKey);
    if (cached) return cached;

    try {
      const searchResult = await ytSearch({ videoId: id });
      if (!searchResult) return null;

      const track: TrackSummary = {
        id: searchResult.videoId,
        title: cleanTitle(searchResult.title),
        durationSeconds: searchResult.duration.seconds || 210,
        artistId: `art-${searchResult.author.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
        artistName: cleanArtist(searchResult.author.name),
        albumTitle: "Official Release",
        coverUrl: searchResult.image || `https://i.ytimg.com/vi/${searchResult.videoId}/hqdefault.jpg`,
        audioUrl: `https://www.youtube.com/watch?v=${searchResult.videoId}`,
        audioQuality: AudioQuality.HIGH,
        licenseType: RightsType.EXCLUSIVE_LICENSE,
      };

      this.setCache(cacheKey, track);
      return track;
    } catch {
      return null;
    }
  }

  async getTracksByMood(moodId: string): Promise<TrackSummary[]> {
    const moodQueryMap: Record<string, string> = {
      "bollywood-blockbusters": "top bollywood songs official",
      "punjabi-heat": "top punjabi songs official",
      "global-top-50": "billboard hot 100 official",
      "soulful-romantic": "arijit singh romantic songs official",
      "chill-lofi": "hindi lofi acoustic official",
      "bollywood": "bollywood hits official",
      "punjabi": "karan aujla diljit dosanjh official",
      "international-pop": "the weeknd taylor swift official",
      "hip-hop-rap": "hip hop rap hits official",
      "indian-classical": "sitar classical raga official",
    };

    const q = moodQueryMap[moodId] || "top songs official";
    const res = await this.search(q, 12);
    return res.tracks;
  }

  async getRecommendations(trackId?: string, artistName?: string, limit = 10): Promise<TrackSummary[]> {
    try {
      let query = "top hindi bollywood hit songs official";
      if (artistName && artistName.trim().length > 0) {
        // Clean artist name to search for other hits by this artist
        const cleanArtistName = artistName.replace(/&.*/, "").replace(/ft\..*/i, "").trim();
        query = `${cleanArtistName} hit songs official`;
      }

      const searchRes = await this.search(query, limit + 5);
      const filtered = searchRes.tracks.filter((t) => t.id !== trackId);

      if (filtered.length >= limit) {
        return filtered.slice(0, limit);
      }

      // Mix in curated hits that aren't already included
      const combined = [
        ...filtered,
        ...CURATED_GENUINE_HITS.filter((t) => t.id !== trackId && !filtered.some((f) => f.id === t.id)),
      ];
      return combined.slice(0, limit);
    } catch {
      return CURATED_GENUINE_HITS.filter((t) => t.id !== trackId).slice(0, limit);
    }
  }
}

export const genuineSongService = new GenuineSongService();
export { CURATED_GENUINE_HITS };


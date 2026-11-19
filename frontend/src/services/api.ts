import {
  AuthTokens,
  AuthUser,
  LoginRequest,
  RegisterRequest,
  TrackSummary,
  PlaylistSummary,
  PlaylistDetail,
  ListeningRoomSummary,
  MusicReview,
  CommunityPost,
  ArtistProfile,
} from "@sonora/contracts";

const API_BASE = "/api/v1";

class ApiService {
  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    const token = localStorage.getItem("sonora_access_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok || data.success === false) {
      throw new Error(data.error?.message || `Request failed with status ${response.status}`);
    }

    return data.data as T;
  }

  // Auth API
  async login(payload: LoginRequest): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    const data = await this.request<{ user: AuthUser; tokens: AuthTokens }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    localStorage.setItem("sonora_access_token", data.tokens.accessToken);
    return data;
  }

  async register(payload: RegisterRequest): Promise<{ user: AuthUser; verificationToken?: string }> {
    return this.request<{ user: AuthUser; verificationToken?: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async verifyEmail(token: string): Promise<void> {
    return this.request<void>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  }

  async getMe(): Promise<AuthUser> {
    return this.request<AuthUser>("/auth/me");
  }

  async logout(): Promise<void> {
    try {
      await this.request<void>("/auth/logout", { method: "POST" });
    } finally {
      localStorage.removeItem("sonora_access_token");
    }
  }

  async mockGoogleLogin(email: string, name: string): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    const data = await this.request<{ user: AuthUser; tokens: AuthTokens }>("/auth/google/mock-login", {
      method: "POST",
      body: JSON.stringify({ email, name, sub: `google_${Date.now()}` }),
    });
    localStorage.setItem("sonora_access_token", data.tokens.accessToken);
    return data;
  }

  // Music API
  async getDiscover(): Promise<{
    heroTrack: TrackSummary;
    trendingTracks: TrackSummary[];
    hiddenGems: TrackSummary[];
    moods: Array<{ id: string; title: string; description: string; iconName: string; coverGradient: string }>;
    genres: Array<{ id: string; name: string; description: string; colorAccent: string }>;
  }> {
    return this.request("/music/discover");
  }

  async searchMusic(q: string): Promise<{
    tracks: TrackSummary[];
    artists: Array<{ id: string; name: string; slug: string; imageUrl?: string; isVerified: boolean; monthlyListeners: number }>;
    albums: Array<{ id: string; title: string; artistName: string; coverUrl?: string; releaseDate: string; trackCount: number }>;
  }> {
    return this.request(`/music/search?q=${encodeURIComponent(q)}`);
  }

  async getTrackById(id: string): Promise<TrackSummary> {
    return this.request(`/music/tracks/${id}`);
  }

  async getRecommendations(trackId?: string, artistName?: string): Promise<TrackSummary[]> {
    const params = new URLSearchParams();
    if (trackId) params.append("trackId", trackId);
    if (artistName) params.append("artistName", artistName);
    return this.request(`/music/recommendations?${params.toString()}`);
  }

  async getTracksByMood(moodId: string): Promise<TrackSummary[]> {
    return this.request(`/music/moods/${moodId}/tracks`);
  }

  async getArtistById(id: string): Promise<{
    id: string;
    name: string;
    slug: string;
    bio?: string;
    imageUrl?: string;
    isVerified: boolean;
    monthlyListeners: number;
    topTracks: TrackSummary[];
  }> {
    return this.request(`/music/artists/${id}`);
  }

  async getAlbumById(id: string): Promise<{
    id: string;
    title: string;
    artistName: string;
    coverUrl?: string;
    tracks: TrackSummary[];
  }> {
    return this.request(`/music/albums/${id}`);
  }

  // Streaming API
  async resolveStream(trackId: string): Promise<{ streamUrl: string; expiresAt: string; rightsVerified: boolean }> {
    return this.request("/streaming/resolve", {
      method: "POST",
      body: JSON.stringify({ trackId }),
    });
  }

  // Playlists & Library API
  async getMyPlaylists(): Promise<PlaylistSummary[]> {
    return this.request("/playlists");
  }

  async getPlaylistById(id: string): Promise<PlaylistDetail> {
    return this.request(`/playlists/${id}`);
  }

  async createPlaylist(title: string, description?: string): Promise<PlaylistSummary> {
    return this.request("/playlists", {
      method: "POST",
      body: JSON.stringify({ title, description }),
    });
  }

  async addTrackToPlaylist(playlistId: string, trackId: string): Promise<void> {
    return this.request(`/playlists/${playlistId}/tracks`, {
      method: "POST",
      body: JSON.stringify({ trackId }),
    });
  }

  async removeTrackFromPlaylist(playlistId: string, trackId: string): Promise<void> {
    return this.request(`/playlists/${playlistId}/tracks/${trackId}`, {
      method: "DELETE",
    });
  }

  async toggleLike(trackId: string): Promise<{ isLiked: boolean }> {
    return this.request(`/playlists/likes/${trackId}`, { method: "POST" });
  }

  async getLikedTracks(): Promise<TrackSummary[]> {
    return this.request("/playlists/likes");
  }

  async getListeningHistory(): Promise<TrackSummary[]> {
    return this.request("/playlists/history");
  }

  async recordHistory(trackId: string, durationSeconds: number): Promise<void> {
    return this.request("/playlists/history", {
      method: "POST",
      body: JSON.stringify({ trackId, durationSeconds }),
    });
  }

  // Together Rooms API
  async getPublicRooms(): Promise<ListeningRoomSummary[]> {
    return this.request("/together/rooms");
  }

  async getRoomById(idOrCode: string): Promise<ListeningRoomSummary & { recentMessages: any[] }> {
    return this.request(`/together/rooms/${idOrCode}`);
  }

  async createRoom(title: string, description?: string, privacy = "public"): Promise<ListeningRoomSummary> {
    return this.request("/together/rooms", {
      method: "POST",
      body: JSON.stringify({ title, description, privacy }),
    });
  }

  // Social & Community API
  async getCommunityFeed(): Promise<CommunityPost[]> {
    return this.request("/social/feed");
  }

  async createPost(content: string, attachedTrackId?: string): Promise<{ postId: string }> {
    return this.request("/social/posts", {
      method: "POST",
      body: JSON.stringify({ content, attachedTrackId }),
    });
  }

  async getReviews(targetType?: string, targetId?: string): Promise<MusicReview[]> {
    const query = targetType && targetId ? `?targetType=${targetType}&targetId=${targetId}` : "";
    return this.request(`/social/reviews${query}`);
  }

  async createReview(payload: {
    targetType: "track" | "album";
    targetId: string;
    targetTitle: string;
    rating: number;
    title: string;
    content: string;
  }): Promise<{ reviewId: string }> {
    return this.request("/social/reviews", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async submitReport(targetType: string, targetId: string, reason: string): Promise<void> {
    return this.request("/social/reports", {
      method: "POST",
      body: JSON.stringify({ targetType, targetId, reason }),
    });
  }

  // Artist Portal API
  async getMyArtistProfile(): Promise<{ isArtist: boolean; profile?: ArtistProfile; claim?: any }> {
    return this.request("/artists/me");
  }

  async claimArtistProfile(artistName: string, legalName: string, website?: string): Promise<void> {
    return this.request("/artists/claim", {
      method: "POST",
      body: JSON.stringify({ artistName, legalName, officialWebsite: website }),
    });
  }

  async uploadTrack(payload: {
    title: string;
    durationSeconds: number;
    fileKey: string;
    rightsType: string;
    rightsDeclarationAccepted: boolean;
  }): Promise<void> {
    return this.request("/artists/uploads", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
}

export const api = new ApiService();


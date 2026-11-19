import { UserRole, AccountStatus, RoomPrivacy, RoomRole, PlaybackState, RightsType, AudioQuality, ArtistClaimStatus } from "../constants/index.js";

// Standard Response Envelopes
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    requestId?: string;
    timestamp: string;
  };
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

// Auth Types
export interface AuthTokens {
  accessToken: string;
  expiresIn: number;
  tokenType: "Bearer";
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  role: UserRole;
  status: AccountStatus;
  avatarUrl?: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  displayName: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

// User Profile Types
export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  bio?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  followerCount: number;
  followingCount: number;
  isArtist: boolean;
  createdAt: string;
}

export interface UserPreferences {
  theme: "obsidian" | "kintsugi";
  preferredAudioQuality: AudioQuality;
  autoplay: boolean;
  normalizeVolume: boolean;
  privateSession: boolean;
}

// Music Types
export interface ArtistSummary {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  isVerified: boolean;
  monthlyListeners: number;
}

export interface AlbumSummary {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  coverUrl?: string;
  releaseDate: string;
  trackCount: number;
}

export interface TrackSummary {
  id: string;
  title: string;
  durationSeconds: number;
  artistId: string;
  artistName: string;
  albumId?: string;
  albumTitle?: string;
  coverUrl?: string;
  audioUrl?: string;
  isrc?: string;
  isLiked?: boolean;
  audioQuality: AudioQuality;
  licenseType: RightsType;
}

export interface TrackRights {
  trackId: string;
  canStreamOnDemand: boolean;
  canTogetherStream: boolean;
  isExplicit: boolean;
  territories: string[];
  rightsHolder: string;
  licenseType: RightsType;
}

// Playlist Types
export interface PlaylistSummary {
  id: string;
  userId: string;
  ownerName: string;
  title: string;
  description?: string;
  coverUrl?: string;
  isPublic: boolean;
  trackCount: number;
  durationSeconds: number;
  createdAt: string;
  updatedAt: string;
}

export interface PlaylistDetail extends PlaylistSummary {
  tracks: TrackSummary[];
}

// Streaming Types
export interface StreamingResolveRequest {
  trackId: string;
  quality?: AudioQuality;
}

export interface StreamingResolveResponse {
  trackId: string;
  streamUrl: string;
  format: "audio/mpeg" | "audio/flac" | "audio/aac";
  bitrate: number;
  expiresAt: string;
  rightsVerified: boolean;
}

// Together / Listening Room Types
export interface ListeningRoomSummary {
  id: string;
  roomCode: string;
  title: string;
  description?: string;
  privacy: RoomPrivacy;
  leaderId: string;
  leaderName: string;
  currentTrackId?: string;
  currentTrackTitle?: string;
  currentArtistName?: string;
  currentCoverUrl?: string;
  participantCount: number;
  maxCapacity: number;
  isLocked: boolean;
  createdAt: string;
}

export interface RoomParticipant {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  role: RoomRole;
  isMuted: boolean;
  joinedAt: string;
}

export interface PlaybackSyncState {
  trackId: string;
  trackTitle: string;
  artistName: string;
  coverUrl?: string;
  audioUrl?: string;
  positionSeconds: number;
  isPlaying: boolean;
  serverTimestamp: number; // Anchor millisecond timestamp
  driftToleranceMs: number;
}

export interface RoomChatMessage {
  id: string;
  roomId: string;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  content: string;
  timestamp: string;
}

// Social Types
export interface MusicReview {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  targetType: "track" | "album";
  targetId: string;
  targetTitle: string;
  rating: number; // 1 to 5
  title: string;
  content: string;
  likeCount: number;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  content: string;
  attachedTrackId?: string;
  attachedPlaylistId?: string;
  likeCount: number;
  commentCount: number;
  createdAt: string;
}

// Artist Portal Types
export interface ArtistProfile {
  id: string;
  userId: string;
  name: string;
  bio: string;
  headerImageUrl?: string;
  avatarUrl?: string;
  websiteUrl?: string;
  spotifyVerifiedArtistUrl?: string;
  isClaimed: boolean;
  claimStatus: ArtistClaimStatus;
}

export interface ArtistUploadRequest {
  title: string;
  albumId?: string;
  genreIds: string[];
  rightsType: RightsType;
  rightsDeclarationAccepted: boolean;
  releaseDate?: string;
}

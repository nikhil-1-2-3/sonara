import { UserRole, AccountStatus, ArtistClaimStatus, RightsType } from "../constants/index.js";

export const SONORA_EXCHANGE = "sonora.events";
export const SONORA_DLX = "sonora.dlx";
export const SONORA_DLQ = "sonora.dlq";

export interface DomainEvent<T = unknown> {
  eventId: string;
  eventType: string;
  timestamp: string;
  producer: string;
  data: T;
}

// Event Data Types
export interface UserRegisteredEventData {
  userId: string;
  email: string;
  username: string;
  displayName: string;
  role: UserRole;
  status: AccountStatus;
}

export interface UserEmailVerifiedEventData {
  userId: string;
  email: string;
  verifiedAt: string;
}

export interface UserPasswordResetEventData {
  userId: string;
  resetAt: string;
}

export interface ArtistClaimedEventData {
  claimId: string;
  artistId: string;
  userId: string;
  status: ArtistClaimStatus;
  artistName: string;
}

export interface ArtistTrackUploadedEventData {
  uploadId: string;
  artistId: string;
  title: string;
  storageKey: string;
  rightsType: RightsType;
  durationSeconds: number;
}

export interface TrackRightsVerifiedEventData {
  trackId: string;
  canStreamOnDemand: boolean;
  canTogetherStream: boolean;
  territories: string[];
}

export interface PlaylistUpdatedEventData {
  playlistId: string;
  userId: string;
  title: string;
  isPublic: boolean;
  trackCount: number;
}

export interface ReviewPublishedEventData {
  reviewId: string;
  userId: string;
  targetType: "track" | "album";
  targetId: string;
  rating: number;
}


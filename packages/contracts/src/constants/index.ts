export enum UserRole {
  LISTENER = "listener",
  CURATOR = "curator",
  ARTIST = "artist",
  ADMIN = "admin"
}

export enum AccountStatus {
  PENDING_VERIFICATION = "pending_verification",
  ACTIVE = "active",
  SUSPENDED = "suspended",
  DEACTIVATED = "deactivated"
}

export enum RoomPrivacy {
  PUBLIC = "public",
  PRIVATE = "private"
}

export enum RoomRole {
  LEADER = "leader",
  PARTICIPANT = "participant"
}

export enum PlaybackState {
  IDLE = "idle",
  PLAYING = "playing",
  PAUSED = "paused",
  BUFFERING = "buffering",
  ENDED = "ended"
}

export enum ArtistClaimStatus {
  PENDING = "pending",
  APPROVED = "approved",
  REJECTED = "rejected"
}

export enum RightsType {
  ORIGINAL_COMPOSITION = "original_composition",
  EXCLUSIVE_LICENSE = "exclusive_license",
  CREATIVE_COMMONS = "creative_commons",
  PUBLIC_DOMAIN = "public_domain"
}

export enum AudioQuality {
  STANDARD = "128kbps",
  HIGH = "320kbps",
  LOSSLESS = "flac"
}


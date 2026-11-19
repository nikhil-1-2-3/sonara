-- Migration: 001_initial_music_tables.sql
-- Database: sonora_music_db

CREATE TABLE IF NOT EXISTS schema_migrations (
  version VARCHAR(255) PRIMARY KEY,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS artists (
  id CHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  bio TEXT NULL,
  image_url VARCHAR(500) NULL,
  header_url VARCHAR(500) NULL,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  monthly_listeners INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_artists_slug (slug),
  FULLTEXT KEY ft_artists_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS albums (
  id CHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  artist_id CHAR(36) NOT NULL,
  cover_url VARCHAR(500) NULL,
  release_date DATE NOT NULL,
  track_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_albums_artist (artist_id),
  FULLTEXT KEY ft_albums_title (title),
  CONSTRAINT fk_albums_artist FOREIGN KEY (artist_id) REFERENCES artists (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tracks (
  id CHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  artist_id CHAR(36) NOT NULL,
  album_id CHAR(36) NULL,
  duration_seconds INT NOT NULL,
  isrc VARCHAR(50) NULL,
  audio_quality VARCHAR(20) NOT NULL DEFAULT '320kbps',
  license_type VARCHAR(50) NOT NULL DEFAULT 'creative_commons',
  audio_storage_key VARCHAR(500) NOT NULL,
  play_count BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_tracks_artist (artist_id),
  INDEX idx_tracks_album (album_id),
  FULLTEXT KEY ft_tracks_title (title),
  CONSTRAINT fk_tracks_artist FOREIGN KEY (artist_id) REFERENCES artists (id) ON DELETE CASCADE,
  CONSTRAINT fk_tracks_album FOREIGN KEY (album_id) REFERENCES albums (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS genres (
  id VARCHAR(50) NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT NULL,
  color_accent VARCHAR(30) NOT NULL DEFAULT '#C6A15B',
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS track_genres (
  track_id CHAR(36) NOT NULL,
  genre_id VARCHAR(50) NOT NULL,
  PRIMARY KEY (track_id, genre_id),
  CONSTRAINT fk_tg_track FOREIGN KEY (track_id) REFERENCES tracks (id) ON DELETE CASCADE,
  CONSTRAINT fk_tg_genre FOREIGN KEY (genre_id) REFERENCES genres (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS moods (
  id VARCHAR(50) NOT NULL,
  title VARCHAR(100) NOT NULL,
  description TEXT NULL,
  icon_name VARCHAR(50) NOT NULL,
  cover_gradient VARCHAR(100) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS track_moods (
  track_id CHAR(36) NOT NULL,
  mood_id VARCHAR(50) NOT NULL,
  PRIMARY KEY (track_id, mood_id),
  CONSTRAINT fk_tm_track FOREIGN KEY (track_id) REFERENCES tracks (id) ON DELETE CASCADE,
  CONSTRAINT fk_tm_mood FOREIGN KEY (mood_id) REFERENCES moods (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS track_rights (
  track_id CHAR(36) NOT NULL,
  can_stream_on_demand BOOLEAN NOT NULL DEFAULT TRUE,
  can_together_stream BOOLEAN NOT NULL DEFAULT TRUE,
  is_explicit BOOLEAN NOT NULL DEFAULT FALSE,
  territories VARCHAR(255) NOT NULL DEFAULT 'WORLDWIDE',
  rights_holder VARCHAR(255) NOT NULL,
  license_type VARCHAR(50) NOT NULL DEFAULT 'creative_commons',
  verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (track_id),
  CONSTRAINT fk_rights_track FOREIGN KEY (track_id) REFERENCES tracks (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


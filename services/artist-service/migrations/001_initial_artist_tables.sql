-- Migration: 001_initial_artist_tables.sql
-- Database: sonora_artist_db

CREATE TABLE IF NOT EXISTS schema_migrations (
  version VARCHAR(255) PRIMARY KEY,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS artist_claims (
  id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  artist_name VARCHAR(255) NOT NULL,
  legal_name VARCHAR(255) NOT NULL,
  proof_document_url VARCHAR(500) NULL,
  official_website VARCHAR(500) NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  reviewed_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_claims_user (user_id),
  INDEX idx_claims_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS artist_profiles (
  id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  bio TEXT NULL,
  avatar_url VARCHAR(500) NULL,
  header_url VARCHAR(500) NULL,
  is_verified BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_artist_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS artist_uploads (
  id CHAR(36) NOT NULL,
  artist_id CHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  duration_seconds INT NOT NULL DEFAULT 180,
  file_key VARCHAR(500) NOT NULL,
  rights_type VARCHAR(50) NOT NULL DEFAULT 'creative_commons',
  rights_declaration_accepted BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_uploads_artist (artist_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


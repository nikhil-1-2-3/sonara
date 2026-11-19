-- Migration: 001_initial_social_tables.sql
-- Database: sonora_social_db

CREATE TABLE IF NOT EXISTS schema_migrations (
  version VARCHAR(255) PRIMARY KEY,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS music_reviews (
  id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  username VARCHAR(60) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  avatar_url VARCHAR(500) NULL,
  target_type ENUM('track', 'album') NOT NULL,
  target_id CHAR(36) NOT NULL,
  target_title VARCHAR(255) NOT NULL,
  rating INT NOT NULL CHECK(rating BETWEEN 1 AND 5),
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  like_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_reviews_target (target_type, target_id),
  INDEX idx_reviews_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS recommendations (
  id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  username VARCHAR(60) NOT NULL,
  target_type VARCHAR(20) NOT NULL,
  target_id CHAR(36) NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_rec_target (target_type, target_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS community_posts (
  id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  username VARCHAR(60) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  avatar_url VARCHAR(500) NULL,
  content TEXT NOT NULL,
  attached_track_id CHAR(36) NULL,
  attached_playlist_id CHAR(36) NULL,
  like_count INT NOT NULL DEFAULT 0,
  comment_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_posts_created (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS community_reports (
  id CHAR(36) NOT NULL,
  reporter_id CHAR(36) NOT NULL,
  target_type VARCHAR(30) NOT NULL,
  target_id CHAR(36) NOT NULL,
  reason VARCHAR(255) NOT NULL,
  details TEXT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_reports_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Initial Seed Editorial Reviews & Community Posts
INSERT IGNORE INTO music_reviews (id, user_id, username, display_name, avatar_url, target_type, target_id, target_title, rating, title, content, like_count) VALUES
('rev-001', 'usr-001', 'elena_sound', 'Elena Rostova', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80', 'album', 'alb-001', 'Resonance in Obsidian', 5, 'A Masterclass in Textural Restoration', 'Kintsugi Sound Lab treats acoustic flaws with pure reverence. The spatial felt reverb on "Aura of Gold" gives an almost tactile physical presence in the room.', 24),
('rev-002', 'usr-002', 'julian_notes', 'Julian Vane', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', 'track', 'trk-004', 'Fractured Solitude', 5, 'Intimate and Devastating', 'The harmonic suspension in the third movement feels like breathing underwater. Modern neo-classical at its absolute peak.', 18);

INSERT IGNORE INTO community_posts (id, user_id, username, display_name, avatar_url, content, attached_track_id, like_count, comment_count) VALUES
('post-001', 'usr-001', 'elena_sound', 'Elena Rostova', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80', 'Hosting a late-night ambient listening session in SONORA Together at midnight. Exploring analog modular works and room reverberation. Join room #MIDNIGHT-GOLD.', 'trk-001', 35, 7),
('post-002', 'usr-002', 'julian_notes', 'Julian Vane', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', 'If anyone is looking for deep concentration music while designing or coding, "Fractured Solitude" is an essential listen.', 'trk-004', 42, 5);


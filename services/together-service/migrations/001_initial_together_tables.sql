-- Migration: 001_initial_together_tables.sql
-- Database: sonora_together_db

CREATE TABLE IF NOT EXISTS schema_migrations (
  version VARCHAR(255) PRIMARY KEY,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS listening_rooms (
  id CHAR(36) NOT NULL,
  room_code VARCHAR(20) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  privacy ENUM('public', 'private') NOT NULL DEFAULT 'public',
  leader_id CHAR(36) NOT NULL,
  leader_name VARCHAR(100) NOT NULL,
  current_track_id CHAR(36) NULL,
  is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  max_capacity INT NOT NULL DEFAULT 50,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_room_code (room_code),
  INDEX idx_rooms_privacy (privacy)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS room_members (
  id CHAR(36) NOT NULL,
  room_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  role ENUM('leader', 'participant') NOT NULL DEFAULT 'participant',
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_room_user (room_id, user_id),
  CONSTRAINT fk_rm_room FOREIGN KEY (room_id) REFERENCES listening_rooms (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS room_queue (
  id CHAR(36) NOT NULL,
  room_id CHAR(36) NOT NULL,
  track_id CHAR(36) NOT NULL,
  suggested_by_user_id CHAR(36) NOT NULL,
  position INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_queue_room (room_id, position),
  CONSTRAINT fk_rq_room FOREIGN KEY (room_id) REFERENCES listening_rooms (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS room_messages (
  id CHAR(36) NOT NULL,
  room_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  username VARCHAR(60) NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  avatar_url VARCHAR(500) NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_messages_room (room_id, created_at DESC),
  CONSTRAINT fk_msg_room FOREIGN KEY (room_id) REFERENCES listening_rooms (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Pre-seed Public Editorial Listening Rooms
INSERT IGNORE INTO listening_rooms (id, room_code, title, description, privacy, leader_id, leader_name, current_track_id, is_locked, max_capacity) VALUES
('room-001', 'OBSIDIAN', 'The Obsidian Chamber', 'Continuous deep ambient, modular tape loops, and spatial resonance.', 'public', 'art-001', 'Kintsugi Sound Lab', 'trk-001', 0, 100),
('room-002', 'NOCTURNE', 'Nocturne in Smoked Bronze', 'Intimate felt piano compositions and chamber strings for midnight focus.', 'public', 'art-002', 'Aurelia Vance', 'trk-004', 0, 75);


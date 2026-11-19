-- =============================================================================
-- SONORA Database Initialization Script
-- Creates dedicated databases and users with least-privilege access
-- =============================================================================

-- Databases
CREATE DATABASE IF NOT EXISTS sonora_auth_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS sonora_user_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS sonora_music_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS sonora_playlist_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS sonora_together_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS sonora_social_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS sonora_artist_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Dedicated Service Users (least-privilege)
CREATE USER IF NOT EXISTS 'sonora_auth_user'@'%' IDENTIFIED BY 'sonora_service_password_secure';
GRANT ALL PRIVILEGES ON sonora_auth_db.* TO 'sonora_auth_user'@'%';

CREATE USER IF NOT EXISTS 'sonora_user_user'@'%' IDENTIFIED BY 'sonora_service_password_secure';
GRANT ALL PRIVILEGES ON sonora_user_db.* TO 'sonora_user_user'@'%';

CREATE USER IF NOT EXISTS 'sonora_music_user'@'%' IDENTIFIED BY 'sonora_service_password_secure';
GRANT ALL PRIVILEGES ON sonora_music_db.* TO 'sonora_music_user'@'%';

CREATE USER IF NOT EXISTS 'sonora_playlist_user'@'%' IDENTIFIED BY 'sonora_service_password_secure';
GRANT ALL PRIVILEGES ON sonora_playlist_db.* TO 'sonora_playlist_user'@'%';

CREATE USER IF NOT EXISTS 'sonora_together_user'@'%' IDENTIFIED BY 'sonora_service_password_secure';
GRANT ALL PRIVILEGES ON sonora_together_db.* TO 'sonora_together_user'@'%';

CREATE USER IF NOT EXISTS 'sonora_social_user'@'%' IDENTIFIED BY 'sonora_service_password_secure';
GRANT ALL PRIVILEGES ON sonora_social_db.* TO 'sonora_social_user'@'%';

CREATE USER IF NOT EXISTS 'sonora_artist_user'@'%' IDENTIFIED BY 'sonora_service_password_secure';
GRANT ALL PRIVILEGES ON sonora_artist_db.* TO 'sonora_artist_user'@'%';

-- Root / admin user grants for migrations
GRANT ALL PRIVILEGES ON *.* TO 'root'@'%' WITH GRANT OPTION;

FLUSH PRIVILEGES;


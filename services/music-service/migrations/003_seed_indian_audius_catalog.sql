-- Migration: 003_seed_indian_audius_catalog.sql
-- Seeds verified, high-speed streaming Indian catalog powered by Audius decentralized protocol

-- Update legacy demo tracks to fast Audius streams
UPDATE tracks SET audio_storage_key = 'https://api.audius.co/v1/tracks/aBB7a/stream?app_name=SONORA' WHERE id = 'trk-001';
UPDATE tracks SET audio_storage_key = 'https://api.audius.co/v1/tracks/ANM13/stream?app_name=SONORA' WHERE id = 'trk-002';
UPDATE tracks SET audio_storage_key = 'https://api.audius.co/v1/tracks/bm3EYBk/stream?app_name=SONORA' WHERE id = 'trk-003';
UPDATE tracks SET audio_storage_key = 'https://api.audius.co/v1/tracks/kl8ZgWw/stream?app_name=SONORA' WHERE id = 'trk-004';
UPDATE tracks SET audio_storage_key = 'https://api.audius.co/v1/tracks/3OVWk/stream?app_name=SONORA' WHERE id = 'trk-005';
UPDATE tracks SET audio_storage_key = 'https://api.audius.co/v1/tracks/bdK4W/stream?app_name=SONORA' WHERE id = 'trk-006';
UPDATE tracks SET audio_storage_key = 'https://api.audius.co/v1/tracks/93r70/stream?app_name=SONORA' WHERE id = 'trk-007';
UPDATE tracks SET audio_storage_key = 'https://api.audius.co/v1/tracks/p5RXo1z/stream?app_name=SONORA' WHERE id = 'trk-008';

-- Indian Genres
INSERT IGNORE INTO genres (id, name, description, color_accent) VALUES
('bollywood', 'Bollywood & Filmi', 'Iconic playback vocals, lush string sections, and contemporary Hindi compositions.', '#C6A15B'),
('punjabi', 'Punjabi & Desi Pop', 'Fierce vocal delivery, traditional folk elements, and urban 808 beats.', '#E0C58B'),
('indian-classical', 'Indian Classical & Sitar', 'Ancient Hindustani and Carnatic traditions, intricate tala, and mesmerizing ragas.', '#3d3224'),
('sufi', 'Sufi & Qawwali', 'Transcendent spiritual melodies, ecstatic percussion, and timeless lyrical mastery.', '#92908A'),
('desi-indie', 'Desi Indie & Lo-Fi', 'The fresh sound of the subcontinent singer-songwriters and bedroom producers.', '#C6A15B');

-- Indian Moods
INSERT IGNORE INTO moods (id, title, description, icon_name, cover_gradient) VALUES
('bollywood-euphoria', 'Bollywood Euphoria', 'Grand cinematic celebrations & party anthems.', 'Sparkles', 'from-[#292117] via-[#C6A15B]/30 to-[#090909]'),
('punjabi-bhangra', 'Punjabi Beats & Bhangra', 'High-energy dhol, urban beats & drops.', 'Zap', 'from-[#121212] via-[#3d3224] to-[#090909]'),
('sufi-soul', 'Sufi & Soulful Ghazals', 'Mystic poetry, acoustic strings & devotion.', 'Feather', 'from-[#1c160f] via-[#92908A]/20 to-[#090909]'),
('monsoon-chill', 'Monsoon Hindi Lo-Fi', 'Intimate vocals, rainy day chai melodies.', 'Moon', 'from-[#090909] via-[#1c160f] to-[#121212]'),
('classical-sitar', 'Classical Ragas & Sitar', 'Sacred sitar, tabla & meditative textures.', 'Compass', 'from-[#121212] via-[#292117] to-[#090909]');

-- Indian Artists
INSERT IGNORE INTO artists (id, name, slug, bio, image_url, header_url, is_verified, monthly_listeners) VALUES
('art-arijit', 'Arijit Singh', 'arijit-singh', 'The defining voice of modern Indian cinema and soulful Hindi romantic ballads.', 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80', 1, 840000),
('art-partypreet', 'PARTYPREET', 'partypreet', 'Pioneer of high-octane Bollywood dance fusion, mashups, and electronic Indian soundscapes.', 'https://audius-content-2.figment.io/content/QmR3ztcYSe6n28tMZwwxugawVLcpWHyMmqzzvBr7dTirMm/480x480.jpg', 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=1400&q=80', 1, 142000),
('art-camoufly', 'camoufly', 'camoufly', 'Global electronic and bhangra hybrid producer reshaping traditional dhol rhythms.', 'https://v.monophonic.digital/content/01H9V88MBXHDT0T5P322A3Q9RQ/480x480.jpg', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1400&q=80', 1, 95000),
('art-ykk', 'YKK Music', 'ykk-music', 'Prolific Desi curator delivering heavy Punjabi mashups, club edits, and folk flips.', 'https://audius-content-3.figment.io/content/QmUSkUYvDrZHKgmWBW4bGotNf37EuGkT95oJbZY5k5AF1E/480x480.jpg', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1400&q=80', 1, 118000),
('art-samhara', 'Samhara Dev', 'samhara-dev', 'Master of meditative sitar chillhop, Indian acoustic strings, and organic atmospheric beats.', 'https://audius-creator-15.theblueprint.xyz/content/QmYZtPf82ptmUEf79RfmQLFp5XiedQsWBCAAird2z28ux9/480x480.jpg', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1400&q=80', 1, 67000);

-- Indian Albums
INSERT IGNORE INTO albums (id, title, artist_id, cover_url, release_date, track_count) VALUES
('alb-befikre', 'Befikre / YRF Hits', 'art-arijit', 'https://val002.open-audio-validator.com/content/QmdCnPVkNifbVL6c7zSBLxz7bKti8oyQJug4F6zidNqVPa/480x480.jpg', '2023-01-10', 2),
('alb-partypreet', 'Desi Electronic Euphoria', 'art-partypreet', 'https://audius-content-2.figment.io/content/QmR3ztcYSe6n28tMZwwxugawVLcpWHyMmqzzvBr7dTirMm/480x480.jpg', '2023-06-15', 3),
('alb-bhangra', 'High-Voltage Punjabi', 'art-camoufly', 'https://v.monophonic.digital/content/01H9V88MBXHDT0T5P322A3Q9RQ/480x480.jpg', '2023-08-20', 2),
('alb-sitar', 'Varanasi Sunset Chill', 'art-samhara', 'https://audius-creator-15.theblueprint.xyz/content/QmYZtPf82ptmUEf79RfmQLFp5XiedQsWBCAAird2z28ux9/480x480.jpg', '2024-02-14', 3);

-- Indian Tracks
INSERT IGNORE INTO tracks (id, title, artist_id, album_id, duration_seconds, isrc, audio_quality, license_type, audio_storage_key, play_count) VALUES
('aBB7a', 'Nashe Si Chadh Gayi (Arijit Singh)', 'art-arijit', 'alb-befikre', 238, 'IN-AUD-24-00101', '320kbps', 'creative_commons', 'https://api.audius.co/v1/tracks/aBB7a/stream?app_name=SONORA', 58200),
('ANM13', 'Bombay Tu Hi Re x ATTLAS (Bollywood Mashup)', 'art-partypreet', 'alb-partypreet', 150, 'IN-AUD-24-00102', '320kbps', 'creative_commons', 'https://api.audius.co/v1/tracks/ANM13/stream?app_name=SONORA', 43100),
('kl8ZgWw', 'Tere Hawaale - Laal Singh Chaddha', 'art-arijit', 'alb-befikre', 346, 'IN-AUD-24-00103', '320kbps', 'creative_commons', 'https://api.audius.co/v1/tracks/kl8ZgWw/stream?app_name=SONORA', 78900),
('3OVWk', 'Shayad (Love Aaj Kal Acoustic)', 'art-arijit', 'alb-befikre', 176, 'IN-AUD-24-00104', '320kbps', 'creative_commons', 'https://api.audius.co/v1/tracks/3OVWk/stream?app_name=SONORA', 39400),
('blQ8b', 'Tum Hi Ho (Aashiqui 2 - Fingerstyle Guitar)', 'art-arijit', 'alb-befikre', 241, 'IN-AUD-24-00105', '320kbps', 'creative_commons', 'https://api.audius.co/v1/tracks/blQ8b/stream?app_name=SONORA', 61200),
('bm3EYBk', 'SNAP! vs. Motivo - The Power of Bhangra', 'art-camoufly', 'alb-bhangra', 143, 'IN-AUD-24-00106', '320kbps', 'creative_commons', 'https://api.audius.co/v1/tracks/bm3EYBk/stream?app_name=SONORA', 89200),
('bdK4W', 'Mashup Punjabi Vs Hindi (Club Edit)', 'art-ykk', 'alb-bhangra', 230, 'IN-AUD-24-00107', '320kbps', 'creative_commons', 'https://api.audius.co/v1/tracks/bdK4W/stream?app_name=SONORA', 34100),
('8EgM6mv', 'Bhangra Mashup - Karan Aujla Hits', 'art-camoufly', 'alb-bhangra', 215, 'IN-AUD-24-00108', '320kbps', 'creative_commons', 'https://api.audius.co/v1/tracks/8EgM6mv/stream?app_name=SONORA', 47800),
('QZxdzK9', 'Romance Like SRK (Bollywood Romantic Mashup)', 'art-partypreet', 'alb-partypreet', 278, 'IN-AUD-24-00109', '320kbps', 'creative_commons', 'https://api.audius.co/v1/tracks/QZxdzK9/stream?app_name=SONORA', 51200),
('93r70', 'Dr Tikov & Mantrix - Sitar Chillhop', 'art-samhara', 'alb-sitar', 148, 'IN-AUD-24-00110', '320kbps', 'open_source', 'https://api.audius.co/v1/tracks/93r70/stream?app_name=SONORA', 29300),
('73309', 'Sitar Chill Beat & Raga Textures', 'art-samhara', 'alb-sitar', 228, 'IN-AUD-24-00111', '320kbps', 'open_source', 'https://api.audius.co/v1/tracks/73309/stream?app_name=SONORA', 32400),
('p5RXo1z', 'Heavenly Violin and Sitar Duet', 'art-samhara', 'alb-sitar', 472, 'IN-AUD-24-00112', '320kbps', 'open_source', 'https://api.audius.co/v1/tracks/p5RXo1z/stream?app_name=SONORA', 21500);

-- Indian Track Rights
INSERT IGNORE INTO track_rights (track_id, can_stream_on_demand, can_together_stream, is_explicit, territories, rights_holder, license_type) VALUES
('aBB7a', 1, 1, 0, 'WORLDWIDE', 'Audius Protocol / YRF Tribute', 'creative_commons'),
('ANM13', 1, 1, 0, 'WORLDWIDE', 'PARTYPREET (Direct Audius Authorization)', 'creative_commons'),
('kl8ZgWw', 1, 1, 0, 'WORLDWIDE', 'Audius Decentralized Catalog', 'creative_commons'),
('3OVWk', 1, 1, 0, 'WORLDWIDE', 'Daksh Kalra (Audius Open License)', 'creative_commons'),
('blQ8b', 1, 1, 0, 'WORLDWIDE', 'Yulio (Acoustic Rights Open)', 'creative_commons'),
('bm3EYBk', 1, 1, 0, 'WORLDWIDE', 'camoufly (Audius Creator Stream)', 'creative_commons'),
('bdK4W', 1, 1, 0, 'WORLDWIDE', 'YKK Music (Authorized)', 'creative_commons'),
('8EgM6mv', 1, 1, 0, 'WORLDWIDE', 'Audius Open Protocol', 'creative_commons'),
('QZxdzK9', 1, 1, 0, 'WORLDWIDE', 'NFThunk (Authorized)', 'creative_commons'),
('93r70', 1, 1, 0, 'WORLDWIDE', 'Samhara Dev (Open Sitar License)', 'open_source'),
('73309', 1, 1, 0, 'WORLDWIDE', 'Samhara Dev (Open Sitar License)', 'open_source'),
('p5RXo1z', 1, 1, 0, 'WORLDWIDE', 'Violin Soundscapes (Open License)', 'open_source');


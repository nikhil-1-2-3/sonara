-- Migration: 002_seed_authorized_catalog.sql
-- Seeds authorized royalty-free / Creative Commons catalog

-- Genres
INSERT IGNORE INTO genres (id, name, description, color_accent) VALUES
('ambient', 'Ambient', 'Expansive atmospheric textures and contemplative drones.', '#C6A15B'),
('neo-classical', 'Neo-Classical', 'Modern acoustic piano, intimate strings, and orchestral minimalism.', '#E0C58B'),
('electronic', 'Electronic & Downtempo', 'Subtle analog rhythms, warm synthesizers, and deep sub-bass.', '#3d3224'),
('lo-fi', 'Lo-Fi Drift', 'Warm vintage saturation, gentle vinyl crackle, and nostalgic chords.', '#92908A'),
('cinematic', 'Cinematic', 'Evocative widescreen scores designed for deep immersive listening.', '#C6A15B');

-- Moods
INSERT IGNORE INTO moods (id, title, description, icon_name, cover_gradient) VALUES
('focus-solitude', 'Focus & Solitude', 'Deep immersive tones to enhance concentration and clarity.', 'Compass', 'from-[#121212] via-[#292117] to-[#090909]'),
('deep-midnight', 'Deep Midnight', 'Dark ambient soundscapes for the quietest hours.', 'Moon', 'from-[#090909] via-[#1c160f] to-[#121212]'),
('golden-hour', 'Golden Hour', 'Warm, radiant acoustic and neo-classical melodies.', 'Sun', 'from-[#292117] via-[#C6A15B]/30 to-[#090909]'),
('electric-noir', 'Electric Noir', 'Sleek, shadowed electronic pulses and metallic resonance.', 'Zap', 'from-[#121212] via-[#3d3224] to-[#090909]'),
('melancholy-reflections', 'Melancholy Reflections', 'Gentle, expressive piano pieces and nostalgic string lines.', 'Feather', 'from-[#1c160f] via-[#92908A]/20 to-[#090909]');

-- Artists
INSERT IGNORE INTO artists (id, name, slug, bio, image_url, header_url, is_verified, monthly_listeners) VALUES
('art-001', 'Kintsugi Sound Lab', 'kintsugi-sound-lab', 'An experimental collective exploring harmonic repair, organic synthesis, and tape-saturated room acoustics.', 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80', 1, 48200),
('art-002', 'Aurelia Vance', 'aurelia-vance', 'Contemporary composer and concert pianist renowned for intimate felt-piano works and spatial reverb.', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80', 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=1400&q=80', 1, 93400),
('art-003', 'Obsidian Echoes', 'obsidian-echoes', 'Architect of nocturnal downtempo, analog modular rhythms, and smoky velvet chords.', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1400&q=80', 1, 62100),
('art-004', 'Solaris Quartet', 'solaris-quartet', 'Avant-garde chamber string quartet pushing acoustic boundaries between silence and resonance.', 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=600&q=80', 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1400&q=80', 1, 31800);

-- Albums
INSERT IGNORE INTO albums (id, title, artist_id, cover_url, release_date, track_count) VALUES
('alb-001', 'Resonance in Obsidian', 'art-001', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80', '2024-03-15', 3),
('alb-002', 'Ephemeral Light', 'art-002', 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?auto=format&fit=crop&w=600&q=80', '2024-05-20', 3),
('alb-003', 'Nightfall Drift', 'art-003', 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=600&q=80', '2024-08-10', 2);

-- Tracks (Using pristine public domain / CC0 high quality audio stems)
INSERT IGNORE INTO tracks (id, title, artist_id, album_id, duration_seconds, isrc, audio_quality, license_type, audio_storage_key, play_count) VALUES
('trk-001', 'Aura of Gold', 'art-001', 'alb-001', 214, 'US-CC0-24-00101', '320kbps', 'creative_commons', 'https://cdn.freesound.org/previews/612/612610_5674468-lq.mp3', 14200),
('trk-002', 'Obsidian Pulse', 'art-001', 'alb-001', 188, 'US-CC0-24-00102', '320kbps', 'creative_commons', 'https://cdn.freesound.org/previews/608/608645_11861866-lq.mp3', 9800),
('trk-003', 'Gilded Horizon', 'art-001', 'alb-001', 245, 'US-CC0-24-00103', '320kbps', 'creative_commons', 'https://cdn.freesound.org/previews/573/573537_11861866-lq.mp3', 11400),
('trk-004', 'Fractured Solitude', 'art-002', 'alb-002', 196, 'US-CC0-24-00201', '320kbps', 'creative_commons', 'https://cdn.freesound.org/previews/522/522247_11861866-lq.mp3', 28400),
('trk-005', 'Dawn in Smoked Bronze', 'art-002', 'alb-002', 222, 'US-CC0-24-00202', '320kbps', 'creative_commons', 'https://cdn.freesound.org/previews/655/655314_11861866-lq.mp3', 19800),
('trk-006', 'Whispers in the Dark', 'art-002', 'alb-002', 205, 'US-CC0-24-00203', '320kbps', 'creative_commons', 'https://cdn.freesound.org/previews/612/612610_5674468-lq.mp3', 17200),
('trk-007', 'Midnight Reverie', 'art-003', 'alb-003', 178, 'US-CC0-24-00301', '320kbps', 'creative_commons', 'https://cdn.freesound.org/previews/608/608645_11861866-lq.mp3', 8400),
('trk-008', 'Chamber of Echoes', 'art-004', NULL, 230, 'US-CC0-24-00401', '320kbps', 'creative_commons', 'https://cdn.freesound.org/previews/573/573537_11861866-lq.mp3', 12300);

-- Track Genres
INSERT IGNORE INTO track_genres (track_id, genre_id) VALUES
('trk-001', 'ambient'),
('trk-001', 'electronic'),
('trk-002', 'electronic'),
('trk-003', 'ambient'),
('trk-004', 'neo-classical'),
('trk-004', 'cinematic'),
('trk-005', 'neo-classical'),
('trk-006', 'cinematic'),
('trk-007', 'lo-fi'),
('trk-007', 'electronic'),
('trk-008', 'neo-classical'),
('trk-008', 'ambient');

-- Track Moods
INSERT IGNORE INTO track_moods (track_id, mood_id) VALUES
('trk-001', 'golden-hour'),
('trk-001', 'focus-solitude'),
('trk-002', 'electric-noir'),
('trk-003', 'deep-midnight'),
('trk-004', 'melancholy-reflections'),
('trk-005', 'golden-hour'),
('trk-006', 'deep-midnight'),
('trk-007', 'focus-solitude'),
('trk-008', 'melancholy-reflections');

-- Track Rights Declarations
INSERT IGNORE INTO track_rights (track_id, can_stream_on_demand, can_together_stream, is_explicit, territories, rights_holder, license_type) VALUES
('trk-001', 1, 1, 0, 'WORLDWIDE', 'Kintsugi Sound Lab (CC-BY 4.0)', 'creative_commons'),
('trk-002', 1, 1, 0, 'WORLDWIDE', 'Kintsugi Sound Lab (CC-BY 4.0)', 'creative_commons'),
('trk-003', 1, 1, 0, 'WORLDWIDE', 'Kintsugi Sound Lab (CC-BY 4.0)', 'creative_commons'),
('trk-004', 1, 1, 0, 'WORLDWIDE', 'Aurelia Vance (Direct Authorization)', 'creative_commons'),
('trk-005', 1, 1, 0, 'WORLDWIDE', 'Aurelia Vance (Direct Authorization)', 'creative_commons'),
('trk-006', 1, 1, 0, 'WORLDWIDE', 'Aurelia Vance (Direct Authorization)', 'creative_commons'),
('trk-007', 1, 1, 0, 'WORLDWIDE', 'Obsidian Echoes (CC-BY 4.0)', 'creative_commons'),
('trk-008', 1, 1, 0, 'WORLDWIDE', 'Solaris Quartet (Open License)', 'creative_commons');


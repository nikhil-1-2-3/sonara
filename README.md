# SONORA — A Universe Built Around Music

**Brand Identity:** SONORA  
**Brand Positioning:** *Music is more than listening.*  
**Product Philosophy:** *A universe built around music.*  
**Visual Aesthetic:** Cinematic Premium (Obsidian Black, Deep Charcoal, Smoked Bronze, Antique Gold, Champagne Gold, Warm Ivory, and Kintsugi Gold Fracture Accents)

---

## 1. Executive Overview

SONORA is a premium, modern, social music streaming and discovery ecosystem. It bridges the gap between high-fidelity editorial discovery, independent artist empowerment, and real-time social listening rooms with server-authoritative drift synchronization.

### Key Architectural Pillars:
- **Independent Microservices:** 8 autonomous Node.js/TypeScript services communicating via REST and RabbitMQ topic exchanges.
- **Strict Database Ownership:** 7 isolated MySQL 8 logical databases with dedicated credentials and least-privilege user grants.
- **Raw SQL Architecture:** Built strictly using `mysql2` connection pooling and parameterized raw SQL queries — zero ORMs.
- **Zero Notification Service:** Completely devoid of notification microservices, notification endpoints, or notification UI.
- **Real-Time Synchronized Listening (SONORA Together):** Server-authoritative Socket.IO engine backed by Redis for presence, drift tolerance, and leader-only playback controls.
- **Legitimate Music Rights Engine:** Strict licensing verification checks prior to issuing authorized stream URLs.
- **Cinematic Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Zustand, and TanStack Query with a persistent audio player and full-screen drawer.

---

## 2. Microservices Architecture & Ports

| Service | Internal Port | External Host Port | Primary Responsibilities | Database Owned |
| :--- | :--- | :--- | :--- | :--- |
| **API Gateway** | 8080 | **8080** | Ingress routing, JWT verification, rate limiting, request correlation | *(None - Edge Proxy)* |
| **Auth Service** | 4001 | *internal* | Argon2id hashing, session token rotation, Google OIDC (`sub`), single-use tokens | `sonora_auth_db` |
| **User Service** | 4002 | *internal* | Profiles, preferences, social graph (follows/blocks) | `sonora_user_db` |
| **Music Service** | 4003 | *internal* | Track/album/artist catalog, search, moods, genres, rights declarations | `sonora_music_db` |
| **Playlist Service** | 4004 | *internal* | User playlists, track items, liked tracks, listening history | `sonora_playlist_db` |
| **Streaming Service** | 4005 | *internal* | Authorized audio stream resolution, territorial rights checks | *(Reads Music API)* |
| **Together Service** | 4006 | **4006** | Real-time Socket.IO rooms, leader-authoritative playback sync, chat, presence | `sonora_together_db` |
| **Social Service** | 4007 | *internal* | Music reviews, 5-star ratings, community discussions, moderation reports | `sonora_social_db` |
| **Artist Service** | 4008 | *internal* | Artist verification claiming, authorized uploads with rights declarations | `sonora_artist_db` |
| **Frontend** | 3080 | **3080** | Cinematic SPA (Vite + React + Tailwind + Framer Motion + Persistent Player) | *(Client State / Cache)* |

---

## 3. Database Ownership Matrix (MySQL 8)

| Database | Service Owner | Dedicated DB User | Primary Entities |
| :--- | :--- | :--- | :--- |
| `sonora_auth_db` | Auth Service | `sonora_auth_user` | `users`, `oauth_accounts`, `email_verification_tokens`, `password_reset_tokens`, `user_sessions` |
| `sonora_user_db` | User Service | `sonora_user_user` | `user_profiles`, `user_preferences`, `user_follows`, `user_blocks`, `user_settings` |
| `sonora_music_db` | Music Service | `sonora_music_user` | `artists`, `albums`, `tracks`, `genres`, `track_genres`, `moods`, `track_moods`, `track_rights` |
| `sonora_playlist_db` | Playlist Service | `sonora_playlist_user` | `playlists`, `playlist_tracks`, `liked_tracks`, `saved_albums`, `listening_history` |
| `sonora_together_db` | Together Service | `sonora_together_user` | `listening_rooms`, `room_members`, `room_queue`, `room_messages` |
| `sonora_social_db` | Social Service | `sonora_social_user` | `music_reviews`, `recommendations`, `community_posts`, `community_reports` |
| `sonora_artist_db` | Artist Service | `sonora_artist_user` | `artist_claims`, `artist_profiles`, `artist_uploads` |

---

## 4. Quick Start & Local Development

### Prerequisites
- Node.js v20+
- Docker & Docker Compose v2+

### 1. Environment Setup
```bash
cp .env.example .env
```

### 2. Start Core Infrastructure with Docker Compose
```bash
docker compose up -d mysql redis rabbitmq
```

### 3. Build & Run Microservices
```bash
# Build shared contracts package
npm run build --workspace=@sonora/contracts

# Start all microservices in containers:
docker compose up -d --build
```

### 4. Access the Application
- **Frontend Web Experience:** [http://localhost:3080](http://localhost:3080)
- **API Gateway Ingress:** [http://localhost:8080](http://localhost:8080)
- **RabbitMQ Management Dashboard:** [http://localhost:15672](http://localhost:15672) (User: `sonora_broker`, Password: `sonora_broker_secret`)
- **MySQL 8 External Port:** `localhost:3308` (User: `root`, Password: `sonora_root_password_secure`)

---

## 5. Running Automated Acceptance Tests

To verify all 10 critical user journeys end-to-end:
```bash
npx tsx scripts/test-e2e.ts
```

Test coverage includes:
1. API Gateway routing & health checks
2. Argon2id password registration & single-use tokens
3. Email verification lifecycle
4. JWT access token & session refresh token rotation
5. Google OAuth 2.0 PKCE / stable `sub` authentication
6. Catalog discovery & streaming rights resolution
7. Playlist creation, track addition, and liked tracks
8. User profiles and follow mechanics
9. Synchronized public and private rooms in SONORA Together (with leader-only enforcement)
10. Community reviews, 5-star ratings, and content reporting


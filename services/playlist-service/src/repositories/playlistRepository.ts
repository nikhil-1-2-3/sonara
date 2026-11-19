import { RowDataPacket, ResultSetHeader } from "mysql2";
import { v4 as uuidv4 } from "uuid";
import { pool } from "../database/index.js";
import { PlaylistSummary } from "@sonora/contracts";

interface PlaylistRow extends RowDataPacket {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  is_public: number;
  created_at: Date;
  updated_at: Date;
  track_count: number;
}

export class PlaylistRepository {
  async createPlaylist(data: {
    id: string;
    userId: string;
    title: string;
    description?: string;
    coverUrl?: string;
    isPublic?: boolean;
  }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO playlists (id, user_id, title, description, cover_url, is_public)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        data.id,
        data.userId,
        data.title,
        data.description || null,
        data.coverUrl || "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
        data.isPublic !== false ? 1 : 0,
      ]
    );
  }

  async findUserPlaylists(userId: string): Promise<PlaylistSummary[]> {
    const [rows] = await pool.execute<PlaylistRow[]>(
      `SELECT p.id, p.user_id, p.title, p.description, p.cover_url, p.is_public,
              p.created_at, p.updated_at, COUNT(pt.id) AS track_count
       FROM playlists p
       LEFT JOIN playlist_tracks pt ON p.id = pt.playlist_id
       WHERE p.user_id = ?
       GROUP BY p.id
       ORDER BY p.updated_at DESC`,
      [userId]
    );
    return rows.map(r => this.mapPlaylist(r));
  }

  async findPlaylistById(id: string): Promise<PlaylistSummary | null> {
    const [rows] = await pool.execute<PlaylistRow[]>(
      `SELECT p.id, p.user_id, p.title, p.description, p.cover_url, p.is_public,
              p.created_at, p.updated_at, COUNT(pt.id) AS track_count
       FROM playlists p
       LEFT JOIN playlist_tracks pt ON p.id = pt.playlist_id
       WHERE p.id = ?
       GROUP BY p.id
       LIMIT 1`,
      [id]
    );
    if (!rows[0]) return null;
    return this.mapPlaylist(rows[0]);
  }

  async updatePlaylist(id: string, updates: { title?: string; description?: string; coverUrl?: string; isPublic?: boolean }): Promise<void> {
    const fields: string[] = [];
    const values: (string | number | null)[] = [];

    if (updates.title !== undefined) {
      fields.push("title = ?");
      values.push(updates.title);
    }
    if (updates.description !== undefined) {
      fields.push("description = ?");
      values.push(updates.description);
    }
    if (updates.coverUrl !== undefined) {
      fields.push("cover_url = ?");
      values.push(updates.coverUrl);
    }
    if (updates.isPublic !== undefined) {
      fields.push("is_public = ?");
      values.push(updates.isPublic ? 1 : 0);
    }

    if (fields.length === 0) return;

    values.push(id);
    await pool.execute<ResultSetHeader>(
      `UPDATE playlists SET ${fields.join(", ")} WHERE id = ?`,
      values
    );
  }

  async deletePlaylist(id: string, userId: string): Promise<boolean> {
    const [res] = await pool.execute<ResultSetHeader>(
      "DELETE FROM playlists WHERE id = ? AND user_id = ?",
      [id, userId]
    );
    return res.affectedRows > 0;
  }

  async addTrack(playlistId: string, trackId: string): Promise<void> {
    const [countRows] = await pool.execute<RowDataPacket[]>(
      "SELECT COUNT(*) AS total FROM playlist_tracks WHERE playlist_id = ?",
      [playlistId]
    );
    const position = countRows[0]?.total || 0;

    await pool.execute<ResultSetHeader>(
      `INSERT IGNORE INTO playlist_tracks (id, playlist_id, track_id, position)
       VALUES (?, ?, ?, ?)`,
      [uuidv4(), playlistId, trackId, position]
    );
  }

  async removeTrack(playlistId: string, trackId: string): Promise<void> {
    await pool.execute<ResultSetHeader>(
      "DELETE FROM playlist_tracks WHERE playlist_id = ? AND track_id = ?",
      [playlistId, trackId]
    );
  }

  async findPlaylistTrackIds(playlistId: string): Promise<string[]> {
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT track_id FROM playlist_tracks WHERE playlist_id = ? ORDER BY position ASC, added_at ASC",
      [playlistId]
    );
    return rows.map(r => r.track_id);
  }

  // Liked Tracks
  async toggleLikeTrack(userId: string, trackId: string): Promise<boolean> {
    const [existing] = await pool.execute<RowDataPacket[]>(
      "SELECT id FROM liked_tracks WHERE user_id = ? AND track_id = ? LIMIT 1",
      [userId, trackId]
    );

    if (existing.length > 0) {
      await pool.execute<ResultSetHeader>(
        "DELETE FROM liked_tracks WHERE user_id = ? AND track_id = ?",
        [userId, trackId]
      );
      return false; // unliked
    } else {
      await pool.execute<ResultSetHeader>(
        "INSERT INTO liked_tracks (id, user_id, track_id) VALUES (?, ?, ?)",
        [uuidv4(), userId, trackId]
      );
      return true; // liked
    }
  }

  async findUserLikedTrackIds(userId: string): Promise<string[]> {
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT track_id FROM liked_tracks WHERE user_id = ? ORDER BY liked_at DESC",
      [userId]
    );
    return rows.map(r => r.track_id);
  }

  // Listening History
  async recordHistory(userId: string, trackId: string, durationSeconds = 0): Promise<void> {
    await pool.execute<ResultSetHeader>(
      "INSERT INTO listening_history (id, user_id, track_id, duration_played_seconds) VALUES (?, ?, ?, ?)",
      [uuidv4(), userId, trackId, durationSeconds]
    );
  }

  async findListeningHistoryTrackIds(userId: string, limit = 20): Promise<string[]> {
    const [rows] = await pool.execute<RowDataPacket[]>(
      `SELECT track_id FROM listening_history
       WHERE user_id = ?
       ORDER BY played_at DESC
       LIMIT ?`,
      [userId, limit]
    );
    return rows.map(r => r.track_id);
  }

  private mapPlaylist(r: PlaylistRow): PlaylistSummary {
    return {
      id: r.id,
      userId: r.user_id,
      ownerName: "Curator",
      title: r.title,
      description: r.description || undefined,
      coverUrl: r.cover_url || undefined,
      isPublic: Boolean(r.is_public),
      trackCount: Number(r.track_count || 0),
      durationSeconds: 0,
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
      updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
    };
  }
}

export const playlistRepository = new PlaylistRepository();


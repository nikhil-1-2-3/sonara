import { RowDataPacket, ResultSetHeader } from "mysql2";
import { v4 as uuidv4 } from "uuid";
import { pool } from "../database/index.js";
import { UserProfile, UserPreferences } from "@sonora/contracts";

export interface ProfileRow extends RowDataPacket {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
  banner_url: string | null;
  follower_count: number;
  following_count: number;
  is_artist: number; // 0 or 1
  created_at: Date;
  updated_at: Date;
}

export interface PreferencesRow extends RowDataPacket {
  user_id: string;
  theme: "obsidian" | "kintsugi";
  preferred_audio_quality: "128kbps" | "320kbps" | "flac";
  autoplay: number;
  normalize_volume: number;
  private_session: number;
  updated_at: Date;
}

export class UserProfileRepository {
  async findByUsername(username: string): Promise<UserProfile | null> {
    const [rows] = await pool.execute<ProfileRow[]>(
      "SELECT * FROM user_profiles WHERE LOWER(username) = LOWER(?) LIMIT 1",
      [username]
    );
    if (!rows[0]) return null;
    return this.mapProfile(rows[0]);
  }

  async findById(id: string): Promise<UserProfile | null> {
    const [rows] = await pool.execute<ProfileRow[]>(
      "SELECT * FROM user_profiles WHERE id = ? LIMIT 1",
      [id]
    );
    if (!rows[0]) return null;
    return this.mapProfile(rows[0]);
  }

  async createProfile(profile: {
    id: string;
    username: string;
    displayName: string;
    bio?: string;
    avatarUrl?: string;
    isArtist?: boolean;
  }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO user_profiles (id, username, display_name, bio, avatar_url, is_artist)
       VALUES (?, LOWER(?), ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE display_name = VALUES(display_name)`,
      [
        profile.id,
        profile.username,
        profile.displayName,
        profile.bio || null,
        profile.avatarUrl || null,
        profile.isArtist ? 1 : 0,
      ]
    );

    // Also initialize default preferences
    await pool.execute<ResultSetHeader>(
      `INSERT IGNORE INTO user_preferences (user_id) VALUES (?)`,
      [profile.id]
    );
  }

  async updateProfile(id: string, updates: { displayName?: string; bio?: string; avatarUrl?: string; bannerUrl?: string }): Promise<void> {
    const fields: string[] = [];
    const values: (string | null)[] = [];

    if (updates.displayName !== undefined) {
      fields.push("display_name = ?");
      values.push(updates.displayName);
    }
    if (updates.bio !== undefined) {
      fields.push("bio = ?");
      values.push(updates.bio);
    }
    if (updates.avatarUrl !== undefined) {
      fields.push("avatar_url = ?");
      values.push(updates.avatarUrl);
    }
    if (updates.bannerUrl !== undefined) {
      fields.push("banner_url = ?");
      values.push(updates.bannerUrl);
    }

    if (fields.length === 0) return;

    values.push(id);
    await pool.execute<ResultSetHeader>(
      `UPDATE user_profiles SET ${fields.join(", ")} WHERE id = ?`,
      values
    );
  }

  async setArtistStatus(userId: string, isArtist: boolean): Promise<void> {
    await pool.execute<ResultSetHeader>(
      "UPDATE user_profiles SET is_artist = ? WHERE id = ?",
      [isArtist ? 1 : 0, userId]
    );
  }

  async findPreferences(userId: string): Promise<UserPreferences | null> {
    const [rows] = await pool.execute<PreferencesRow[]>(
      "SELECT * FROM user_preferences WHERE user_id = ? LIMIT 1",
      [userId]
    );
    if (!rows[0]) return null;

    const r = rows[0];
    return {
      theme: r.theme,
      preferredAudioQuality: r.preferred_audio_quality as UserPreferences["preferredAudioQuality"],
      autoplay: Boolean(r.autoplay),
      normalizeVolume: Boolean(r.normalize_volume),
      privateSession: Boolean(r.private_session),
    };
  }

  async updatePreferences(userId: string, prefs: Partial<UserPreferences>): Promise<void> {
    const fields: string[] = [];
    const values: (string | number)[] = [];

    if (prefs.theme !== undefined) {
      fields.push("theme = ?");
      values.push(prefs.theme);
    }
    if (prefs.preferredAudioQuality !== undefined) {
      fields.push("preferred_audio_quality = ?");
      values.push(prefs.preferredAudioQuality);
    }
    if (prefs.autoplay !== undefined) {
      fields.push("autoplay = ?");
      values.push(prefs.autoplay ? 1 : 0);
    }
    if (prefs.normalizeVolume !== undefined) {
      fields.push("normalize_volume = ?");
      values.push(prefs.normalizeVolume ? 1 : 0);
    }
    if (prefs.privateSession !== undefined) {
      fields.push("private_session = ?");
      values.push(prefs.privateSession ? 1 : 0);
    }

    if (fields.length === 0) return;

    values.push(userId);
    await pool.execute<ResultSetHeader>(
      `UPDATE user_preferences SET ${fields.join(", ")} WHERE user_id = ?`,
      values
    );
  }

  async follow(followerId: string, followingId: string): Promise<boolean> {
    if (followerId === followingId) return false;

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [res] = await connection.execute<ResultSetHeader>(
        "INSERT IGNORE INTO user_follows (id, follower_id, following_id) VALUES (?, ?, ?)",
        [uuidv4(), followerId, followingId]
      );

      if (res.affectedRows > 0) {
        await connection.execute(
          "UPDATE user_profiles SET following_count = following_count + 1 WHERE id = ?",
          [followerId]
        );
        await connection.execute(
          "UPDATE user_profiles SET follower_count = follower_count + 1 WHERE id = ?",
          [followingId]
        );
      }

      await connection.commit();
      return res.affectedRows > 0;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  }

  async unfollow(followerId: string, followingId: string): Promise<boolean> {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [res] = await connection.execute<ResultSetHeader>(
        "DELETE FROM user_follows WHERE follower_id = ? AND following_id = ?",
        [followerId, followingId]
      );

      if (res.affectedRows > 0) {
        await connection.execute(
          "UPDATE user_profiles SET following_count = GREATEST(0, following_count - 1) WHERE id = ?",
          [followerId]
        );
        await connection.execute(
          "UPDATE user_profiles SET follower_count = GREATEST(0, follower_count - 1) WHERE id = ?",
          [followingId]
        );
      }

      await connection.commit();
      return res.affectedRows > 0;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT 1 FROM user_follows WHERE follower_id = ? AND following_id = ? LIMIT 1",
      [followerId, followingId]
    );
    return rows.length > 0;
  }

  private mapProfile(row: ProfileRow): UserProfile {
    return {
      id: row.id,
      username: row.username,
      displayName: row.display_name,
      bio: row.bio || undefined,
      avatarUrl: row.avatar_url || undefined,
      bannerUrl: row.banner_url || undefined,
      followerCount: row.follower_count,
      followingCount: row.following_count,
      isArtist: Boolean(row.is_artist),
      createdAt: row.created_at.toISOString(),
    };
  }
}

export const userProfileRepository = new UserProfileRepository();

import { RowDataPacket, ResultSetHeader } from "mysql2";
import { v4 as uuidv4 } from "uuid";
import { pool } from "../database/index.js";
import { MusicReview, CommunityPost } from "@sonora/contracts";

interface ReviewRow extends RowDataPacket {
  id: string;
  user_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  target_type: "track" | "album";
  target_id: string;
  target_title: string;
  rating: number;
  title: string;
  content: string;
  like_count: number;
  created_at: Date;
}

interface PostRow extends RowDataPacket {
  id: string;
  user_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  content: string;
  attached_track_id: string | null;
  attached_playlist_id: string | null;
  like_count: number;
  comment_count: number;
  created_at: Date;
}

export class SocialRepository {
  async createReview(data: {
    id: string;
    userId: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    targetType: "track" | "album";
    targetId: string;
    targetTitle: string;
    rating: number;
    title: string;
    content: string;
  }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO music_reviews (id, user_id, username, display_name, avatar_url, target_type, target_id, target_title, rating, title, content)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.id,
        data.userId,
        data.username,
        data.displayName,
        data.avatarUrl || null,
        data.targetType,
        data.targetId,
        data.targetTitle,
        data.rating,
        data.title,
        data.content,
      ]
    );
  }

  async findReviews(targetType?: string, targetId?: string, limit = 20): Promise<MusicReview[]> {
    let sql = "SELECT * FROM music_reviews";
    const params: (string | number)[] = [];

    if (targetType && targetId) {
      sql += " WHERE target_type = ? AND target_id = ?";
      params.push(targetType, targetId);
    }

    sql += " ORDER BY created_at DESC LIMIT ?";
    params.push(limit);

    const [rows] = await pool.query<ReviewRow[]>(sql, params);
    return rows.map(r => this.mapReview(r));
  }

  async createPost(data: {
    id: string;
    userId: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    content: string;
    attachedTrackId?: string;
    attachedPlaylistId?: string;
  }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO community_posts (id, user_id, username, display_name, avatar_url, content, attached_track_id, attached_playlist_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.id,
        data.userId,
        data.username,
        data.displayName,
        data.avatarUrl || null,
        data.content,
        data.attachedTrackId || null,
        data.attachedPlaylistId || null,
      ]
    );
  }

  async findCommunityFeed(limit = 25): Promise<CommunityPost[]> {
    const [rows] = await pool.query<PostRow[]>(
      "SELECT * FROM community_posts ORDER BY created_at DESC LIMIT ?",
      [limit]
    );
    return rows.map(r => this.mapPost(r));
  }

  async createReport(data: {
    reporterId: string;
    targetType: string;
    targetId: string;
    reason: string;
    details?: string;
  }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO community_reports (id, reporter_id, target_type, target_id, reason, details)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [uuidv4(), data.reporterId, data.targetType, data.targetId, data.reason, data.details || null]
    );
  }

  private mapReview(r: ReviewRow): MusicReview {
    return {
      id: r.id,
      userId: r.user_id,
      username: r.username,
      displayName: r.display_name,
      avatarUrl: r.avatar_url || undefined,
      targetType: r.target_type,
      targetId: r.target_id,
      targetTitle: r.target_title,
      rating: r.rating,
      title: r.title,
      content: r.content,
      likeCount: r.like_count,
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    };
  }

  private mapPost(r: PostRow): CommunityPost {
    return {
      id: r.id,
      userId: r.user_id,
      username: r.username,
      displayName: r.display_name,
      avatarUrl: r.avatar_url || undefined,
      content: r.content,
      attachedTrackId: r.attached_track_id || undefined,
      attachedPlaylistId: r.attached_playlist_id || undefined,
      likeCount: r.like_count,
      commentCount: r.comment_count,
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    };
  }
}

export const socialRepository = new SocialRepository();


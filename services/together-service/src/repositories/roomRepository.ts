import { RowDataPacket, ResultSetHeader } from "mysql2";
import { v4 as uuidv4 } from "uuid";
import { pool } from "../database/index.js";
import { ListeningRoomSummary, RoomRole, RoomPrivacy, RoomChatMessage } from "@sonora/contracts";

interface RoomRow extends RowDataPacket {
  id: string;
  room_code: string;
  title: string;
  description: string | null;
  privacy: RoomPrivacy;
  leader_id: string;
  leader_name: string;
  current_track_id: string | null;
  is_locked: number;
  max_capacity: number;
  created_at: Date;
  member_count?: number;
}

interface MessageRow extends RowDataPacket {
  id: string;
  room_id: string;
  user_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  content: string;
  created_at: Date;
}

export class RoomRepository {
  async createRoom(data: {
    id: string;
    roomCode: string;
    title: string;
    description?: string;
    privacy: RoomPrivacy;
    leaderId: string;
    leaderName: string;
    currentTrackId?: string;
    maxCapacity?: number;
  }): Promise<void> {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      await connection.execute<ResultSetHeader>(
        `INSERT INTO listening_rooms (id, room_code, title, description, privacy, leader_id, leader_name, current_track_id, max_capacity)
         VALUES (?, UPPER(?), ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.id,
          data.roomCode,
          data.title,
          data.description || null,
          data.privacy,
          data.leaderId,
          data.leaderName,
          data.currentTrackId || null,
          data.maxCapacity || 50,
        ]
      );

      // Add leader as first member
      await connection.execute<ResultSetHeader>(
        `INSERT INTO room_members (id, room_id, user_id, role)
         VALUES (?, ?, ?, 'leader')`,
        [uuidv4(), data.id, data.leaderId]
      );

      await connection.commit();
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  }

  async findPublicRooms(): Promise<ListeningRoomSummary[]> {
    const [rows] = await pool.query<RoomRow[]>(
      `SELECT r.*, COUNT(rm.id) AS member_count
       FROM listening_rooms r
       LEFT JOIN room_members rm ON r.id = rm.room_id
       WHERE r.privacy = 'public'
       GROUP BY r.id
       ORDER BY member_count DESC, r.created_at DESC`
    );
    return rows.map(r => this.mapRoom(r));
  }

  async findById(id: string): Promise<ListeningRoomSummary | null> {
    const [rows] = await pool.execute<RoomRow[]>(
      `SELECT r.*, COUNT(rm.id) AS member_count
       FROM listening_rooms r
       LEFT JOIN room_members rm ON r.id = rm.room_id
       WHERE r.id = ?
       GROUP BY r.id
       LIMIT 1`,
      [id]
    );
    if (!rows[0]) return null;
    return this.mapRoom(rows[0]);
  }

  async findByCode(code: string): Promise<ListeningRoomSummary | null> {
    const [rows] = await pool.execute<RoomRow[]>(
      `SELECT r.*, COUNT(rm.id) AS member_count
       FROM listening_rooms r
       LEFT JOIN room_members rm ON r.id = rm.room_id
       WHERE UPPER(r.room_code) = UPPER(?)
       GROUP BY r.id
       LIMIT 1`,
      [code]
    );
    if (!rows[0]) return null;
    return this.mapRoom(rows[0]);
  }

  async addMember(roomId: string, userId: string, role: RoomRole = RoomRole.PARTICIPANT): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO room_members (id, room_id, user_id, role)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE role = VALUES(role)`,
      [uuidv4(), roomId, userId, role]
    );
  }

  async removeMember(roomId: string, userId: string): Promise<void> {
    await pool.execute<ResultSetHeader>(
      "DELETE FROM room_members WHERE room_id = ? AND user_id = ?",
      [roomId, userId]
    );
  }

  async addMessage(data: {
    id: string;
    roomId: string;
    userId: string;
    username: string;
    displayName: string;
    avatarUrl?: string;
    content: string;
  }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO room_messages (id, room_id, user_id, username, display_name, avatar_url, content)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.id,
        data.roomId,
        data.userId,
        data.username,
        data.displayName,
        data.avatarUrl || null,
        data.content,
      ]
    );
  }

  async getRecentMessages(roomId: string, limit = 50): Promise<RoomChatMessage[]> {
    const [rows] = await pool.execute<MessageRow[]>(
      `SELECT * FROM room_messages WHERE room_id = ? ORDER BY created_at ASC LIMIT ?`,
      [roomId, limit]
    );
    return rows.map(r => ({
      id: r.id,
      roomId: r.room_id,
      userId: r.user_id,
      username: r.username,
      displayName: r.display_name,
      avatarUrl: r.avatar_url || undefined,
      content: r.content,
      timestamp: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    }));
  }

  async updateCurrentTrack(roomId: string, trackId: string): Promise<void> {
    await pool.execute<ResultSetHeader>(
      "UPDATE listening_rooms SET current_track_id = ? WHERE id = ?",
      [trackId, roomId]
    );
  }

  private mapRoom(r: RoomRow): ListeningRoomSummary {
    return {
      id: r.id,
      roomCode: r.room_code,
      title: r.title,
      description: r.description || undefined,
      privacy: r.privacy,
      leaderId: r.leader_id,
      leaderName: r.leader_name,
      currentTrackId: r.current_track_id || undefined,
      participantCount: Number(r.member_count || 1),
      maxCapacity: r.max_capacity,
      isLocked: Boolean(r.is_locked),
      createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    };
  }
}

export const roomRepository = new RoomRepository();


import { RowDataPacket, ResultSetHeader } from "mysql2";
import { pool } from "../database/index.js";
import { ArtistClaimStatus, RightsType } from "@sonora/contracts";

export interface ClaimRow extends RowDataPacket {
  id: string;
  user_id: string;
  artist_name: string;
  legal_name: string;
  proof_document_url: string | null;
  official_website: string | null;
  status: ArtistClaimStatus;
  reviewed_at: Date | null;
  created_at: Date;
}

export interface UploadRow extends RowDataPacket {
  id: string;
  artist_id: string;
  title: string;
  duration_seconds: number;
  file_key: string;
  rights_type: string;
  rights_declaration_accepted: number;
  created_at: Date;
}

export class ArtistRepository {
  async createClaim(claim: {
    id: string;
    userId: string;
    artistName: string;
    legalName: string;
    proofDocumentUrl?: string;
    officialWebsite?: string;
  }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO artist_claims (id, user_id, artist_name, legal_name, proof_document_url, official_website, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [
        claim.id,
        claim.userId,
        claim.artistName,
        claim.legalName,
        claim.proofDocumentUrl || null,
        claim.officialWebsite || null,
      ]
    );
  }

  async findClaimByUserId(userId: string): Promise<ClaimRow | null> {
    const [rows] = await pool.execute<ClaimRow[]>(
      "SELECT * FROM artist_claims WHERE user_id = ? ORDER BY created_at DESC LIMIT 1",
      [userId]
    );
    return rows[0] || null;
  }

  async createProfile(profile: { id: string; userId: string; name: string; bio?: string; avatarUrl?: string }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO artist_profiles (id, user_id, name, bio, avatar_url)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name), bio = VALUES(bio)`,
      [profile.id, profile.userId, profile.name, profile.bio || null, profile.avatarUrl || null]
    );
  }

  async findProfileByUserId(userId: string): Promise<RowDataPacket | null> {
    const [rows] = await pool.execute<RowDataPacket[]>(
      "SELECT * FROM artist_profiles WHERE user_id = ? LIMIT 1",
      [userId]
    );
    return rows[0] || null;
  }

  async createUpload(upload: {
    id: string;
    artistId: string;
    title: string;
    durationSeconds: number;
    fileKey: string;
    rightsType: RightsType;
    declarationAccepted: boolean;
  }): Promise<void> {
    await pool.execute<ResultSetHeader>(
      `INSERT INTO artist_uploads (id, artist_id, title, duration_seconds, file_key, rights_type, rights_declaration_accepted)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        upload.id,
        upload.artistId,
        upload.title,
        upload.durationSeconds,
        upload.fileKey,
        upload.rightsType,
        upload.declarationAccepted ? 1 : 0,
      ]
    );
  }

  async findUploadsByArtistId(artistId: string): Promise<UploadRow[]> {
    const [rows] = await pool.execute<UploadRow[]>(
      "SELECT * FROM artist_uploads WHERE artist_id = ? ORDER BY created_at DESC",
      [artistId]
    );
    return rows;
  }
}

export const artistRepository = new ArtistRepository();


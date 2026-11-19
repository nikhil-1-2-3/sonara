import { RowDataPacket, ResultSetHeader } from "mysql2";
import { pool } from "../database/index.js";
import { TrackSummary, ArtistSummary, AlbumSummary, TrackRights, AudioQuality, RightsType } from "@sonora/contracts";

interface TrackRow extends RowDataPacket {
  id: string;
  title: string;
  duration_seconds: number;
  artist_id: string;
  artist_name: string;
  album_id: string | null;
  album_title: string | null;
  cover_url: string | null;
  audio_storage_key: string;
  isrc: string | null;
  audio_quality: string;
  license_type: string;
  play_count: number;
}

interface ArtistRow extends RowDataPacket {
  id: string;
  name: string;
  slug: string;
  bio: string | null;
  image_url: string | null;
  header_url: string | null;
  is_verified: number;
  monthly_listeners: number;
}

interface AlbumRow extends RowDataPacket {
  id: string;
  title: string;
  artist_id: string;
  artist_name: string;
  cover_url: string | null;
  release_date: Date;
  track_count: number;
}

interface RightsRow extends RowDataPacket {
  track_id: string;
  can_stream_on_demand: number;
  can_together_stream: number;
  is_explicit: number;
  territories: string;
  rights_holder: string;
  license_type: string;
}

export class MusicRepository {
  async findTrackById(id: string): Promise<TrackSummary | null> {
    const [rows] = await pool.execute<TrackRow[]>(
      `SELECT t.id, t.title, t.duration_seconds, t.artist_id, a.name AS artist_name,
              t.album_id, alb.title AS album_title, alb.cover_url, t.audio_storage_key,
              t.isrc, t.audio_quality, t.license_type, t.play_count
       FROM tracks t
       JOIN artists a ON t.artist_id = a.id
       LEFT JOIN albums alb ON t.album_id = alb.id
       WHERE t.id = ?
       LIMIT 1`,
      [id]
    );
    if (!rows[0]) return null;
    return this.mapTrack(rows[0]);
  }

  async findDiscoverTracks(limit = 12): Promise<TrackSummary[]> {
    const [rows] = await pool.query<TrackRow[]>(
      `SELECT t.id, t.title, t.duration_seconds, t.artist_id, a.name AS artist_name,
              t.album_id, alb.title AS album_title, alb.cover_url, t.audio_storage_key,
              t.isrc, t.audio_quality, t.license_type, t.play_count
       FROM tracks t
       JOIN artists a ON t.artist_id = a.id
       LEFT JOIN albums alb ON t.album_id = alb.id
       ORDER BY t.play_count DESC
       LIMIT ?`,
      [limit]
    );
    return rows.map(r => this.mapTrack(r));
  }

  async findHiddenGems(limit = 6): Promise<TrackSummary[]> {
    const [rows] = await pool.query<TrackRow[]>(
      `SELECT t.id, t.title, t.duration_seconds, t.artist_id, a.name AS artist_name,
              t.album_id, alb.title AS album_title, alb.cover_url, t.audio_storage_key,
              t.isrc, t.audio_quality, t.license_type, t.play_count
       FROM tracks t
       JOIN artists a ON t.artist_id = a.id
       LEFT JOIN albums alb ON t.album_id = alb.id
       WHERE t.license_type = 'creative_commons'
       ORDER BY RAND()
       LIMIT ?`,
      [limit]
    );
    return rows.map(r => this.mapTrack(r));
  }

  async search(query: string, limit = 10): Promise<{ tracks: TrackSummary[]; artists: ArtistSummary[]; albums: AlbumSummary[] }> {
    const searchTerm = `%${query.toLowerCase()}%`;

    const [trackRows] = await pool.execute<TrackRow[]>(
      `SELECT t.id, t.title, t.duration_seconds, t.artist_id, a.name AS artist_name,
              t.album_id, alb.title AS album_title, alb.cover_url, t.audio_storage_key,
              t.isrc, t.audio_quality, t.license_type, t.play_count
       FROM tracks t
       JOIN artists a ON t.artist_id = a.id
       LEFT JOIN albums alb ON t.album_id = alb.id
       WHERE LOWER(t.title) LIKE ? OR LOWER(a.name) LIKE ?
       LIMIT ?`,
      [searchTerm, searchTerm, limit]
    );

    const [artistRows] = await pool.execute<ArtistRow[]>(
      `SELECT * FROM artists WHERE LOWER(name) LIKE ? LIMIT ?`,
      [searchTerm, limit]
    );

    const [albumRows] = await pool.execute<AlbumRow[]>(
      `SELECT alb.id, alb.title, alb.artist_id, a.name AS artist_name, alb.cover_url, alb.release_date, alb.track_count
       FROM albums alb
       JOIN artists a ON alb.artist_id = a.id
       WHERE LOWER(alb.title) LIKE ?
       LIMIT ?`,
      [searchTerm, limit]
    );

    return {
      tracks: trackRows.map(r => this.mapTrack(r)),
      artists: artistRows.map(r => this.mapArtist(r)),
      albums: albumRows.map(r => this.mapAlbum(r)),
    };
  }

  async findArtistById(id: string): Promise<ArtistSummary | null> {
    const [rows] = await pool.execute<ArtistRow[]>(
      "SELECT * FROM artists WHERE id = ? OR slug = ? LIMIT 1",
      [id, id]
    );
    if (!rows[0]) return null;
    return this.mapArtist(rows[0]);
  }

  async findArtistTopTracks(artistId: string, limit = 5): Promise<TrackSummary[]> {
    const [rows] = await pool.execute<TrackRow[]>(
      `SELECT t.id, t.title, t.duration_seconds, t.artist_id, a.name AS artist_name,
              t.album_id, alb.title AS album_title, alb.cover_url, t.audio_storage_key,
              t.isrc, t.audio_quality, t.license_type, t.play_count
       FROM tracks t
       JOIN artists a ON t.artist_id = a.id
       LEFT JOIN albums alb ON t.album_id = alb.id
       WHERE t.artist_id = ?
       ORDER BY t.play_count DESC
       LIMIT ?`,
      [artistId, limit]
    );
    return rows.map(r => this.mapTrack(r));
  }

  async findAlbumById(id: string): Promise<AlbumSummary | null> {
    const [rows] = await pool.execute<AlbumRow[]>(
      `SELECT alb.id, alb.title, alb.artist_id, a.name AS artist_name, alb.cover_url, alb.release_date, alb.track_count
       FROM albums alb
       JOIN artists a ON alb.artist_id = a.id
       WHERE alb.id = ? LIMIT 1`,
      [id]
    );
    if (!rows[0]) return null;
    return this.mapAlbum(rows[0]);
  }

  async findTracksByAlbum(albumId: string): Promise<TrackSummary[]> {
    const [rows] = await pool.execute<TrackRow[]>(
      `SELECT t.id, t.title, t.duration_seconds, t.artist_id, a.name AS artist_name,
              t.album_id, alb.title AS album_title, alb.cover_url, t.audio_storage_key,
              t.isrc, t.audio_quality, t.license_type, t.play_count
       FROM tracks t
       JOIN artists a ON t.artist_id = a.id
       LEFT JOIN albums alb ON t.album_id = alb.id
       WHERE t.album_id = ?`,
      [albumId]
    );
    return rows.map(r => this.mapTrack(r));
  }

  async findMoods(): Promise<Array<{ id: string; title: string; description: string; iconName: string; coverGradient: string }>> {
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM moods");
    return rows.map(r => ({
      id: r.id,
      title: r.title,
      description: r.description,
      iconName: r.icon_name,
      coverGradient: r.cover_gradient,
    }));
  }

  async findTracksByMood(moodId: string): Promise<TrackSummary[]> {
    const [rows] = await pool.execute<TrackRow[]>(
      `SELECT t.id, t.title, t.duration_seconds, t.artist_id, a.name AS artist_name,
              t.album_id, alb.title AS album_title, alb.cover_url, t.audio_storage_key,
              t.isrc, t.audio_quality, t.license_type, t.play_count
       FROM tracks t
       JOIN artists a ON t.artist_id = a.id
       LEFT JOIN albums alb ON t.album_id = alb.id
       JOIN track_moods tm ON t.id = tm.track_id
       WHERE tm.mood_id = ?`,
      [moodId]
    );
    return rows.map(r => this.mapTrack(r));
  }

  async findGenres(): Promise<Array<{ id: string; name: string; description: string; colorAccent: string }>> {
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM genres");
    return rows.map(r => ({
      id: r.id,
      name: r.name,
      description: r.description,
      colorAccent: r.color_accent,
    }));
  }

  async findTrackRights(trackId: string): Promise<TrackRights | null> {
    const [rows] = await pool.execute<RightsRow[]>(
      "SELECT * FROM track_rights WHERE track_id = ? LIMIT 1",
      [trackId]
    );
    if (!rows[0]) return null;
    const r = rows[0];
    return {
      trackId: r.track_id,
      canStreamOnDemand: Boolean(r.can_stream_on_demand),
      canTogetherStream: Boolean(r.can_together_stream),
      isExplicit: Boolean(r.is_explicit),
      territories: r.territories.split(","),
      rightsHolder: r.rights_holder,
      licenseType: r.license_type as RightsType,
    };
  }

  async incrementPlayCount(trackId: string): Promise<void> {
    await pool.execute<ResultSetHeader>(
      "UPDATE tracks SET play_count = play_count + 1 WHERE id = ?",
      [trackId]
    );
  }

  private mapTrack(r: TrackRow): TrackSummary {
    return {
      id: r.id,
      title: r.title,
      durationSeconds: r.duration_seconds,
      artistId: r.artist_id,
      artistName: r.artist_name,
      albumId: r.album_id || undefined,
      albumTitle: r.album_title || undefined,
      coverUrl: r.cover_url || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
      audioUrl: r.audio_storage_key,
      isrc: r.isrc || undefined,
      audioQuality: r.audio_quality as AudioQuality,
      licenseType: r.license_type as RightsType,
    };
  }

  private mapArtist(r: ArtistRow): ArtistSummary {
    return {
      id: r.id,
      name: r.name,
      slug: r.slug,
      imageUrl: r.image_url || undefined,
      isVerified: Boolean(r.is_verified),
      monthlyListeners: r.monthly_listeners,
    };
  }

  private mapAlbum(r: AlbumRow): AlbumSummary {
    return {
      id: r.id,
      title: r.title,
      artistId: r.artist_id,
      artistName: r.artist_name,
      coverUrl: r.cover_url || undefined,
      releaseDate: r.release_date ? new Date(r.release_date).toISOString().split("T")[0] : "",
      trackCount: r.track_count,
    };
  }
}

export const musicRepository = new MusicRepository();


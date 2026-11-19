import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { playlistRepository } from "../repositories/playlistRepository.js";
import { config } from "../config/index.js";
import { TrackSummary } from "@sonora/contracts";

const createPlaylistSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  coverUrl: z.string().url().optional(),
  isPublic: z.boolean().optional(),
});

const updatePlaylistSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  coverUrl: z.string().url().optional(),
  isPublic: z.boolean().optional(),
});

async function hydrateTracks(trackIds: string[]): Promise<TrackSummary[]> {
  if (trackIds.length === 0) return [];

  const promises = trackIds.map(async (id) => {
    try {
      const res = await fetch(`${config.MUSIC_SVC_URL}/api/v1/music/tracks/${id}`);
      if (!res.ok) return null;
      const json = await res.json() as { success: boolean; data: TrackSummary };
      return json.data;
    } catch {
      return null;
    }
  });

  const results = await Promise.all(promises);
  return results.filter((t): t is TrackSummary => t !== null);
}

export class PlaylistController {
  async createPlaylist(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Sign in required to create playlists." },
      });
      return;
    }

    try {
      const validated = createPlaylistSchema.parse(req.body);
      const playlistId = uuidv4();

      await playlistRepository.createPlaylist({
        id: playlistId,
        userId,
        title: validated.title,
        description: validated.description,
        coverUrl: validated.coverUrl,
        isPublic: validated.isPublic,
      });

      const created = await playlistRepository.findPlaylistById(playlistId);

      res.status(201).json({
        success: true,
        data: created,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Invalid playlist details.", details: err.errors },
        });
        return;
      }
      res.status(500).json({
        success: false,
        error: { code: "INTERNAL_ERROR", message: "Failed to create playlist." },
      });
    }
  }

  async getMyPlaylists(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Sign in required." },
      });
      return;
    }

    const playlists = await playlistRepository.findUserPlaylists(userId);
    res.status(200).json({
      success: true,
      data: playlists,
    });
  }

  async getPlaylistById(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const playlist = await playlistRepository.findPlaylistById(id);

    if (!playlist) {
      res.status(404).json({
        success: false,
        error: { code: "PLAYLIST_NOT_FOUND", message: "Playlist could not be found." },
      });
      return;
    }

    const trackIds = await playlistRepository.findPlaylistTrackIds(id);
    const tracks = await hydrateTracks(trackIds);

    res.status(200).json({
      success: true,
      data: {
        ...playlist,
        tracks,
      },
    });
  }

  async updatePlaylist(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Sign in required." },
      });
      return;
    }

    const existing = await playlistRepository.findPlaylistById(id);
    if (!existing || existing.userId !== userId) {
      res.status(403).json({
        success: false,
        error: { code: "FORBIDDEN", message: "You do not own this playlist." },
      });
      return;
    }

    try {
      const validated = updatePlaylistSchema.parse(req.body);
      await playlistRepository.updatePlaylist(id, validated);
      const updated = await playlistRepository.findPlaylistById(id);

      res.status(200).json({
        success: true,
        data: updated,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Invalid fields.", details: err.errors },
        });
        return;
      }
      res.status(500).json({
        success: false,
        error: { code: "INTERNAL_ERROR", message: "Failed to update playlist." },
      });
    }
  }

  async deletePlaylist(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    const { id } = req.params;

    if (!userId) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Sign in required." },
      });
      return;
    }

    const deleted = await playlistRepository.deletePlaylist(id, userId);
    if (!deleted) {
      res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Playlist not found or not owned by you." },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { message: "Playlist deleted." },
    });
  }

  async addTrack(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    const { id } = req.params;
    const { trackId } = req.body;

    if (!userId) {
      res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } });
      return;
    }

    if (!trackId) {
      res.status(400).json({ success: false, error: { code: "MISSING_TRACK_ID", message: "trackId is required." } });
      return;
    }

    const playlist = await playlistRepository.findPlaylistById(id);
    if (!playlist || playlist.userId !== userId) {
      res.status(403).json({ success: false, error: { code: "FORBIDDEN", message: "Cannot edit this playlist." } });
      return;
    }

    await playlistRepository.addTrack(id, trackId);
    res.status(200).json({ success: true, data: { message: "Track added to playlist." } });
  }

  async removeTrack(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    const { id, trackId } = req.params;

    if (!userId) {
      res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } });
      return;
    }

    const playlist = await playlistRepository.findPlaylistById(id);
    if (!playlist || playlist.userId !== userId) {
      res.status(403).json({ success: false, error: { code: "FORBIDDEN", message: "Cannot edit this playlist." } });
      return;
    }

    await playlistRepository.removeTrack(id, trackId);
    res.status(200).json({ success: true, data: { message: "Track removed from playlist." } });
  }

  // Liked Tracks
  async toggleLike(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    const { trackId } = req.params;

    if (!userId) {
      res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } });
      return;
    }

    const isLiked = await playlistRepository.toggleLikeTrack(userId, trackId);
    res.status(200).json({
      success: true,
      data: { isLiked, message: isLiked ? "Saved to Liked Tracks." : "Removed from Liked Tracks." },
    });
  }

  async getLikedTracks(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } });
      return;
    }

    const trackIds = await playlistRepository.findUserLikedTrackIds(userId);
    const tracks = await hydrateTracks(trackIds);

    res.status(200).json({
      success: true,
      data: tracks,
    });
  }

  // Listening History
  async recordHistory(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    const { trackId, durationSeconds } = req.body;

    if (!userId || !trackId) {
      res.status(200).json({ success: false }); // silently ignore anonymous history
      return;
    }

    await playlistRepository.recordHistory(userId, trackId, durationSeconds || 0);
    res.status(200).json({ success: true });
  }

  async getHistory(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } });
      return;
    }

    const trackIds = await playlistRepository.findListeningHistoryTrackIds(userId, 20);
    const tracks = await hydrateTracks(trackIds);

    res.status(200).json({
      success: true,
      data: tracks,
    });
  }
}

export const playlistController = new PlaylistController();


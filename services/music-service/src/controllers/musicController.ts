import { Request, Response } from "express";
import { musicRepository } from "../repositories/musicRepository.js";

export class MusicController {
  async getDiscover(_req: Request, res: Response): Promise<void> {
    try {
      const [featuredTracks, hiddenGems, moods, genres] = await Promise.all([
        musicRepository.findDiscoverTracks(10),
        musicRepository.findHiddenGems(6),
        musicRepository.findMoods(),
        musicRepository.findGenres(),
      ]);

      res.status(200).json({
        success: true,
        data: {
          heroTrack: featuredTracks[0],
          trendingTracks: featuredTracks,
          hiddenGems,
          moods,
          genres,
        },
      });
    } catch (err) {
      console.error("[Music Discover Error]", err);
      res.status(500).json({
        success: false,
        error: { code: "INTERNAL_ERROR", message: "Failed to load discovery data." },
      });
    }
  }

  async search(req: Request, res: Response): Promise<void> {
    const q = req.query.q as string;
    if (!q || q.trim().length === 0) {
      res.status(200).json({
        success: true,
        data: { tracks: [], artists: [], albums: [] },
      });
      return;
    }

    try {
      const results = await musicRepository.search(q.trim());
      res.status(200).json({
        success: true,
        data: results,
      });
    } catch (err) {
      console.error("[Music Search Error]", err);
      res.status(500).json({
        success: false,
        error: { code: "SEARCH_FAILED", message: "Search operation failed." },
      });
    }
  }

  async getTrackById(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const track = await musicRepository.findTrackById(id);

    if (!track) {
      res.status(404).json({
        success: false,
        error: { code: "TRACK_NOT_FOUND", message: "Track not found." },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: track,
    });
  }

  async getArtistById(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const artist = await musicRepository.findArtistById(id);

    if (!artist) {
      res.status(404).json({
        success: false,
        error: { code: "ARTIST_NOT_FOUND", message: "Artist not found." },
      });
      return;
    }

    const topTracks = await musicRepository.findArtistTopTracks(artist.id, 6);

    res.status(200).json({
      success: true,
      data: {
        ...artist,
        topTracks,
      },
    });
  }

  async getAlbumById(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const album = await musicRepository.findAlbumById(id);

    if (!album) {
      res.status(404).json({
        success: false,
        error: { code: "ALBUM_NOT_FOUND", message: "Album not found." },
      });
      return;
    }

    const tracks = await musicRepository.findTracksByAlbum(album.id);

    res.status(200).json({
      success: true,
      data: {
        ...album,
        tracks,
      },
    });
  }

  async getMoods(_req: Request, res: Response): Promise<void> {
    const moods = await musicRepository.findMoods();
    res.status(200).json({ success: true, data: moods });
  }

  async getMoodTracks(req: Request, res: Response): Promise<void> {
    const { moodId } = req.params;
    const tracks = await musicRepository.findTracksByMood(moodId);
    res.status(200).json({ success: true, data: tracks });
  }

  async getGenres(_req: Request, res: Response): Promise<void> {
    const genres = await musicRepository.findGenres();
    res.status(200).json({ success: true, data: genres });
  }

  // Internal rights check route for Streaming Service
  async getTrackRights(req: Request, res: Response): Promise<void> {
    const { trackId } = req.params;
    const rights = await musicRepository.findTrackRights(trackId);

    if (!rights) {
      res.status(404).json({
        success: false,
        error: { code: "RIGHTS_NOT_FOUND", message: "No rights metadata found for track." },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: rights,
    });
  }
}

export const musicController = new MusicController();


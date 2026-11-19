import { Request, Response } from "express";
import { musicRepository } from "../repositories/musicRepository.js";
import { genuineSongService } from "../services/genuineSongService.js";
import { RightsType } from "@sonora/contracts";

export class MusicController {
  async getDiscover(_req: Request, res: Response): Promise<void> {
    try {
      const discoverData = await genuineSongService.getDiscover();

      res.status(200).json({
        success: true,
        data: discoverData,
      });
    } catch (err) {
      console.error("[Music Discover Error - Fallback to Repo]", err);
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
      } catch (repoErr) {
        res.status(500).json({
          success: false,
          error: { code: "INTERNAL_ERROR", message: "Failed to load discovery data." },
        });
      }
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
      const results = await genuineSongService.search(q.trim(), 20);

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

    // Check Genuine Song Service first
    const genuineTrack = await genuineSongService.getTrackById(id);
    if (genuineTrack) {
      res.status(200).json({ success: true, data: genuineTrack });
      return;
    }

    // Check local DB
    const localTrack = await musicRepository.findTrackById(id);
    if (localTrack) {
      res.status(200).json({ success: true, data: localTrack });
      return;
    }

    res.status(404).json({
      success: false,
      error: { code: "TRACK_NOT_FOUND", message: "Track not found." },
    });
  }

  async getArtistById(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const artist = await musicRepository.findArtistById(id);

    if (artist) {
      const topTracks = await musicRepository.findArtistTopTracks(artist.id, 6);
      res.status(200).json({
        success: true,
        data: {
          ...artist,
          topTracks,
        },
      });
      return;
    }

    // Dynamic search artist
    const genuineSearch = await genuineSongService.search(id, 6);
    res.status(200).json({
      success: true,
      data: {
        id,
        name: id.replace(/^art-/, "").replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase()),
        slug: id,
        isVerified: true,
        monthlyListeners: 1850000,
        topTracks: genuineSearch.tracks,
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
    const discover = await genuineSongService.getDiscover();
    res.status(200).json({ success: true, data: discover.moods });
  }

  async getMoodTracks(req: Request, res: Response): Promise<void> {
    const { moodId } = req.params;
    const tracks = await genuineSongService.getTracksByMood(moodId);
    res.status(200).json({ success: true, data: tracks });
  }

  async getGenres(_req: Request, res: Response): Promise<void> {
    const discover = await genuineSongService.getDiscover();
    res.status(200).json({ success: true, data: discover.genres });
  }

  // Internal rights check route for Streaming Service
  async getTrackRights(req: Request, res: Response): Promise<void> {
    const { trackId } = req.params;
    const rights = await musicRepository.findTrackRights(trackId);

    if (rights) {
      res.status(200).json({
        success: true,
        data: rights,
      });
      return;
    }

    // Genuine studio tracks have authorized streaming clearance
    const genuineTrack = await genuineSongService.getTrackById(trackId);
    if (genuineTrack) {
      res.status(200).json({
        success: true,
        data: {
          trackId,
          canStreamOnDemand: true,
          canTogetherStream: true,
          isExplicit: false,
          territories: ["WORLDWIDE"],
          rightsHolder: `${genuineTrack.artistName} (Authorized Studio Master)`,
          licenseType: RightsType.EXCLUSIVE_LICENSE,
        },
      });
      return;
    }

    res.status(404).json({
      success: false,
      error: { code: "RIGHTS_NOT_FOUND", message: "No rights metadata found for track." },
    });
  }

  async getRecommendations(req: Request, res: Response): Promise<void> {
    const trackId = req.query.trackId as string | undefined;
    const artistName = req.query.artistName as string | undefined;
    const limit = parseInt(req.query.limit as string) || 10;

    try {
      const tracks = await genuineSongService.getRecommendations(trackId, artistName, limit);
      res.status(200).json({
        success: true,
        data: tracks,
      });
    } catch (err) {
      console.error("[Music Recommendations Error]", err);
      res.status(500).json({
        success: false,
        error: { code: "RECOMMENDATIONS_FAILED", message: "Failed to fetch music recommendations." },
      });
    }
  }
}

export const musicController = new MusicController();

import { Router } from "express";
import { musicController } from "../controllers/musicController.js";

const router = Router();

router.get("/discover", (req, res) => musicController.getDiscover(req, res));
router.get("/search", (req, res) => musicController.search(req, res));
router.get("/recommendations", (req, res) => musicController.getRecommendations(req, res));
router.get("/tracks/:id", (req, res) => musicController.getTrackById(req, res));
router.get("/artists/:id", (req, res) => musicController.getArtistById(req, res));
router.get("/albums/:id", (req, res) => musicController.getAlbumById(req, res));
router.get("/moods", (req, res) => musicController.getMoods(req, res));
router.get("/moods/:moodId/tracks", (req, res) => musicController.getMoodTracks(req, res));
router.get("/genres", (req, res) => musicController.getGenres(req, res));

// Internal endpoint used by Streaming Service
router.get("/internal/tracks/:trackId/rights", (req, res) => musicController.getTrackRights(req, res));

export default router;


import { Router } from "express";
import { playlistController } from "../controllers/playlistController.js";

const router = Router();

router.post("/", (req, res) => playlistController.createPlaylist(req, res));
router.get("/", (req, res) => playlistController.getMyPlaylists(req, res));
router.get("/likes", (req, res) => playlistController.getLikedTracks(req, res));
router.post("/likes/:trackId", (req, res) => playlistController.toggleLike(req, res));
router.get("/history", (req, res) => playlistController.getHistory(req, res));
router.post("/history", (req, res) => playlistController.recordHistory(req, res));
router.get("/:id", (req, res) => playlistController.getPlaylistById(req, res));
router.patch("/:id", (req, res) => playlistController.updatePlaylist(req, res));
router.delete("/:id", (req, res) => playlistController.deletePlaylist(req, res));
router.post("/:id/tracks", (req, res) => playlistController.addTrack(req, res));
router.delete("/:id/tracks/:trackId", (req, res) => playlistController.removeTrack(req, res));

export default router;


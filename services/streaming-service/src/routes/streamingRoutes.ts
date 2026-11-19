import { Router } from "express";
import { streamingController } from "../controllers/streamingController.js";

const router = Router();

router.post("/resolve", (req, res) => streamingController.resolve(req, res));
router.get("/tracks/:id/availability", (req, res) => streamingController.availability(req, res));
router.get("/stream/:trackId", (req, res) => streamingController.streamAudio(req, res));
router.get("/play/:trackId", (req, res) => streamingController.streamAudio(req, res));

export default router;

import { Router } from "express";
import { streamingController } from "../controllers/streamingController.js";

const router = Router();

router.post("/resolve", (req, res) => streamingController.resolve(req, res));
router.get("/tracks/:id/availability", (req, res) => streamingController.availability(req, res));

export default router;


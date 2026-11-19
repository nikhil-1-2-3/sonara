import { Router } from "express";
import { artistController } from "../controllers/artistController.js";

const router = Router();

router.post("/claim", (req, res) => artistController.submitClaim(req, res));
router.get("/me", (req, res) => artistController.getMyProfile(req, res));
router.post("/uploads", (req, res) => artistController.uploadTrack(req, res));
router.get("/uploads", (req, res) => artistController.getMyUploads(req, res));

export default router;


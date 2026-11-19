import { Router } from "express";
import { socialController } from "../controllers/socialController.js";

const router = Router();

router.post("/reviews", (req, res) => socialController.createReview(req, res));
router.get("/reviews", (req, res) => socialController.getReviews(req, res));
router.get("/feed", (req, res) => socialController.getFeed(req, res));
router.post("/posts", (req, res) => socialController.createPost(req, res));
router.post("/reports", (req, res) => socialController.submitReport(req, res));

export default router;


import { Router } from "express";
import { userController } from "../controllers/userController.js";

const router = Router();

router.get("/me/preferences", (req, res) => userController.getMyPreferences(req, res));
router.patch("/me/preferences", (req, res) => userController.updateMyPreferences(req, res));
router.patch("/me", (req, res) => userController.updateMyProfile(req, res));
router.get("/:username", (req, res) => userController.getProfileByUsername(req, res));
router.post("/:userId/follow", (req, res) => userController.followUser(req, res));
router.delete("/:userId/follow", (req, res) => userController.unfollowUser(req, res));

export default router;


import { Router } from "express";
import { authController } from "../controllers/authController.js";

const router = Router();

router.post("/register", (req, res) => authController.register(req, res));
router.post("/login", (req, res) => authController.login(req, res));
router.post("/refresh", (req, res) => authController.refresh(req, res));
router.post("/verify-email", (req, res) => authController.verifyEmail(req, res));
router.post("/forgot-password", (req, res) => authController.forgotPassword(req, res));
router.post("/reset-password", (req, res) => authController.resetPassword(req, res));
router.post("/logout", (req, res) => authController.logout(req, res));
router.get("/me", (req, res) => authController.getMe(req, res));

// Google OAuth routes
router.get("/google", (req, res) => authController.googleOAuth(req, res));
router.post("/google/mock-login", (req, res) => authController.googleMockLogin(req, res));

export default router;


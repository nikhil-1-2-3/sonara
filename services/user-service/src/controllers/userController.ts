import { Request, Response } from "express";
import { z } from "zod";
import { AudioQuality } from "@sonora/contracts";
import { userProfileRepository } from "../repositories/userProfileRepository.js";

const updateProfileSchema = z.object({
  displayName: z.string().min(1).max(50).optional(),
  bio: z.string().max(500).optional(),
  avatarUrl: z.string().url().optional(),
  bannerUrl: z.string().url().optional(),
});

const updatePreferencesSchema = z.object({
  theme: z.enum(["obsidian", "kintsugi"]).optional(),
  preferredAudioQuality: z.nativeEnum(AudioQuality).optional(),
  autoplay: z.boolean().optional(),
  normalizeVolume: z.boolean().optional(),
  privateSession: z.boolean().optional(),
});

export class UserController {
  async getProfileByUsername(req: Request, res: Response): Promise<void> {
    const { username } = req.params;
    const profile = await userProfileRepository.findByUsername(username);

    if (!profile) {
      res.status(404).json({
        success: false,
        error: { code: "PROFILE_NOT_FOUND", message: "User profile does not exist." },
      });
      return;
    }

    const currentUserId = req.headers["x-user-id"] as string | undefined;
    let isFollowing = false;
    if (currentUserId && currentUserId !== profile.id) {
      isFollowing = await userProfileRepository.isFollowing(currentUserId, profile.id);
    }

    res.status(200).json({
      success: true,
      data: {
        ...profile,
        isFollowing,
      },
    });
  }

  async updateMyProfile(req: Request, res: Response): Promise<void> {
    const currentUserId = req.headers["x-user-id"] as string;
    if (!currentUserId) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required." },
      });
      return;
    }

    try {
      const validated = updateProfileSchema.parse(req.body);
      await userProfileRepository.updateProfile(currentUserId, validated);
      const updated = await userProfileRepository.findById(currentUserId);

      res.status(200).json({
        success: true,
        data: updated,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Invalid fields provided.", details: err.errors },
        });
        return;
      }
      res.status(500).json({
        success: false,
        error: { code: "INTERNAL_ERROR", message: "Failed to update profile." },
      });
    }
  }

  async getMyPreferences(req: Request, res: Response): Promise<void> {
    const currentUserId = req.headers["x-user-id"] as string;
    if (!currentUserId) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required." },
      });
      return;
    }

    const preferences = await userProfileRepository.findPreferences(currentUserId);
    res.status(200).json({
      success: true,
      data: preferences || {
        theme: "obsidian",
        preferredAudioQuality: "320kbps",
        autoplay: true,
        normalizeVolume: true,
        privateSession: false,
      },
    });
  }

  async updateMyPreferences(req: Request, res: Response): Promise<void> {
    const currentUserId = req.headers["x-user-id"] as string;
    if (!currentUserId) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required." },
      });
      return;
    }

    try {
      const validated = updatePreferencesSchema.parse(req.body);
      await userProfileRepository.updatePreferences(currentUserId, validated);
      const updated = await userProfileRepository.findPreferences(currentUserId);

      res.status(200).json({
        success: true,
        data: updated,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Invalid preference fields.", details: err.errors },
        });
        return;
      }
      res.status(500).json({
        success: false,
        error: { code: "INTERNAL_ERROR", message: "Failed to update preferences." },
      });
    }
  }

  async followUser(req: Request, res: Response): Promise<void> {
    const currentUserId = req.headers["x-user-id"] as string;
    const { userId: targetUserId } = req.params;

    if (!currentUserId) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required." },
      });
      return;
    }

    if (currentUserId === targetUserId) {
      res.status(400).json({
        success: false,
        error: { code: "CANNOT_FOLLOW_SELF", message: "You cannot follow your own profile." },
      });
      return;
    }

    const success = await userProfileRepository.follow(currentUserId, targetUserId);
    res.status(200).json({
      success: true,
      data: { following: true, message: success ? "User followed." : "Already following." },
    });
  }

  async unfollowUser(req: Request, res: Response): Promise<void> {
    const currentUserId = req.headers["x-user-id"] as string;
    const { userId: targetUserId } = req.params;

    if (!currentUserId) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Authentication required." },
      });
      return;
    }

    const success = await userProfileRepository.unfollow(currentUserId, targetUserId);
    res.status(200).json({
      success: true,
      data: { following: false, message: success ? "User unfollowed." : "Not following." },
    });
  }
}

export const userController = new UserController();

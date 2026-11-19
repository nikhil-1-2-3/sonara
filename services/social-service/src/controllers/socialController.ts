import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { socialRepository } from "../repositories/socialRepository.js";

const reviewSchema = z.object({
  targetType: z.enum(["track", "album"]),
  targetId: z.string().min(1),
  targetTitle: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(1).max(200),
  content: z.string().min(10).max(2000),
});

const postSchema = z.object({
  content: z.string().min(1).max(1000),
  attachedTrackId: z.string().optional(),
  attachedPlaylistId: z.string().optional(),
});

const reportSchema = z.object({
  targetType: z.string().min(1),
  targetId: z.string().min(1),
  reason: z.string().min(3).max(255),
  details: z.string().max(1000).optional(),
});

export class SocialController {
  async createReview(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    const username = (req.headers["x-user-username"] as string) || "listener";
    const displayName = (req.headers["x-user-displayname"] as string) || username;

    if (!userId) {
      res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Sign in required to review." } });
      return;
    }

    try {
      const validated = reviewSchema.parse(req.body);
      const reviewId = uuidv4();

      await socialRepository.createReview({
        id: reviewId,
        userId,
        username,
        displayName,
        targetType: validated.targetType,
        targetId: validated.targetId,
        targetTitle: validated.targetTitle,
        rating: validated.rating,
        title: validated.title,
        content: validated.content,
      });

      res.status(201).json({
        success: true,
        data: { reviewId, message: "Review published successfully." },
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", details: err.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to publish review." } });
    }
  }

  async getReviews(req: Request, res: Response): Promise<void> {
    const { targetType, targetId } = req.query as { targetType?: string; targetId?: string };
    const reviews = await socialRepository.findReviews(targetType, targetId);

    res.status(200).json({
      success: true,
      data: reviews,
    });
  }

  async getFeed(_req: Request, res: Response): Promise<void> {
    const posts = await socialRepository.findCommunityFeed();
    res.status(200).json({
      success: true,
      data: posts,
    });
  }

  async createPost(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    const username = (req.headers["x-user-username"] as string) || "listener";
    const displayName = (req.headers["x-user-displayname"] as string) || username;

    if (!userId) {
      res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } });
      return;
    }

    try {
      const validated = postSchema.parse(req.body);
      const postId = uuidv4();

      await socialRepository.createPost({
        id: postId,
        userId,
        username,
        displayName,
        content: validated.content,
        attachedTrackId: validated.attachedTrackId,
        attachedPlaylistId: validated.attachedPlaylistId,
      });

      res.status(201).json({
        success: true,
        data: { postId, message: "Post shared to community feed." },
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", details: err.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to publish post." } });
    }
  }

  async submitReport(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } });
      return;
    }

    try {
      const validated = reportSchema.parse(req.body);
      await socialRepository.createReport({
        reporterId: userId,
        targetType: validated.targetType,
        targetId: validated.targetId,
        reason: validated.reason,
        details: validated.details,
      });

      res.status(200).json({
        success: true,
        data: { message: "Report submitted for moderation review. Thank you for protecting the SONORA community." },
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", details: err.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to submit report." } });
    }
  }
}

export const socialController = new SocialController();


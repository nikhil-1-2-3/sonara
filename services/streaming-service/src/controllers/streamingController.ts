import { Request, Response } from "express";
import { z } from "zod";
import { streamingResolver } from "../services/streamingResolver.js";

const resolveSchema = z.object({
  trackId: z.string().min(1),
  quality: z.string().optional(),
});

export class StreamingController {
  async resolve(req: Request, res: Response): Promise<void> {
    try {
      const validated = resolveSchema.parse(req.body);
      const resolution = await streamingResolver.verifyAndResolve(validated.trackId);

      res.status(200).json({
        success: true,
        data: resolution,
      });
    } catch (err: unknown) {
      const error = err as Error;
      if (error.message === "TRACK_NOT_FOUND") {
        res.status(404).json({ success: false, error: { code: "TRACK_NOT_FOUND", message: "Track not found." } });
        return;
      }
      if (error.message === "UNLICENSED_TRACK" || error.message === "STREAMING_RIGHTS_RESTRICTED") {
        res.status(403).json({
          success: false,
          error: { code: "RIGHTS_RESTRICTED", message: "This track cannot be streamed in accordance with licensing rights." },
        });
        return;
      }
      res.status(500).json({
        success: false,
        error: { code: "STREAM_RESOLUTION_ERROR", message: "Failed to resolve authorized audio stream." },
      });
    }
  }

  async streamAudio(req: Request, res: Response): Promise<void> {
    const { trackId } = req.params;
    try {
      const resolution = await streamingResolver.verifyAndResolve(trackId);
      if (!resolution.streamUrl) {
        res.status(404).json({ success: false, error: { code: "NO_STREAM_URL", message: "Audio stream not found." } });
        return;
      }

      // Set CORS and streaming headers
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
      res.setHeader("Cache-Control", "public, max-age=3600");

      // Redirect to high-speed CDN audio source
      res.redirect(302, resolution.streamUrl);
    } catch (err: unknown) {
      const error = err as Error;
      res.status(404).json({
        success: false,
        error: { code: "STREAM_FAILED", message: error.message || "Unable to play track." },
      });
    }
  }

  async availability(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const result = await streamingResolver.checkAvailability(id);

    res.status(200).json({
      success: true,
      data: result,
    });
  }
}

export const streamingController = new StreamingController();

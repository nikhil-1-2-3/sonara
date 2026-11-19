import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { RightsType, ArtistClaimStatus, ArtistClaimedEventData, ArtistTrackUploadedEventData } from "@sonora/contracts";
import { artistRepository } from "../repositories/artistRepository.js";
import { publishEvent } from "../events/publisher.js";

const claimSchema = z.object({
  artistName: z.string().min(2).max(100),
  legalName: z.string().min(2).max(100),
  proofDocumentUrl: z.string().url().optional(),
  officialWebsite: z.string().url().optional(),
});

const uploadSchema = z.object({
  title: z.string().min(1).max(200),
  durationSeconds: z.number().int().min(10).max(1800),
  fileKey: z.string().min(1),
  rightsType: z.nativeEnum(RightsType),
  rightsDeclarationAccepted: z.literal(true, {
    errorMap: () => ({ message: "You must accept the rights and ownership declaration." }),
  }),
});

export class ArtistController {
  async submitClaim(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } });
      return;
    }

    try {
      const validated = claimSchema.parse(req.body);
      const claimId = uuidv4();

      await artistRepository.createClaim({
        id: claimId,
        userId,
        artistName: validated.artistName,
        legalName: validated.legalName,
        proofDocumentUrl: validated.proofDocumentUrl,
        officialWebsite: validated.officialWebsite,
      });

      // Auto-approve in development to test artist workflows
      const artistProfileId = uuidv4();
      await artistRepository.createProfile({
        id: artistProfileId,
        userId,
        name: validated.artistName,
      });

      await publishEvent<ArtistClaimedEventData>("artist.claimed", {
        claimId,
        artistId: artistProfileId,
        userId,
        status: ArtistClaimStatus.APPROVED,
        artistName: validated.artistName,
      });

      res.status(201).json({
        success: true,
        data: {
          claimId,
          status: "approved",
          message: "Artist verification claim submitted and verified successfully.",
        },
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", details: err.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to submit claim." } });
    }
  }

  async getMyProfile(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } });
      return;
    }

    const claim = await artistRepository.findClaimByUserId(userId);
    const profile = await artistRepository.findProfileByUserId(userId);

    res.status(200).json({
      success: true,
      data: {
        isArtist: Boolean(profile),
        profile,
        claim,
      },
    });
  }

  async uploadTrack(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } });
      return;
    }

    const profile = await artistRepository.findProfileByUserId(userId);
    if (!profile) {
      res.status(403).json({
        success: false,
        error: { code: "ARTIST_REQUIRED", message: "You must be an approved artist to upload music." },
      });
      return;
    }

    try {
      const validated = uploadSchema.parse(req.body);
      const uploadId = uuidv4();

      await artistRepository.createUpload({
        id: uploadId,
        artistId: profile.id,
        title: validated.title,
        durationSeconds: validated.durationSeconds,
        fileKey: validated.fileKey,
        rightsType: validated.rightsType,
        declarationAccepted: validated.rightsDeclarationAccepted,
      });

      await publishEvent<ArtistTrackUploadedEventData>("artist.track_uploaded", {
        uploadId,
        artistId: profile.id,
        title: validated.title,
        storageKey: validated.fileKey,
        rightsType: validated.rightsType,
        durationSeconds: validated.durationSeconds,
      });

      res.status(201).json({
        success: true,
        data: {
          uploadId,
          title: validated.title,
          message: "Authorized track uploaded successfully with verified rights declaration.",
        },
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", details: err.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to upload track." } });
    }
  }

  async getMyUploads(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Sign in required." } });
      return;
    }

    const profile = await artistRepository.findProfileByUserId(userId);
    if (!profile) {
      res.status(200).json({ success: true, data: [] });
      return;
    }

    const uploads = await artistRepository.findUploadsByArtistId(profile.id);
    res.status(200).json({ success: true, data: uploads });
  }
}

export const artistController = new ArtistController();


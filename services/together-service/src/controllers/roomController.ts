import { Request, Response } from "express";
import crypto from "crypto";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { RoomPrivacy } from "@sonora/contracts";
import { roomRepository } from "../repositories/roomRepository.js";

const createRoomSchema = z.object({
  title: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  privacy: z.nativeEnum(RoomPrivacy).default(RoomPrivacy.PUBLIC),
  maxCapacity: z.number().int().min(2).max(500).optional(),
});

export class RoomController {
  async getPublicRooms(_req: Request, res: Response): Promise<void> {
    const rooms = await roomRepository.findPublicRooms();
    res.status(200).json({
      success: true,
      data: rooms,
    });
  }

  async getRoomById(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    let room = await roomRepository.findById(id);

    if (!room) {
      // Try resolving by 8-char room code
      room = await roomRepository.findByCode(id);
    }

    if (!room) {
      res.status(404).json({
        success: false,
        error: { code: "ROOM_NOT_FOUND", message: "Listening room does not exist." },
      });
      return;
    }

    const messages = await roomRepository.getRecentMessages(room.id, 50);

    res.status(200).json({
      success: true,
      data: {
        ...room,
        recentMessages: messages,
      },
    });
  }

  async createRoom(req: Request, res: Response): Promise<void> {
    const userId = req.headers["x-user-id"] as string;
    const username = (req.headers["x-user-username"] as string) || "Host";
    const displayName = (req.headers["x-user-displayname"] as string) || username;

    if (!userId) {
      res.status(401).json({
        success: false,
        error: { code: "UNAUTHORIZED", message: "Sign in required to host a listening room." },
      });
      return;
    }

    try {
      const validated = createRoomSchema.parse(req.body);
      const roomId = uuidv4();
      const roomCode = crypto.randomBytes(4).toString("hex").toUpperCase(); // e.g. 'A4F29D1B'

      await roomRepository.createRoom({
        id: roomId,
        roomCode,
        title: validated.title,
        description: validated.description,
        privacy: validated.privacy,
        leaderId: userId,
        leaderName: displayName,
        maxCapacity: validated.maxCapacity,
      });

      const created = await roomRepository.findById(roomId);

      res.status(201).json({
        success: true,
        data: created,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", details: err.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "Failed to create room." } });
    }
  }

  async joinByCode(req: Request, res: Response): Promise<void> {
    const { code } = req.body;
    if (!code) {
      res.status(400).json({ success: false, error: { code: "MISSING_CODE", message: "Room code required." } });
      return;
    }

    const room = await roomRepository.findByCode(code.trim());
    if (!room) {
      res.status(404).json({
        success: false,
        error: { code: "INVALID_CODE", message: "No active room found with this invitation code." },
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: room,
    });
  }
}

export const roomController = new RoomController();


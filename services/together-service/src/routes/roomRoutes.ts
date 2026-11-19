import { Router } from "express";
import { roomController } from "../controllers/roomController.js";

const router = Router();

router.get("/rooms", (req, res) => roomController.getPublicRooms(req, res));
router.post("/rooms", (req, res) => roomController.createRoom(req, res));
router.get("/rooms/:id", (req, res) => roomController.getRoomById(req, res));
router.post("/rooms/join-code", (req, res) => roomController.joinByCode(req, res));

export default router;


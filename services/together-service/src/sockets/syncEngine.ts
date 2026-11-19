import { Server as SocketIOServer, Socket } from "socket.io";
import { v4 as uuidv4 } from "uuid";
import { PlaybackSyncState, RoomRole } from "@sonora/contracts";
import { roomRepository } from "../repositories/roomRepository.js";
import { setRoomState, getRoomState, saveParticipantPresence, removeParticipantPresence } from "../redis/index.js";

interface SocketUserData {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  roomId?: string;
}

// In-memory active room participants
const roomParticipantsMap = new Map<string, Map<string, SocketUserData>>();

export function registerSocketSyncEngine(io: SocketIOServer): void {
  io.on("connection", (socket: Socket) => {
    const handshakeData = socket.handshake.auth as SocketUserData;
    const userId = handshakeData.userId || `anon_${uuidv4().slice(0, 8)}`;
    const username = handshakeData.username || "Guest Listener";
    const displayName = handshakeData.displayName || username;
    const avatarUrl = handshakeData.avatarUrl;

    socket.data = { userId, username, displayName, avatarUrl } as SocketUserData;

    // Join Listening Room
    socket.on("room:join", async ({ roomId }: { roomId: string }) => {
      try {
        const room = await roomRepository.findById(roomId);
        if (!room) {
          socket.emit("room:error", { code: "ROOM_NOT_FOUND", message: "Listening room not found." });
          return;
        }

        socket.join(roomId);
        socket.data.roomId = roomId;

        if (!roomParticipantsMap.has(roomId)) {
          roomParticipantsMap.set(roomId, new Map());
        }
        roomParticipantsMap.get(roomId)!.set(userId, {
          userId,
          username,
          displayName,
          avatarUrl,
        });

        const isLeader = room.leaderId === userId;
        const role = isLeader ? RoomRole.LEADER : RoomRole.PARTICIPANT;

        await roomRepository.addMember(roomId, userId, role);
        await saveParticipantPresence(roomId, {
          userId,
          username,
          displayName,
          avatarUrl,
          role,
          isMuted: false,
          joinedAt: new Date().toISOString(),
        });

        // Send current authoritative playback state to newcomer
        let currentState = await getRoomState(roomId);
        if (!currentState) {
          // Initialize default state
          currentState = {
            trackId: room.currentTrackId || "trk-001",
            trackTitle: "Aura of Gold",
            artistName: "Kintsugi Sound Lab",
            coverUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
            audioUrl: "https://cdn.freesound.org/previews/612/612610_5674468-lq.mp3",
            positionSeconds: 0,
            isPlaying: false,
            serverTimestamp: Date.now(),
            driftToleranceMs: 150,
          };
          await setRoomState(roomId, currentState);
        }

        // Send join ack
        socket.emit("room:joined", {
          room,
          role,
          isLeader,
          playbackState: currentState,
        });

        // Broadcast participant list
        const activeMembers = Array.from(roomParticipantsMap.get(roomId)!.values());
        io.to(roomId).emit("room:participants_updated", { participants: activeMembers });
      } catch (err) {
        console.error("[Socket Join Error]", err);
      }
    });

    // Leader Playback Actions (Play, Pause, Seek, Track Change)
    socket.on("player:action", async (payload: {
      roomId: string;
      action: "play" | "pause" | "seek" | "change_track";
      positionSeconds: number;
      trackId?: string;
      trackTitle?: string;
      artistName?: string;
      coverUrl?: string;
      audioUrl?: string;
    }) => {
      const { roomId, action, positionSeconds } = payload;
      const room = await roomRepository.findById(roomId);

      if (!room) return;

      // STRICT SERVER-AUTHORITATIVE CHECK: Only room leader may control playback!
      if (room.leaderId !== userId) {
        socket.emit("player:error", {
          code: "UNAUTHORIZED_LEADER_ACTION",
          message: "Only the Room Leader can control playback.",
        });
        return;
      }

      const isPlaying = action === "play" || (action !== "pause" && payload.action !== "pause");
      const currentState = await getRoomState(roomId);

      const newState: PlaybackSyncState = {
        trackId: payload.trackId || currentState?.trackId || "trk-001",
        trackTitle: payload.trackTitle || currentState?.trackTitle || "Track",
        artistName: payload.artistName || currentState?.artistName || "Artist",
        coverUrl: payload.coverUrl || currentState?.coverUrl,
        audioUrl: payload.audioUrl || currentState?.audioUrl,
        positionSeconds,
        isPlaying,
        serverTimestamp: Date.now(),
        driftToleranceMs: 150,
      };

      await setRoomState(roomId, newState);

      if (payload.trackId && payload.trackId !== room.currentTrackId) {
        await roomRepository.updateCurrentTrack(roomId, payload.trackId);
      }

      // Broadcast authoritative state to all room members
      io.to(roomId).emit("player:sync_state", newState);
    });

    // Chat Message
    socket.on("chat:send", async ({ roomId, content }: { roomId: string; content: string }) => {
      if (!content || content.trim().length === 0) return;

      const messageId = uuidv4();
      const message = {
        id: messageId,
        roomId,
        userId,
        username,
        displayName,
        avatarUrl,
        content: content.trim(),
        timestamp: new Date().toISOString(),
      };

      await roomRepository.addMessage(message);
      io.to(roomId).emit("chat:new_message", message);
    });

    // Live Reactions (Notes, Gold Sparks, Hearts)
    socket.on("reaction:send", ({ roomId, type }: { roomId: string; type: string }) => {
      io.to(roomId).emit("reaction:burst", {
        userId,
        username,
        type,
        timestamp: Date.now(),
      });
    });

    // Leave / Disconnect
    const handleLeave = async () => {
      const roomId = socket.data.roomId;
      if (!roomId) return;

      if (roomParticipantsMap.has(roomId)) {
        roomParticipantsMap.get(roomId)!.delete(userId);
        if (roomParticipantsMap.get(roomId)!.size === 0) {
          roomParticipantsMap.delete(roomId);
        }
      }

      await removeParticipantPresence(roomId, userId);
      await roomRepository.removeMember(roomId, userId);

      const remaining = roomParticipantsMap.get(roomId)
        ? Array.from(roomParticipantsMap.get(roomId)!.values())
        : [];
      io.to(roomId).emit("room:participants_updated", { participants: remaining });
    };

    socket.on("room:leave", handleLeave);
    socket.on("disconnect", handleLeave);
  });
}


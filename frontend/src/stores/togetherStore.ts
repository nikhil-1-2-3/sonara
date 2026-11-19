import { create } from "zustand";
import { io, Socket } from "socket.io-client";
import { PlaybackSyncState, RoomParticipant, RoomChatMessage, ListeningRoomSummary } from "@sonora/contracts";
import { usePlayerStore } from "./playerStore.js";

interface TogetherState {
  socket: Socket | null;
  activeRoom: ListeningRoomSummary | null;
  isLeader: boolean;
  participants: RoomParticipant[];
  messages: RoomChatMessage[];
  recentReactions: Array<{ id: string; type: string; username: string; timestamp: number }>;
  isConnected: boolean;
  driftMs: number;

  // Actions
  joinRoom: (roomId: string, user: { userId: string; username: string; displayName: string; avatarUrl?: string }) => void;
  leaveRoom: () => void;
  sendLeaderPlaybackAction: (action: "play" | "pause" | "seek" | "change_track", positionSeconds: number, trackData?: any) => void;
  sendMessage: (content: string) => void;
  sendReaction: (type: string) => void;
}

export const useTogetherStore = create<TogetherState>((set, get) => ({
  socket: null,
  activeRoom: null,
  isLeader: false,
  participants: [],
  messages: [],
  recentReactions: [],
  isConnected: false,
  driftMs: 0,

  joinRoom: (roomId: string, user) => {
    // Disconnect existing if any
    get().leaveRoom();

    const socket = io({
      path: "/socket.io",
      auth: user,
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      set({ isConnected: true });
      socket.emit("room:join", { roomId });
    });

    socket.on("room:joined", (payload: { room: ListeningRoomSummary; isLeader: boolean; playbackState: PlaybackSyncState }) => {
      set({
        activeRoom: payload.room,
        isLeader: payload.isLeader,
      });

      // Synchronize player with room authoritative state
      const player = usePlayerStore.getState();
      const state = payload.playbackState;

      if (state.trackId) {
        player.playTrack({
          id: state.trackId,
          title: state.trackTitle,
          artistId: "artist",
          artistName: state.artistName,
          durationSeconds: 240,
          coverUrl: state.coverUrl,
          audioUrl: state.audioUrl,
          audioQuality: "320kbps" as any,
          licenseType: "creative_commons" as any,
        });

        // Compute elapsed since server timestamp
        const now = Date.now();
        const elapsedSinceAnchor = (now - state.serverTimestamp) / 1000;
        const targetPosition = state.positionSeconds + (state.isPlaying ? elapsedSinceAnchor : 0);

        player.seek(targetPosition);
        if (!state.isPlaying) {
          player.pause();
        }
      }
    });

    socket.on("player:sync_state", (state: PlaybackSyncState) => {
      const player = usePlayerStore.getState();
      const isLeader = get().isLeader;

      // Leaders are the source of truth; listeners sync to it
      if (!isLeader) {
        const now = Date.now();
        const elapsedSinceAnchor = (now - state.serverTimestamp) / 1000;
        const targetPosition = Math.max(0, state.positionSeconds + (state.isPlaying ? elapsedSinceAnchor : 0));

        const currentPos = player.currentTime;
        const diffSeconds = Math.abs(currentPos - targetPosition);
        const driftMs = Math.round(diffSeconds * 1000);
        set({ driftMs });

        // If drift exceeds tolerance, correct playback
        if (diffSeconds > 0.3) {
          player.seek(targetPosition);
        }

        if (state.isPlaying && !player.isPlaying) {
          player.resume();
        } else if (!state.isPlaying && player.isPlaying) {
          player.pause();
        }
      }
    });

    socket.on("room:participants_updated", ({ participants }: { participants: RoomParticipant[] }) => {
      set({ participants });
    });

    socket.on("chat:new_message", (message: RoomChatMessage) => {
      set(state => ({ messages: [...state.messages, message] }));
    });

    socket.on("reaction:burst", (reaction: { userId: string; username: string; type: string; timestamp: number }) => {
      const reactionItem = { ...reaction, id: `${Date.now()}_${Math.random()}` };
      set(state => ({
        recentReactions: [...state.recentReactions.slice(-8), reactionItem],
      }));
    });

    socket.on("player:error", (err: { message: string }) => {
      console.warn("[Together Sync Warning]", err.message);
    });

    set({ socket });
  },

  leaveRoom: () => {
    const socket = get().socket;
    if (socket) {
      socket.emit("room:leave");
      socket.disconnect();
    }
    set({
      socket: null,
      activeRoom: null,
      isLeader: false,
      participants: [],
      messages: [],
      recentReactions: [],
      isConnected: false,
      driftMs: 0,
    });
  },

  sendLeaderPlaybackAction: (action, positionSeconds, trackData) => {
    const { socket, activeRoom, isLeader } = get();
    if (!socket || !activeRoom || !isLeader) return;

    socket.emit("player:action", {
      roomId: activeRoom.id,
      action,
      positionSeconds,
      ...trackData,
    });
  },

  sendMessage: (content: string) => {
    const { socket, activeRoom } = get();
    if (!socket || !activeRoom || !content.trim()) return;

    socket.emit("chat:send", {
      roomId: activeRoom.id,
      content: content.trim(),
    });
  },

  sendReaction: (type: string) => {
    const { socket, activeRoom } = get();
    if (!socket || !activeRoom) return;

    socket.emit("reaction:send", {
      roomId: activeRoom.id,
      type,
    });
  },
}));


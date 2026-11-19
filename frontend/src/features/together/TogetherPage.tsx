import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Radio, 
  Users, 
  Lock, 
  Unlock, 
  Plus, 
  Send, 
  Sparkles, 
  Crown, 
  Play, 
  Pause, 
  Volume2, 
  Key,
  Flame,
  Heart,
  Music
} from "lucide-react";
import { api } from "../../services/api.js";
import { useTogetherStore } from "../../stores/togetherStore.js";
import { usePlayerStore } from "../../stores/playerStore.js";
import { useAuthStore } from "../../stores/authStore.js";
import { GoldButton } from "../../components/common/GoldButton.js";

export const TogetherPage: React.FC = () => {
  const { roomId } = useParams<{ roomId?: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, openAuthModal } = useAuthStore();
  const {
    activeRoom,
    isLeader,
    participants,
    messages,
    recentReactions,
    isConnected,
    driftMs,
    joinRoom,
    leaveRoom,
    sendLeaderPlaybackAction,
    sendMessage,
    sendReaction,
  } = useTogetherStore();

  const player = usePlayerStore();

  const [inputCode, setInputCode] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPrivacy, setNewPrivacy] = useState<"public" | "private">("public");

  const { data: publicRooms } = useQuery({
    queryKey: ["publicRooms"],
    queryFn: () => api.getPublicRooms(),
    enabled: !roomId,
  });

  const { data: roomDetails } = useQuery({
    queryKey: ["roomDetails", roomId],
    queryFn: () => (roomId ? api.getRoomById(roomId) : null),
    enabled: Boolean(roomId),
  });

  // When navigating into a room, join the Socket.IO room
  useEffect(() => {
    if (roomId) {
      const socketUser = {
        userId: user?.id || `anon_${Math.random().toString(36).substring(7)}`,
        username: user?.username || "Guest Listener",
        displayName: user?.displayName || "Guest Listener",
      };
      joinRoom(roomId, socketUser);
    }
    return () => {
      if (roomId) leaveRoom();
    };
  }, [roomId, user?.id]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (chatInput.trim()) {
      sendMessage(chatInput.trim());
      setChatInput("");
    }
  };

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    try {
      const room = await api.getRoomById(inputCode.trim().toUpperCase());
      navigate(`/together/${room.id}`);
    } catch {
      alert("Invalid or inactive room code.");
    }
  };

  const handleCreateRoom = async () => {
    if (!newTitle.trim()) return;
    try {
      const room = await api.createRoom(newTitle.trim(), undefined, newPrivacy);
      setIsCreateOpen(false);
      navigate(`/together/${room.id}`);
    } catch (err: any) {
      alert(err.message || "Failed to create room.");
    }
  };

  // If in Room View
  if (roomId) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24 space-y-6">
        {/* Room Header Banner */}
        <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-bronze/80 via-charcoal to-obsidian border border-gold-antique/30 shadow-surface flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono tracking-widest bg-obsidian text-gold-champagne border border-gold-antique/30 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-gold-antique animate-pulse" />
                ROOM #{activeRoom?.roomCode || roomId}
              </span>

              {/* Drift Badge */}
              <span className="px-3 py-1 rounded-full text-[11px] font-mono tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                {isLeader ? "HOST / AUTHORITATIVE" : `DRIFT ~ ${driftMs}ms (SYNCED)`}
              </span>
            </div>

            <h1 className="font-editorial text-3xl md:text-4xl font-extrabold text-gold-warm">
              {activeRoom?.title || roomDetails?.title || "Listening Room"}
            </h1>
            <p className="text-xs text-sonora-muted mt-1">
              Host: <span className="text-gold-champagne font-medium">{activeRoom?.leaderName || "Elena"}</span> • {participants.length} listeners in room
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                navigator.clipboard.writeText(activeRoom?.roomCode || "");
                alert(`Invite code copied: ${activeRoom?.roomCode}`);
              }}
              className="px-4 py-2 rounded-full bg-charcoal hover:bg-white/5 border border-gold-antique/30 text-xs text-gold-warm font-mono tracking-wider transition-all"
            >
              Copy Code: #{activeRoom?.roomCode}
            </button>
            <GoldButton variant="outline" size="sm" onClick={() => navigate("/together")}>
              Leave Room
            </GoldButton>
          </div>
        </div>

        {/* Room Main Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Synchronized Player Stage */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-8 rounded-3xl bg-charcoal/80 border border-gold-fracture/60 shadow-xl flex flex-col items-center text-center">
              <div className="relative w-48 h-48 md:w-64 md:h-64 rounded-3xl overflow-hidden border border-gold-antique/30 mb-6 shadow-2xl shadow-gold/10">
                <img
                  src={player.currentTrack?.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"}
                  alt="Track Cover"
                  className="w-full h-full object-cover"
                />
                {player.isPlaying && (
                  <div className="absolute inset-0 bg-gold-antique/5 animate-pulse" />
                )}
              </div>

              <span className="text-[10px] font-mono tracking-widest text-gold-antique uppercase mb-1">
                {isLeader ? "YOU ARE BROADCASTING TO ROOM" : "SYNCHRONIZED WITH LEADER"}
              </span>
              <h2 className="font-editorial text-2xl md:text-3xl font-bold text-gold-warm">
                {player.currentTrack?.title || "Waiting for audio..."}
              </h2>
              <p className="text-sm text-sonora-muted mb-6">
                {player.currentTrack?.artistName || "SONORA Together"}
              </p>

              {/* Leader Authoritative Controls */}
              {isLeader ? (
                <div className="p-4 rounded-2xl bg-bronze/40 border border-gold-antique/30 w-full max-w-md mb-4">
                  <div className="flex items-center justify-center gap-2 mb-3 text-xs text-gold-champagne font-medium">
                    <Crown className="w-4 h-4 text-gold-antique" /> Leader Playback Controls
                  </div>
                  <div className="flex items-center justify-center gap-6">
                    <GoldButton
                      size="sm"
                      onClick={() => {
                        const newAction = player.isPlaying ? "pause" : "play";
                        sendLeaderPlaybackAction(newAction, player.currentTime, {
                          trackId: player.currentTrack?.id,
                          trackTitle: player.currentTrack?.title,
                          artistName: player.currentTrack?.artistName,
                          coverUrl: player.currentTrack?.coverUrl,
                          audioUrl: player.currentTrack?.audioUrl,
                        });
                        player.togglePlay();
                      }}
                      className="gap-2"
                    >
                      {player.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {player.isPlaying ? "Pause Stream" : "Broadcast Play"}
                    </GoldButton>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-obsidian/70 border border-gold-antique/10 text-xs text-sonora-muted max-w-sm mb-4">
                  🔒 Playback is synchronized and controlled authoritatively by the Room Leader.
                </div>
              )}

              {/* Floating Reaction Bar */}
              <div className="flex items-center gap-3">
                <span className="text-xs text-sonora-muted">React:</span>
                {[
                  { label: "✨", type: "sparkles" },
                  { label: "🔥", type: "fire" },
                  { label: "❤️", type: "heart" },
                  { label: "🎵", type: "note" },
                ].map((r) => (
                  <button
                    key={r.type}
                    onClick={() => sendReaction(r.type)}
                    className="w-9 h-9 rounded-full bg-white/5 hover:bg-bronze hover:scale-110 active:scale-95 border border-gold-antique/20 flex items-center justify-center text-sm transition-all"
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              {/* Live floating bursts */}
              <div className="h-8 flex items-center gap-2 mt-2">
                {recentReactions.slice(-4).map((r) => (
                  <span key={r.id} className="text-xs px-2 py-0.5 rounded-full bg-bronze/60 text-gold-champagne animate-bounce font-mono">
                    {r.username} reacted
                  </span>
                ))}
              </div>
            </div>

            {/* Listeners Roster */}
            <div className="p-6 rounded-3xl bg-charcoal/60 border border-gold-fracture/60">
              <h3 className="font-editorial text-lg font-bold text-gold-warm mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-gold-antique" /> Listeners in Room ({participants.length})
              </h3>
              <div className="flex flex-wrap gap-3">
                {participants.map((p) => (
                  <div key={p.userId} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-obsidian border border-gold-antique/20 text-xs">
                    <span className="font-medium text-gold-warm">{p.displayName}</span>
                    {p.role === "leader" && <Crown className="w-3 h-3 text-gold-antique" />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Col: Room Chat */}
          <div className="flex flex-col h-[600px] rounded-3xl bg-charcoal/90 border border-gold-fracture/60 shadow-xl overflow-hidden">
            <div className="p-4 border-b border-gold-fracture/60 bg-bronze/30">
              <h3 className="font-editorial font-bold text-sm text-gold-champagne">Room Chat & Reflections</h3>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {messages.length > 0 ? (
                messages.map((m) => (
                  <div key={m.id} className="text-xs">
                    <span className="font-semibold text-gold-champagne mr-1.5">{m.displayName}:</span>
                    <span className="text-gold-warm/90">{m.content}</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-sonora-muted text-xs">
                  Chat is quiet. Say hello to fellow listeners!
                </div>
              )}
            </div>

            <form onSubmit={handleSendMessage} className="p-3 border-t border-gold-fracture/60 bg-obsidian flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Share your thoughts..."
                className="flex-1 bg-charcoal border border-gold-fracture rounded-xl px-3.5 py-2 text-xs text-gold-warm focus:outline-none focus:border-gold-antique"
              />
              <button type="submit" className="p-2 rounded-xl bg-gold-antique text-obsidian hover:bg-gold-champagne transition-all">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Otherwise Lobby View
  return (
    <div className="space-y-10 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bronze/60 border border-gold-antique/20 text-xs font-mono text-gold-champagne tracking-widest uppercase mb-3">
            <Radio className="w-3.5 h-3.5 text-gold-antique animate-pulse" />
            Synchronized Experience
          </div>
          <h1 className="font-editorial text-3xl sm:text-5xl font-extrabold text-gold-champagne">
            SONORA Together
          </h1>
          <p className="text-sm text-sonora-muted mt-1 max-w-xl">
            Listen in real-time with friends and music lovers. Drift-corrected server-authoritative playback.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <GoldButton onClick={() => (user ? setIsCreateOpen(true) : openAuthModal("login"))} className="gap-2">
            <Plus className="w-4 h-4" />
            Host a Room
          </GoldButton>
        </div>
      </div>

      {/* Join with Private Invitation Code Bar */}
      <div className="p-6 rounded-3xl bg-charcoal/70 border border-gold-antique/20 max-w-xl">
        <h3 className="font-editorial text-sm font-bold text-gold-champagne mb-2 flex items-center gap-2">
          <Key className="w-4 h-4 text-gold-antique" /> Join Private Room with Code
        </h3>
        <form onSubmit={handleJoinByCode} className="flex gap-2">
          <input
            type="text"
            value={inputCode}
            onChange={(e) => setInputCode(e.target.value)}
            placeholder="Enter 8-digit Room Code (e.g. OBSIDIAN)"
            className="flex-1 bg-obsidian border border-gold-fracture rounded-xl px-4 py-2.5 text-xs font-mono tracking-widest text-gold-warm uppercase focus:outline-none focus:border-gold-antique"
          />
          <GoldButton type="submit" size="sm">
            Join
          </GoldButton>
        </form>
      </div>

      {/* Public Rooms Grid */}
      <section>
        <h2 className="font-editorial text-xl font-bold text-gold-warm mb-4">Active Public Rooms</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {publicRooms?.map((room) => (
            <div
              key={room.id}
              onClick={() => navigate(`/together/${room.id}`)}
              className="p-6 rounded-3xl bg-charcoal/70 hover:bg-bronze/40 border border-gold-fracture/60 hover:border-gold-champagne cursor-pointer group transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono tracking-widest text-gold-champagne uppercase px-3 py-1 rounded-full bg-bronze border border-gold-antique/30">
                  #{room.roomCode}
                </span>
                <span className="text-xs text-sonora-muted flex items-center gap-1.5 font-mono">
                  <Users className="w-3.5 h-3.5 text-gold-antique" /> {room.participantCount} / {room.maxCapacity}
                </span>
              </div>

              <h3 className="font-editorial text-lg font-bold text-gold-warm group-hover:text-gold-champagne transition-colors mb-1">
                {room.title}
              </h3>
              <p className="text-xs text-sonora-muted line-clamp-2 mb-6 leading-relaxed">
                {room.description || "Curated ambient and neo-classical session."}
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-white/5 text-xs">
                <span className="text-gold-antique font-medium">Host: {room.leaderName}</span>
                <span className="text-gold-champagne font-semibold group-hover:translate-x-1 transition-transform">
                  Enter Room →
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Host Room Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-deep/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-charcoal border border-gold-antique/30 rounded-3xl p-6 shadow-2xl">
            <h3 className="font-editorial text-xl font-bold text-gold-champagne mb-4">Host a Listening Room</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gold-warm mb-1">Room Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Nocturnal Tape Chamber"
                  className="w-full bg-obsidian border border-gold-fracture rounded-xl px-4 py-2.5 text-sm text-gold-warm focus:outline-none focus:border-gold-antique"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gold-warm mb-1">Privacy Mode</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setNewPrivacy("public")}
                    className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
                      newPrivacy === "public" ? "bg-bronze border-gold-antique text-gold-champagne" : "border-white/5 text-sonora-muted"
                    }`}
                  >
                    <Unlock className="w-4 h-4" /> Public (Open)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewPrivacy("private")}
                    className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
                      newPrivacy === "private" ? "bg-bronze border-gold-antique text-gold-champagne" : "border-white/5 text-sonora-muted"
                    }`}
                  >
                    <Lock className="w-4 h-4" /> Private (Code)
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <GoldButton variant="ghost" size="sm" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </GoldButton>
                <GoldButton size="sm" disabled={!newTitle.trim()} onClick={handleCreateRoom}>
                  Launch Session
                </GoldButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


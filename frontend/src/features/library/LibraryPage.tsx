import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Heart, History, ListMusic, Play, Clock, Sparkles } from "lucide-react";
import { api } from "../../services/api.js";
import { usePlayerStore } from "../../stores/playerStore.js";
import { useAuthStore } from "../../stores/authStore.js";
import { GoldButton } from "../../components/common/GoldButton.js";

export const LibraryPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user, openAuthModal } = useAuthStore();
  const { playTrack } = usePlayerStore();
  const [activeTab, setActiveTab] = useState<"playlists" | "likes" | "history">("playlists");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");

  const { data: playlists } = useQuery({
    queryKey: ["myPlaylists"],
    queryFn: () => api.getMyPlaylists(),
    enabled: Boolean(user),
  });

  const { data: likedTracks } = useQuery({
    queryKey: ["likedTracks"],
    queryFn: () => api.getLikedTracks(),
    enabled: Boolean(user),
  });

  const { data: historyTracks } = useQuery({
    queryKey: ["historyTracks"],
    queryFn: () => api.getListeningHistory(),
    enabled: Boolean(user),
  });

  const createPlaylistMutation = useMutation({
    mutationFn: (data: { title: string; description?: string }) => api.createPlaylist(data.title, data.description),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myPlaylists"] });
      setIsCreateOpen(false);
      setNewTitle("");
      setNewDesc("");
    },
  });

  if (!user) {
    return (
      <div className="max-w-md mx-auto text-center py-24 px-4">
        <div className="w-16 h-16 rounded-3xl bg-bronze border border-gold-antique/30 mx-auto mb-4 flex items-center justify-center shadow-gold">
          <ListMusic className="w-8 h-8 text-gold-champagne" />
        </div>
        <h2 className="font-editorial text-2xl font-bold text-gold-champagne mb-2">Curate Your Universe</h2>
        <p className="text-xs text-sonora-muted mb-6">
          Sign in to create personal collections, save liked works, and track your listening history.
        </p>
        <GoldButton onClick={() => openAuthModal("login")}>Sign In to SONORA</GoldButton>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-extrabold text-gold-champagne">
            Your Library
          </h1>
          <p className="text-xs text-sonora-muted mt-1">
            Personal archives, curated playlists, and favorite sonic explorations.
          </p>
        </div>

        {activeTab === "playlists" && (
          <GoldButton size="sm" onClick={() => setIsCreateOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            New Playlist
          </GoldButton>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-gold-fracture/60 pb-3">
        <button
          onClick={() => setActiveTab("playlists")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
            activeTab === "playlists" ? "bg-bronze text-gold-champagne border border-gold-antique/30" : "text-sonora-muted hover:text-gold-warm"
          }`}
        >
          <ListMusic className="w-4 h-4" />
          Playlists ({playlists?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab("likes")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
            activeTab === "likes" ? "bg-bronze text-gold-champagne border border-gold-antique/30" : "text-sonora-muted hover:text-gold-warm"
          }`}
        >
          <Heart className="w-4 h-4" />
          Liked Tracks ({likedTracks?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab("history")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all ${
            activeTab === "history" ? "bg-bronze text-gold-champagne border border-gold-antique/30" : "text-sonora-muted hover:text-gold-warm"
          }`}
        >
          <History className="w-4 h-4" />
          Listening History
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "playlists" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {playlists && playlists.length > 0 ? (
            playlists.map((pl) => (
              <div
                key={pl.id}
                className="group p-4 rounded-2xl bg-charcoal/60 hover:bg-bronze/40 border border-gold-fracture/40 hover:border-gold-antique/40 transition-all cursor-pointer"
              >
                <div className="aspect-square rounded-xl overflow-hidden mb-3 border border-gold-antique/20 shadow-md">
                  <img
                    src={pl.coverUrl || "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80"}
                    alt={pl.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <h3 className="font-editorial font-bold text-sm text-gold-warm group-hover:text-gold-champagne truncate">
                  {pl.title}
                </h3>
                <p className="text-xs text-sonora-muted">{pl.trackCount} tracks</p>
              </div>
            ))
          ) : (
            <div className="col-span-full py-12 text-center text-sonora-muted text-xs">
              No playlists created yet. Click "New Playlist" to start your collection.
            </div>
          )}
        </div>
      )}

      {activeTab === "likes" && (
        <div className="space-y-2">
          {likedTracks && likedTracks.length > 0 ? (
            likedTracks.map((track) => (
              <div
                key={track.id}
                onClick={() => playTrack(track, likedTracks)}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-charcoal/60 hover:bg-bronze/40 border border-gold-fracture/40 cursor-pointer group transition-all"
              >
                <div className="flex items-center gap-3.5">
                  <img src={track.coverUrl} alt={track.title} className="w-11 h-11 rounded-lg object-cover" />
                  <div>
                    <h4 className="text-sm font-medium text-gold-warm group-hover:text-gold-champagne">{track.title}</h4>
                    <p className="text-xs text-sonora-muted">{track.artistName}</p>
                  </div>
                </div>
                <Play className="w-4 h-4 text-gold-champagne opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-sonora-muted text-xs">
              No liked tracks yet. Click the heart icon on any playing track to save it here.
            </div>
          )}
        </div>
      )}

      {activeTab === "history" && (
        <div className="space-y-2">
          {historyTracks && historyTracks.length > 0 ? (
            historyTracks.map((track) => (
              <div
                key={track.id}
                onClick={() => playTrack(track, historyTracks)}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-charcoal/60 hover:bg-bronze/40 border border-gold-fracture/40 cursor-pointer group transition-all"
              >
                <div className="flex items-center gap-3.5">
                  <img src={track.coverUrl} alt={track.title} className="w-11 h-11 rounded-lg object-cover" />
                  <div>
                    <h4 className="text-sm font-medium text-gold-warm group-hover:text-gold-champagne">{track.title}</h4>
                    <p className="text-xs text-sonora-muted">{track.artistName}</p>
                  </div>
                </div>
                <Play className="w-4 h-4 text-gold-champagne opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-sonora-muted text-xs">
              No listening history yet. Play some tracks to build your sonic journey.
            </div>
          )}
        </div>
      )}

      {/* Create Playlist Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-obsidian-deep/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-charcoal border border-gold-antique/30 rounded-3xl p-6 shadow-2xl">
            <h3 className="font-editorial text-xl font-bold text-gold-champagne mb-4">Create New Playlist</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gold-warm mb-1">Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Nocturnal Tape Loops"
                  className="w-full bg-obsidian border border-gold-fracture rounded-xl px-4 py-2.5 text-sm text-gold-warm focus:outline-none focus:border-gold-antique"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gold-warm mb-1">Description (Optional)</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Curator commentary or mood notes..."
                  className="w-full bg-obsidian border border-gold-fracture rounded-xl px-4 py-2.5 text-sm text-gold-warm focus:outline-none focus:border-gold-antique h-24"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <GoldButton variant="ghost" size="sm" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </GoldButton>
                <GoldButton
                  size="sm"
                  disabled={!newTitle.trim()}
                  onClick={() => createPlaylistMutation.mutate({ title: newTitle, description: newDesc })}
                >
                  Create Collection
                </GoldButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Moon, 
  Flame, 
  Heart, 
  Radio, 
  Play, 
  Pause, 
  Disc, 
  Sparkles, 
  ChevronRight,
  Music2
} from "lucide-react";
import { usePlayerStore } from "../../../stores/playerStore.js";
import { useUserTasteStore } from "../../../stores/userTasteStore.js";
import { MOOD_VAULT_STATIONS, MoodVaultStation, RankedTrack } from "../../discovery/curatedCatalog.js";

const MOOD_ICONS: Record<string, React.FC<{ className?: string }>> = {
  Moon,
  Flame,
  Heart,
  Radio,
};

export const AnimatedMoodBoxes: React.FC = () => {
  const [activeMoodId, setActiveMoodId] = useState<string>("lofi-midnight");
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayerStore();
  const { isLiked: checkIsLiked, recordLike } = useUserTasteStore();

  const activeStation = MOOD_VAULT_STATIONS.find((s) => s.id === activeMoodId) || MOOD_VAULT_STATIONS[0];

  const handlePlayStation = (station: MoodVaultStation) => {
    if (station.tracks.length > 0) {
      playTrack(station.tracks[0], station.tracks);
    }
  };

  return (
    <section className="space-y-8 select-none">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ccff00]/10 border border-[#ccff00]/30 text-xs font-mono font-bold tracking-widest text-[#ccff00] uppercase mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#ccff00]" />
            <span>INTERACTIVE MOOD STATIONS</span>
          </div>
          <h2 className="font-reporter text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Choose Your Vibe • <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ccff00] via-[#a3e635] to-[#4ade80]">Sonic Mood Vault</span>
          </h2>
          <p className="text-xs sm:text-sm text-sonora-muted max-w-xl font-light mt-1">
            Tap any mood box to immerse in curated studio tracks. No extra clicks or page navigation required.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-[#a3e635]">
          <span className="w-2 h-2 rounded-full bg-[#ccff00] animate-ping" />
          <span>4 Curated Soundscapes Active</span>
        </div>
      </div>

      {/* 4 Animated 3D Mood Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {MOOD_VAULT_STATIONS.map((station) => {
          const isSelected = activeMoodId === station.id;
          const Icon = MOOD_ICONS[station.iconName] || Sparkles;
          const isThisStationPlaying = isPlaying && station.tracks.some((t) => t.id === currentTrack?.id);

          return (
            <motion.div
              key={station.id}
              onClick={() => setActiveMoodId(station.id)}
              whileHover={{ y: -6, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`relative p-6 rounded-3xl cursor-pointer transition-all duration-300 overflow-hidden border ${
                isSelected
                  ? "bg-gradient-to-b from-[#182012] via-charcoal to-obsidian border-[#ccff00] shadow-[0_10px_35px_rgba(204,255,0,0.25)]"
                  : "bg-charcoal/80 hover:bg-bronze/40 border-white/10 hover:border-[#a3e635]/50 shadow-surface"
              }`}
            >
              {/* Neon Ambient Halo */}
              {isSelected && (
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#ccff00]/10 filter blur-2xl rounded-full pointer-events-none" />
              )}

              {/* Station Icon & Badge */}
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                    isSelected
                      ? "bg-[#ccff00] text-obsidian shadow-[0_0_20px_rgba(204,255,0,0.4)]"
                      : "bg-obsidian border border-white/10 text-sonora-muted group-hover:text-[#ccff00]"
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlayStation(station);
                  }}
                  className={`p-3 rounded-full transition-all shadow-md ${
                    isThisStationPlaying
                      ? "bg-[#ccff00] text-obsidian shadow-[0_0_15px_rgba(204,255,0,0.6)]"
                      : "bg-obsidian/90 text-white hover:bg-[#ccff00] hover:text-obsidian border border-white/10"
                  }`}
                  title="Play Mood Station"
                >
                  {isThisStationPlaying ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>
              </div>

              {/* Station Info */}
              <div className="space-y-1.5">
                <h3
                  className={`font-reporter text-lg font-bold tracking-tight transition-colors ${
                    isSelected ? "text-[#ccff00]" : "text-white"
                  }`}
                >
                  {station.name}
                </h3>
                <p className="text-xs text-sonora-muted line-clamp-2 leading-relaxed font-light">
                  {station.tagline}
                </p>
              </div>

              {/* Track Count Pill */}
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono">
                <span className={isSelected ? "text-[#a3e635]" : "text-sonora-muted"}>
                  {station.tracks.length} Master Recordings
                </span>
                <span className={`text-[10px] tracking-wider uppercase ${isSelected ? "text-[#ccff00]" : "text-sonora-muted/70"}`}>
                  {isSelected ? "ACTIVE MOOD" : "TAP TO EXPLORE"}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Expanded Track Showcase for the Selected Mood */}
      <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#141812] via-charcoal to-obsidian border border-[#ccff00]/30 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[#ccff00] animate-pulse" />
            <div>
              <h3 className="font-reporter text-xl sm:text-2xl font-bold text-white">
                Now Viewing: <span className="text-[#ccff00]">{activeStation.name}</span>
              </h3>
              <p className="text-xs text-sonora-muted">
                {activeStation.tagline}
              </p>
            </div>
          </div>

          <button
            onClick={() => handlePlayStation(activeStation)}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#ccff00] to-[#a3e635] text-obsidian font-semibold text-xs sm:text-sm flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(204,255,0,0.3)] self-start sm:self-auto cursor-pointer"
          >
            <Play className="w-4 h-4 fill-obsidian ml-0.5" />
            <span>PLAY FULL MOOD ({activeStation.tracks.length} TRACKS)</span>
          </button>
        </div>

        {/* Dynamic Songs Grid for this Mood */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeStation.tracks.map((track, idx) => {
            const isThisPlaying = currentTrack?.id === track.id && isPlaying;
            const isLiked = checkIsLiked(track.id);

            return (
              <div
                key={track.id}
                onClick={() => {
                  if (currentTrack?.id === track.id) {
                    togglePlay();
                  } else {
                    playTrack(track, activeStation.tracks);
                  }
                }}
                className={`group flex items-center gap-4 p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  isThisPlaying
                    ? "bg-[#ccff00]/10 border-[#ccff00] shadow-[0_0_15px_rgba(204,255,0,0.2)]"
                    : "bg-obsidian/80 hover:bg-white/5 border-white/10 hover:border-[#a3e635]/40"
                }`}
              >
                {/* Ranking Position or Number */}
                <span className="font-mono text-xs font-bold text-[#ccff00]/80 w-5 shrink-0 text-center">
                  #{idx + 1}
                </span>

                {/* Album Cover */}
                <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-white/10">
                  <img
                    src={track.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80"}
                    alt={track.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div
                    className={`absolute inset-0 bg-black/50 flex items-center justify-center transition-opacity ${
                      isThisPlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    {isThisPlaying ? (
                      <Pause className="w-4 h-4 fill-[#ccff00] text-[#ccff00]" />
                    ) : (
                      <Play className="w-4 h-4 fill-[#ccff00] text-[#ccff00] ml-0.5" />
                    )}
                  </div>
                </div>

                {/* Meta */}
                <div className="flex-1 min-w-0">
                  <h4
                    className={`text-sm font-semibold truncate transition-colors ${
                      isThisPlaying ? "text-[#ccff00]" : "text-white group-hover:text-[#a3e635]"
                    }`}
                  >
                    {track.title}
                  </h4>
                  <p className="text-xs text-sonora-muted truncate mt-0.5">
                    {track.artistName}
                  </p>
                </div>

                {/* Heart Button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    recordLike(track, !isLiked);
                  }}
                  className={`p-2 rounded-full transition-colors ${
                    isLiked ? "text-[#ccff00]" : "text-sonora-muted/40 hover:text-white"
                  }`}
                  title="Like"
                >
                  <Heart className={`w-4 h-4 ${isLiked ? "fill-[#ccff00]" : ""}`} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

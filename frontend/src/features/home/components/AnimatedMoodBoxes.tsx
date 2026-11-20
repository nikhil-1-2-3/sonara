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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-mono font-bold tracking-widest text-white uppercase mb-2">
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span>INTERACTIVE MOOD STATIONS</span>
          </div>
          <h2 className="font-sans font-black text-3xl sm:text-4xl text-white tracking-tight uppercase">
            CHOOSE YOUR VIBE • SONIC MOOD VAULT
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-xl font-light mt-1">
            Tap any mood box to immerse in curated studio tracks. Stream seamlessly without page switches.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-neutral-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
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
              whileHover={{ y: -6, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className={`relative p-6 rounded-3xl cursor-pointer transition-all duration-300 overflow-hidden border ${
                isSelected
                  ? "bg-neutral-800/90 border-white text-white shadow-2xl"
                  : "bg-neutral-900/80 hover:bg-neutral-800/60 border-white/10 hover:border-white/30 text-neutral-300 shadow-lg"
              }`}
            >
              {/* Station Icon & Badge */}
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                    isSelected
                      ? "bg-white text-black shadow-lg"
                      : "bg-neutral-800 border border-white/10 text-neutral-300"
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
                      ? "bg-white text-black"
                      : "bg-neutral-800 text-white hover:bg-white hover:text-black border border-white/10"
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
                <h3 className="font-sans font-bold text-lg tracking-tight text-white uppercase">
                  {station.name}
                </h3>
                <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed font-light">
                  {station.tagline}
                </p>
              </div>

              {/* Track Count Pill */}
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
                <span className={isSelected ? "text-white font-medium" : "text-neutral-400"}>
                  {station.tracks.length} Master Recordings
                </span>
                <span className={`text-[10px] tracking-wider uppercase font-bold ${isSelected ? "text-white" : "text-neutral-500"}`}>
                  {isSelected ? "ACTIVE MOOD" : "TAP TO EXPLORE"}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Expanded Track Showcase for the Selected Mood */}
      <div className="relative p-6 sm:p-8 rounded-3xl bg-neutral-900 border border-white/15 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-white" />
            <div>
              <h3 className="font-sans font-bold text-xl sm:text-2xl text-white uppercase">
                Now Viewing: <span className="text-white">{activeStation.name}</span>
              </h3>
              <p className="text-xs text-neutral-400">
                {activeStation.tagline}
              </p>
            </div>
          </div>

          <button
            onClick={() => handlePlayStation(activeStation)}
            className="px-6 py-2.5 rounded-full bg-white hover:bg-neutral-200 text-black font-bold text-xs sm:text-sm flex items-center gap-2 transition-all self-start sm:self-auto cursor-pointer shadow-lg"
          >
            <Play className="w-4 h-4 fill-black ml-0.5" />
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
                    ? "bg-white/15 border-white shadow-xl"
                    : "bg-neutral-800/80 hover:bg-neutral-700/60 border-white/10 hover:border-white/30"
                }`}
              >
                {/* Ranking Position or Number */}
                <span className="font-mono text-xs font-bold text-neutral-400 w-5 shrink-0 text-center">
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
                      <Pause className="w-4 h-4 fill-white text-white" />
                    ) : (
                      <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                    )}
                  </div>
                </div>

                {/* Meta */}
                <div className="flex-1 min-w-0">
                  <h4
                    className={`text-sm font-semibold truncate transition-colors ${
                      isThisPlaying ? "text-white font-bold" : "text-white group-hover:text-neutral-200"
                    }`}
                  >
                    {track.title}
                  </h4>
                  <p className="text-xs text-neutral-400 truncate mt-0.5">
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
                    isLiked ? "text-white" : "text-neutral-500 hover:text-white"
                  }`}
                  title="Like"
                >
                  <Heart className={`w-4 h-4 ${isLiked ? "fill-white" : ""}`} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

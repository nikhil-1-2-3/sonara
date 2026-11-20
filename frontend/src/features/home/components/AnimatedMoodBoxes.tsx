import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, 
  Pause, 
  Sparkles, 
  Flame, 
  Heart, 
  Music2, 
  Moon, 
  Radio, 
  Disc,
  Headphones
} from "lucide-react";
import { TrackSummary } from "@sonora/contracts";
import { usePlayerStore } from "../../../stores/playerStore.js";
import { useUserTasteStore } from "../../../stores/userTasteStore.js";
import { MOOD_VAULT_STATIONS, MoodVaultStation } from "../../discovery/curatedCatalog.js";

const MOOD_ICONS: Record<string, React.ElementType> = {
  Moon,
  Flame,
  Heart,
  Radio,
  Disc,
  Sparkles,
};

export const AnimatedMoodBoxes: React.FC = () => {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayerStore();
  const { isLiked: checkIsLiked, recordLike } = useUserTasteStore();

  const [activeMoodId, setActiveMoodId] = useState<string>(MOOD_VAULT_STATIONS[0].id);

  const activeStation = MOOD_VAULT_STATIONS.find((s) => s.id === activeMoodId) || MOOD_VAULT_STATIONS[0];

  const handlePlayStation = (station: MoodVaultStation) => {
    if (station.tracks.length > 0) {
      playTrack(station.tracks[0], station.tracks);
    }
  };

  return (
    <section className="space-y-12 select-none">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FAFF00]/10 border border-[#FAFF00]/30 text-xs font-mono font-bold tracking-widest text-[#FAFF00] uppercase mb-1">
            <Headphones className="w-3.5 h-3.5 text-[#FAFF00]" />
            <span>INSTANT MOOD SANCTUARY</span>
          </div>
          <h2 className="font-nighty text-4xl sm:text-5xl lg:text-6xl text-white tracking-wide">
            Curated Mood Sanctuaries
          </h2>
          <p className="text-sm sm:text-base text-neutral-400 max-w-2xl font-light leading-relaxed">
            Immerse in uncompressed analog soundscapes. Select any mood sanctuary to stream instantly on this page.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono text-[#FAFF00] bg-neutral-900 px-4 py-2 rounded-full border border-white/10">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FAFF00] animate-ping" />
          <span>4 MASTER SANCTUARIES ACTIVE</span>
        </div>
      </div>

      {/* 4 Spacious Animated 3D Mood Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
        {MOOD_VAULT_STATIONS.map((station) => {
          const isSelected = activeMoodId === station.id;
          const Icon = MOOD_ICONS[station.iconName] || Sparkles;
          const isThisStationPlaying = isPlaying && station.tracks.some((t) => t.id === currentTrack?.id);

          return (
            <motion.div
              key={station.id}
              onClick={() => setActiveMoodId(station.id)}
              whileHover={{ y: -8, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`relative p-8 rounded-[32px] cursor-pointer transition-all duration-300 overflow-hidden border ${
                isSelected
                  ? "bg-neutral-800/95 border-[#FAFF00] text-white shadow-[0_15px_40px_rgba(250,255,0,0.18)]"
                  : "bg-neutral-900/80 hover:bg-neutral-800/70 border-white/10 hover:border-white/30 text-neutral-300 shadow-xl"
              }`}
            >
              {/* Station Icon & Play Button */}
              <div className="flex items-center justify-between mb-6">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
                    isSelected
                      ? "bg-[#FAFF00] text-black shadow-lg"
                      : "bg-neutral-800 border border-white/10 text-[#FAFF00]"
                  }`}
                >
                  <Icon className="w-7 h-7" />
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlayStation(station);
                  }}
                  className={`p-3.5 rounded-full transition-all shadow-md ${
                    isThisStationPlaying
                      ? "bg-[#FAFF00] text-black shadow-[0_0_20px_rgba(250,255,0,0.4)]"
                      : "bg-neutral-800 text-white hover:bg-[#FAFF00] hover:text-black border border-white/10"
                  }`}
                  title="Play Mood Station"
                >
                  {isThisStationPlaying ? (
                    <Pause className="w-5 h-5 fill-current" />
                  ) : (
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  )}
                </button>
              </div>

              {/* Station Name in Nighty Typeface */}
              <div className="space-y-2">
                <h3 className="font-nighty text-2xl sm:text-3xl tracking-wide text-white">
                  {station.name}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 line-clamp-2 leading-relaxed font-light">
                  {station.tagline}
                </p>
              </div>

              {/* Track Count Pill */}
              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                <span className={isSelected ? "text-[#FAFF00] font-bold" : "text-neutral-400"}>
                  {station.tracks.length} Master Recordings
                </span>
                <span className={`text-[10px] tracking-wider uppercase font-bold ${isSelected ? "text-[#FAFF00]" : "text-neutral-500"}`}>
                  {isSelected ? "ACTIVE MOOD" : "EXPLORE"}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Expanded Track Showcase for Selected Mood (Taking Its Space) */}
      <div className="relative p-8 sm:p-12 rounded-[36px] bg-neutral-900/90 border border-white/15 shadow-2xl space-y-8 backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center gap-4">
            <span className="w-3.5 h-3.5 rounded-full bg-[#FAFF00] shadow-[0_0_10px_#FAFF00]" />
            <div>
              <h3 className="font-nighty text-2xl sm:text-4xl text-white tracking-wide">
                Now Viewing: <span className="text-[#FAFF00]">{activeStation.name}</span>
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                {activeStation.tagline}
              </p>
            </div>
          </div>

          <button
            onClick={() => handlePlayStation(activeStation)}
            className="px-8 py-3.5 rounded-full bg-[#FAFF00] hover:bg-[#f4ff33] text-black font-black text-xs sm:text-sm flex items-center gap-2.5 transition-all self-start sm:self-auto cursor-pointer shadow-[0_0_25px_rgba(250,255,0,0.3)] hover:scale-105 active:scale-95 uppercase tracking-wider"
          >
            <Play className="w-4 h-4 fill-black ml-0.5" />
            <span>PLAY FULL MOOD ({activeStation.tracks.length} TRACKS)</span>
          </button>
        </div>

        {/* Dynamic Songs Grid for this Mood */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
                className={`group flex items-center gap-4 p-4 rounded-2xl border transition-all cursor-pointer ${
                  isThisPlaying
                    ? "bg-[#FAFF00]/10 border-[#FAFF00] shadow-xl"
                    : "bg-neutral-800/80 hover:bg-neutral-700/60 border-white/10 hover:border-white/30"
                }`}
              >
                {/* Ranking Position or Number */}
                <span className="font-mono text-xs font-bold text-[#FAFF00] w-6 shrink-0 text-center">
                  #{idx + 1}
                </span>

                {/* Album Cover */}
                <div className="relative w-14 h-14 rounded-2xl overflow-hidden shrink-0 border border-white/15">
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
                      <Pause className="w-5 h-5 fill-[#FAFF00] text-[#FAFF00]" />
                    ) : (
                      <Play className="w-5 h-5 fill-[#FAFF00] text-[#FAFF00] ml-0.5" />
                    )}
                  </div>
                </div>

                {/* Meta */}
                <div className="flex-1 min-w-0">
                  <h4
                    className={`text-sm sm:text-base font-semibold truncate transition-colors ${
                      isThisPlaying ? "text-[#FAFF00] font-bold" : "text-white group-hover:text-neutral-200"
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
                  className={`p-2.5 rounded-full transition-colors ${
                    isLiked ? "text-[#FAFF00]" : "text-neutral-500 hover:text-white"
                  }`}
                  title="Like"
                >
                  <Heart className={`w-4 h-4 ${isLiked ? "fill-[#FAFF00]" : ""}`} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

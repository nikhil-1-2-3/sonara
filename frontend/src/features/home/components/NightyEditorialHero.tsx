import React from "react";
import { motion } from "framer-motion";
import { 
  Play, 
  Pause, 
  Dices, 
  Sparkles, 
  Heart, 
  Music2, 
  Volume2, 
  Radio
} from "lucide-react";
import { TrackSummary } from "@sonora/contracts";
import { usePlayerStore } from "../../../stores/playerStore.js";
import { useAuthStore } from "../../../stores/authStore.js";
import { useUserTasteStore } from "../../../stores/userTasteStore.js";
import { api } from "../../../services/api.js";
import { FAMOUS_MASTER_HITS } from "./MasterStudioHero.js";
import { FluidNeonStreamer } from "./FluidNeonStreamer.js";

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export const NightyEditorialHero: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    togglePlay,
    playTrack,
    seek,
  } = usePlayerStore();

  const { user } = useAuthStore();
  const { isLiked: checkIsLiked, recordLike } = useUserTasteStore();

  const activeTrack = currentTrack || FAMOUS_MASTER_HITS[0];
  const isLiked = checkIsLiked(activeTrack.id);

  // Time-aware warm greeting prefix
  const getGreetingPrefix = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Peaceful Morning";
    if (hour >= 12 && hour < 18) return "Time to Unwind";
    return "Time to Relax";
  };

  const userName = user?.displayName || user?.username || "Curator";
  const wishPrefix = getGreetingPrefix();

  const handlePlayToggle = () => {
    if (!currentTrack) {
      playTrack(activeTrack, FAMOUS_MASTER_HITS);
    } else {
      togglePlay();
    }
  };

  const handleSpinRandom = () => {
    const remaining = FAMOUS_MASTER_HITS.filter((t) => t.id !== activeTrack.id);
    const randomPick = remaining[Math.floor(Math.random() * remaining.length)] || FAMOUS_MASTER_HITS[0];
    playTrack(randomPick, FAMOUS_MASTER_HITS);
  };

  const handleLike = async () => {
    const newLiked = !isLiked;
    recordLike(activeTrack, newLiked);
    try {
      await api.toggleLike(activeTrack.id);
    } catch {}
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="relative w-full select-none pt-2 pb-8 sm:pb-16 overflow-hidden min-h-[580px] sm:min-h-[660px] flex items-center">
      
      {/* Ambient Atmospheric Glow (No rigid box borders) */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-[#FAFF00]/5 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-[30rem] h-[30rem] rounded-full bg-[#FAFF00]/4 blur-[140px] pointer-events-none" />

      {/* Voluminous Tailed Fluid Ribbon (Dim Neon Green, Weaving In Between the Letter Gaps) */}
      <FluidNeonStreamer />

      <div className="w-full space-y-8 text-left relative z-10">
        
        {/* Top Retro Strip: NEW PRES. • Sonora Studio Oval Badge • 9S ALTER VERS */}
        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-mono font-bold tracking-widest text-[#FAFF00] uppercase border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FAFF00] animate-ping" />
            <span>NEW PRES.</span>
          </div>

          {/* Oval Badge matching the Dharmas Studio specimen */}
          <div className="px-5 py-1.5 rounded-full border border-[#FAFF00] text-[#FAFF00] font-nighty text-base sm:text-lg tracking-wider shadow-[0_0_15px_rgba(250,255,0,0.25)]">
            Sonora Studio
          </div>

          <span className="text-neutral-400 font-normal">9S ALTER VERS • 24-BIT MASTER</span>
        </div>

        {/* GIANT NIGHTY HEADLINE - STACKED ONE BELOW THE OTHER */}
        <div className="space-y-1 py-1">
          <h1 className="font-nighty text-6xl sm:text-8xl md:text-9xl lg:text-[10rem] text-transparent bg-clip-text bg-gradient-to-b from-white via-[#FAFF00] to-[#D7FF00] leading-[0.92] tracking-normal capitalize select-none drop-shadow-[0_10px_35px_rgba(250,255,0,0.25)]">
            {wishPrefix},
          </h1>
          <h2 className="font-nighty text-6xl sm:text-8xl md:text-9xl lg:text-[10rem] text-transparent bg-clip-text bg-gradient-to-b from-[#FAFF00] via-[#FAFF00] to-[#C2FF00] leading-[0.92] tracking-normal capitalize select-none drop-shadow-[0_10px_35px_rgba(250,255,0,0.2)]">
            {userName}
          </h2>
        </div>

        {/* Vintage Subtitle in Nighty Typeface */}
        <p className="font-nighty text-2xl sm:text-4xl lg:text-5xl text-[#FAFF00]/95 tracking-wide lowercase drop-shadow-sm">
          uncompressed 24-bit analog master sound
        </p>

        {/* Narrative Paragraph */}
        <p className="font-sans text-base sm:text-lg text-neutral-300 max-w-2xl font-light leading-relaxed">
          A universe sculpted from pure analog frequencies. Experience uncompressed studio master 
          recordings that persist seamlessly across page navigation and browser refreshes.
        </p>

        {/* Action Controls: Oversized Neon Yellow Pill & Secondary Actions (No rigid box) */}
        <div className="flex flex-wrap items-center gap-5 pt-3">
          <button
            onClick={handlePlayToggle}
            className="px-10 py-5 rounded-full bg-[#FAFF00] hover:bg-[#f4ff33] text-black font-black text-sm sm:text-base tracking-wider uppercase transition-all shadow-[0_0_40px_rgba(250,255,0,0.45)] hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-3.5"
          >
            {isPlaying ? (
              <>
                <Pause className="w-6 h-6 fill-black" />
                <span>PAUSE MASTER</span>
              </>
            ) : (
              <>
                <Play className="w-6 h-6 fill-black ml-0.5" />
                <span>STREAM MASTER NOW</span>
              </>
            )}
          </button>

          <button
            onClick={handleSpinRandom}
            className="px-7 py-5 rounded-full bg-neutral-900/90 hover:bg-neutral-800 border border-white/20 text-white font-mono font-bold text-xs sm:text-sm tracking-wider uppercase transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2.5 hover:border-[#FAFF00]/40 shadow-lg"
            title="Spin random studio master"
          >
            <Dices className="w-5 h-5 text-[#FAFF00]" />
            <span>SPIN RANDOM</span>
          </button>

          <button
            onClick={handleLike}
            className={`p-4 rounded-full border transition-all cursor-pointer ${
              isLiked
                ? "bg-[#FAFF00]/15 border-[#FAFF00] text-[#FAFF00]"
                : "bg-neutral-900/90 border-white/10 text-neutral-400 hover:text-white"
            }`}
            title="Save to Liked Collection"
          >
            <Heart className={`w-5 h-5 ${isLiked ? "fill-[#FAFF00]" : ""}`} />
          </button>
        </div>

        {/* Value Checklist with Neon Yellow Checkmarks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 text-sm text-neutral-300 font-medium max-w-2xl">
          <div className="flex items-center gap-3">
            <span className="w-4 h-4 rounded-full bg-[#FAFF00]/20 text-[#FAFF00] flex items-center justify-center font-bold text-xs">
              ✓
            </span>
            <span>24-Bit / 96kHz Lossless Studio Masters</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-4 h-4 rounded-full bg-[#FAFF00]/20 text-[#FAFF00] flex items-center justify-center font-bold text-xs">
              ✓
            </span>
            <span>Continuous Background Playback Across Pages</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-4 h-4 rounded-full bg-[#FAFF00]/20 text-[#FAFF00] flex items-center justify-center font-bold text-xs">
              ✓
            </span>
            <span>Instant Auto-Next Queue Progression</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-4 h-4 rounded-full bg-[#FAFF00]/20 text-[#FAFF00] flex items-center justify-center font-bold text-xs">
              ✓
            </span>
            <span>Curated Indian Top 100 & Mood Sanctuaries</span>
          </div>
        </div>

        {/* Minimal Seamless Audio Scrubber Bar (No rigid box border) */}
        <div className="pt-4 max-w-2xl space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2 truncate">
              <span className={`w-2 h-2 rounded-full ${isPlaying ? "bg-[#FAFF00] animate-ping" : "bg-neutral-500"}`} />
              <span className="text-white font-nighty text-base truncate">{activeTrack.title}</span>
              <span className="text-neutral-400 truncate">• {activeTrack.artistName}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0 text-neutral-400">
              <span className="text-[#FAFF00] font-bold">{formatTime(currentTime)}</span>
              <span>/</span>
              <span>{formatTime(duration || activeTrack.durationSeconds)}</span>
            </div>
          </div>

          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickPos = (e.clientX - rect.left) / rect.width;
              const newTime = clickPos * (duration || activeTrack.durationSeconds);
              seek(newTime);
            }}
            className="relative w-full h-2 rounded-full bg-neutral-800 hover:h-2.5 transition-all cursor-pointer group overflow-hidden"
          >
            <div
              className="h-full bg-gradient-to-r from-[#FAFF00] via-[#FFFF55] to-white rounded-full transition-all duration-150"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

      </div>

    </div>
  );
};


import React from "react";
import { 
  Play, 
  Pause, 
  Dices, 
  Heart
} from "lucide-react";
import { usePlayerStore } from "../../../stores/playerStore.js";
import { useAuthStore } from "../../../stores/authStore.js";
import { useUserTasteStore } from "../../../stores/userTasteStore.js";
import { api } from "../../../services/api.js";
import { FAMOUS_MASTER_HITS } from "./MasterStudioHero.js";
import { FluidNeonStreamer } from "./FluidNeonStreamer.js";
import { GlassedNowPlayingWidget } from "./GlassedNowPlayingWidget.js";

export const NightyEditorialHero: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    togglePlay,
    playTrack,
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

  return (
    <div className="relative w-full select-none pt-2 pb-8 sm:pb-16 overflow-hidden min-h-[580px] sm:min-h-[660px] flex items-center">
      
      {/* Ambient Atmospheric Glow (No rigid box borders) */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-[#FAFF00]/5 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-0 w-[30rem] h-[30rem] rounded-full bg-[#FAFF00]/4 blur-[140px] pointer-events-none" />

      {/* Voluminous Tailed Fluid Ribbon (Dim Neon Green, Weaving In Between the Letter Gaps) */}
      <FluidNeonStreamer />

      <div className="w-full relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
        
        {/* Left Column: Editorial Typography, Greetings & Action Controls */}
        <div className="lg:col-span-7 xl:col-span-7 space-y-7 text-left">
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
            <h1 className="font-nighty text-6xl sm:text-7xl md:text-8xl lg:text-[7.2rem] xl:text-[8.5rem] text-transparent bg-clip-text bg-gradient-to-b from-white via-[#FAFF00] to-[#D7FF00] leading-[0.92] tracking-normal capitalize select-none drop-shadow-[0_10px_35px_rgba(250,255,0,0.25)]">
              {wishPrefix},
            </h1>
            <h2 className="font-nighty text-6xl sm:text-7xl md:text-8xl lg:text-[7.2rem] xl:text-[8.5rem] text-transparent bg-clip-text bg-gradient-to-b from-[#FAFF00] via-[#FAFF00] to-[#C2FF00] leading-[0.92] tracking-normal capitalize select-none drop-shadow-[0_10px_35px_rgba(250,255,0,0.2)]">
              {userName}
            </h2>
          </div>

          {/* Vintage Subtitle in Nighty Typeface */}
          <p className="font-nighty text-2xl sm:text-3xl lg:text-4xl xl:text-5xl text-[#FAFF00]/95 tracking-wide lowercase drop-shadow-sm">
            uncompressed 24-bit analog master sound
          </p>

          {/* Narrative Paragraph */}
          <p className="font-sans text-sm sm:text-base text-neutral-300 max-w-xl font-light leading-relaxed">
            A universe sculpted from pure analog frequencies. Experience uncompressed studio master 
            recordings that persist seamlessly across page navigation and browser refreshes.
          </p>

          {/* Action Controls: Oversized Neon Yellow Pill & Secondary Actions */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              onClick={handlePlayToggle}
              className="px-8 py-4 rounded-full bg-[#FAFF00] hover:bg-[#f4ff33] text-black font-black text-xs sm:text-sm tracking-wider uppercase transition-all shadow-[0_0_35px_rgba(250,255,0,0.4)] hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-3"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-5 h-5 fill-black" />
                  <span>PAUSE MASTER</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-black ml-0.5" />
                  <span>STREAM MASTER NOW</span>
                </>
              )}
            </button>

            <button
              onClick={handleSpinRandom}
              className="px-6 py-4 rounded-full bg-neutral-900/90 hover:bg-neutral-800 border border-white/20 text-white font-mono font-bold text-xs tracking-wider uppercase transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2 hover:border-[#FAFF00]/40 shadow-lg"
              title="Spin random studio master"
            >
              <Dices className="w-4 h-4 text-[#FAFF00]" />
              <span>SPIN RANDOM</span>
            </button>

            <button
              onClick={handleLike}
              className={`p-3.5 rounded-full border transition-all cursor-pointer ${
                isLiked
                  ? "bg-[#FAFF00]/15 border-[#FAFF00] text-[#FAFF00]"
                  : "bg-neutral-900/90 border-white/10 text-neutral-400 hover:text-white"
              }`}
              title="Save to Liked Collection"
            >
              <Heart className={`w-4 h-4 ${isLiked ? "fill-[#FAFF00]" : ""}`} />
            </button>
          </div>

          {/* Value Checklist with Neon Yellow Checkmarks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs sm:text-sm text-neutral-300 font-medium max-w-xl">
            <div className="flex items-center gap-2.5">
              <span className="w-4 h-4 rounded-full bg-[#FAFF00]/20 text-[#FAFF00] flex items-center justify-center font-bold text-[10px]">
                ✓
              </span>
              <span>24-Bit / 96kHz Lossless Masters</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-4 h-4 rounded-full bg-[#FAFF00]/20 text-[#FAFF00] flex items-center justify-center font-bold text-[10px]">
                ✓
              </span>
              <span>Continuous Background Playback</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-4 h-4 rounded-full bg-[#FAFF00]/20 text-[#FAFF00] flex items-center justify-center font-bold text-[10px]">
                ✓
              </span>
              <span>Instant Auto-Next Progression</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-4 h-4 rounded-full bg-[#FAFF00]/20 text-[#FAFF00] flex items-center justify-center font-bold text-[10px]">
                ✓
              </span>
              <span>150+ Verified Playable Hits</span>
            </div>
          </div>
        </div>

        {/* Right Column: Glassed Effect Music Div with Horizontal Sidewise Scroll Animation */}
        <div className="lg:col-span-5 xl:col-span-5 w-full flex justify-center lg:justify-end">
          <GlassedNowPlayingWidget />
        </div>

      </div>

    </div>
  );
};

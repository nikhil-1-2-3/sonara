import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, 
  Pause, 
  Dices, 
  Sparkles, 
  Volume2, 
  Heart,
  Music2,
  SkipForward,
  SkipBack,
  Sliders,
  Flame,
  Radio,
  Disc,
  Disc3
} from "lucide-react";
import { TrackSummary, AudioQuality, RightsType } from "@sonora/contracts";
import { usePlayerStore } from "../../../stores/playerStore.js";
import { useAuthStore } from "../../../stores/authStore.js";
import { useUserTasteStore } from "../../../stores/userTasteStore.js";
import { api } from "../../../services/api.js";
import { FAMOUS_MASTER_HITS } from "./MasterStudioHero.js";

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export const NightyRetroStudioHero: React.FC = () => {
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
  const isAuthenticated = !!user;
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

  const handleNextTrack = () => {
    const currentIndex = FAMOUS_MASTER_HITS.findIndex((t) => t.id === activeTrack.id);
    const nextIndex = (currentIndex + 1) % FAMOUS_MASTER_HITS.length;
    playTrack(FAMOUS_MASTER_HITS[nextIndex], FAMOUS_MASTER_HITS);
  };

  const handlePrevTrack = () => {
    const currentIndex = FAMOUS_MASTER_HITS.findIndex((t) => t.id === activeTrack.id);
    const prevIndex = (currentIndex - 1 + FAMOUS_MASTER_HITS.length) % FAMOUS_MASTER_HITS.length;
    playTrack(FAMOUS_MASTER_HITS[prevIndex], FAMOUS_MASTER_HITS);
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
    <section className="relative w-full select-none pt-4 pb-12 sm:pb-20">
      
      {/* ============================================================== */}
      {/* 1. AUTHENTIC RETRO HEADER IN NIGHTY FONT (MATCHING SCREENSHOT) */}
      {/* ============================================================== */}
      <div className="relative max-w-6xl mx-auto px-4 text-center mb-16 sm:mb-24">
        
        {/* Top Accent Strip: NEW PRES. • Oval Badge • 24-BIT MASTER */}
        <div className="flex items-center justify-between text-xs sm:text-sm font-mono font-bold tracking-widest text-[#FAFF00] uppercase mb-8 sm:mb-12 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#FAFF00] animate-pulse" />
            <span className="tracking-widest">NEW PRES.</span>
          </div>

          {/* Iconic Oval Badge matching the "Dharmas Studio" oval from the screenshot */}
          <div className="px-6 sm:px-8 py-2 rounded-full border border-[#FAFF00] text-[#FAFF00] font-nighty text-lg sm:text-xl tracking-wider shadow-[0_0_20px_rgba(250,255,0,0.2)]">
            Sonora Studio
          </div>

          <div className="flex items-center gap-2">
            <span className="tracking-widest">9S ALTER VERS</span>
          </div>
        </div>

        {/* GIANT NEON LIGHT YELLOW HEADLINE IN NIGHTY TYPEFACE */}
        <div className="relative py-4 sm:py-6 overflow-visible">
          <h1 className="font-nighty text-5xl sm:text-7xl md:text-8xl lg:text-[10rem] xl:text-[11rem] leading-[0.92] text-transparent bg-clip-text bg-gradient-to-b from-[#FFFFFF] via-[#FAFF00] to-[#D7FF00] tracking-normal capitalize select-none drop-shadow-[0_10px_35px_rgba(250,255,0,0.25)]">
            {wishPrefix},
          </h1>
          <h2 className="font-nighty text-4xl sm:text-6xl md:text-7xl lg:text-[8.5rem] xl:text-[9.5rem] leading-[0.95] text-transparent bg-clip-text bg-gradient-to-b from-[#FAFF00] via-[#FAFF00] to-[#C2FF00] tracking-normal capitalize select-none drop-shadow-[0_10px_35px_rgba(250,255,0,0.2)] mt-1 sm:mt-3">
            {userName}
          </h2>
        </div>

        {/* Vintage Subtitle matching "vintage serif typeface" from screenshot */}
        <p className="font-nighty text-xl sm:text-3xl md:text-4xl text-[#FAFF00]/95 tracking-wide mt-6 sm:mt-8 lowercase drop-shadow-sm">
          uncompressed 24-bit analog master sound
        </p>

        <p className="font-sans text-xs sm:text-sm text-neutral-400 max-w-2xl mx-auto font-light leading-relaxed mt-4">
          A universe sculpted from pure analog frequencies. Experience uncompressed studio masters 
          that continue playing seamlessly across pages and refreshes.
        </p>
      </div>

      {/* ============================================================== */}
      {/* 2. EXPANSIVE GRAND STUDIO MASTER CONSOLE (TAKING ITS SPACE)    */}
      {/* ============================================================== */}
      <div className="relative max-w-6xl mx-auto rounded-[36px] sm:rounded-[48px] bg-neutral-900/90 border border-white/15 p-8 sm:p-12 lg:p-16 shadow-[0_30px_100px_rgba(0,0,0,0.9)] backdrop-blur-2xl overflow-hidden">
        
        {/* Subtle Ambient Light Wash */}
        <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[#FAFF00]/5 blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          
          {/* LEFT: Spacious Rectangular Album Sleeve */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md aspect-square rounded-3xl overflow-hidden border border-white/20 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] group">
              <img
                src={activeTrack.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"}
                alt={activeTrack.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              
              {/* Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none" />

              {/* 24-Bit Studio Seal */}
              <div className="absolute top-4 left-4 z-10">
                <span className="px-3.5 py-1.5 rounded-full text-xs font-mono font-bold tracking-widest bg-black/80 text-[#FAFF00] border border-[#FAFF00]/40 backdrop-blur-md">
                  24-BIT MASTER
                </span>
              </div>

              {/* Overlay Play/Pause Trigger */}
              <div
                onClick={handlePlayToggle}
                className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-xs"
              >
                <div className="w-20 h-20 rounded-full bg-[#FAFF00] text-black flex items-center justify-center shadow-[0_0_40px_rgba(250,255,0,0.5)] hover:scale-110 active:scale-95 transition-transform">
                  {isPlaying ? (
                    <Pause className="w-8 h-8 fill-current" />
                  ) : (
                    <Play className="w-8 h-8 fill-current ml-1" />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Expansive Audio Controls & Real-Time Telemetry */}
          <div className="lg:col-span-7 space-y-8 text-left">
            
            {/* Telemetry Strip */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FAFF00] animate-ping" />
                <span className="text-xs font-mono font-bold text-[#FAFF00] tracking-widest uppercase">
                  {isPlaying ? "LIVE ANALOG BROADCAST ACTIVE" : "STUDIO CONSOLE STANDBY"}
                </span>
              </div>

              <span className="text-xs font-mono text-neutral-400">
                Lossless 96kHz / 24-Bit • 0% Compression
              </span>
            </div>

            {/* Track Title in Nighty Font */}
            <div className="space-y-2">
              <h3 className="font-nighty text-4xl sm:text-5xl lg:text-6xl text-white tracking-wide leading-tight">
                {activeTrack.title}
              </h3>
              <p className="font-sans text-base sm:text-lg text-neutral-300 font-light">
                {activeTrack.artistName}
                {activeTrack.albumTitle && (
                  <span className="text-neutral-500 font-mono text-xs sm:text-sm ml-2">
                    • {activeTrack.albumTitle}
                  </span>
                )}
              </p>
            </div>

            {/* REAL-TIME DANCING EQUALIZER VISUALIZER (24 BARS IN NEON YELLOW) */}
            <div className="flex items-end gap-1.5 h-10 py-1 border-y border-white/5">
              {[45, 80, 60, 95, 70, 85, 50, 100, 75, 65, 90, 55, 85, 60, 95, 70, 80, 50, 90, 65, 75, 45, 85, 60].map((h, i) => (
                <motion.div
                  key={i}
                  animate={{
                    scaleY: isPlaying ? [0.2, h / 100, 0.35, 1, 0.25] : 0.15,
                  }}
                  transition={{
                    duration: 0.65 + (i % 6) * 0.12,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.03,
                  }}
                  className="flex-1 rounded-full bg-gradient-to-t from-[#FAFF00] via-[#FFFF66] to-white origin-bottom"
                  style={{ height: "100%" }}
                />
              ))}
            </div>

            {/* EXPANSIVE AUDIO TIMELINE SCRUBBER */}
            <div className="space-y-2">
              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickPos = (e.clientX - rect.left) / rect.width;
                  const newTime = clickPos * (duration || activeTrack.durationSeconds);
                  seek(newTime);
                }}
                className="relative w-full h-2 rounded-full bg-neutral-800 hover:h-3 transition-all cursor-pointer group"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FAFF00] via-[#FFFF55] to-white transition-all duration-150"
                  style={{ width: `${progressPercent}%` }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white shadow-[0_0_15px_#FAFF00] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                  style={{ left: `calc(${progressPercent}% - 8px)` }}
                />
              </div>

              <div className="flex justify-between text-xs font-mono text-neutral-400">
                <span className="text-[#FAFF00] font-bold">{formatTime(currentTime)}</span>
                <span>{formatTime(duration || activeTrack.durationSeconds)}</span>
              </div>
            </div>

            {/* SPACIOUS TACTILE CONTROLS */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              
              <div className="flex items-center gap-4">
                {/* Previous Track */}
                <button
                  onClick={handlePrevTrack}
                  className="p-3.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all cursor-pointer border border-white/10"
                  title="Previous Master"
                >
                  <SkipBack className="w-5 h-5" />
                </button>

                {/* OVERSIZED NEON LIGHT YELLOW PLAY / PAUSE BUTTON */}
                <button
                  onClick={handlePlayToggle}
                  className="px-8 sm:px-10 py-4 sm:py-5 rounded-full bg-[#FAFF00] hover:bg-[#f4ff33] text-black font-black text-sm sm:text-base tracking-wider uppercase transition-all shadow-[0_0_40px_rgba(250,255,0,0.45)] hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-3"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-6 h-6 fill-black" />
                      <span>PAUSE MASTER</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-6 h-6 fill-black ml-0.5" />
                      <span>STREAM MASTER</span>
                    </>
                  )}
                </button>

                {/* Next Track */}
                <button
                  onClick={handleNextTrack}
                  className="p-3.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-all cursor-pointer border border-white/10"
                  title="Next Master"
                >
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>

              {/* Secondary Actions: Spin Random & Heart */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleSpinRandom}
                  className="px-5 py-3 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 border border-white/10 transition-all cursor-pointer hover:border-[#FAFF00]/40"
                  title="Spin Random Master Hit"
                >
                  <Dices className="w-4 h-4 text-[#FAFF00]" />
                  <span>SPIN RANDOM</span>
                </button>

                <button
                  onClick={handleLike}
                  className={`p-3 rounded-full border transition-all cursor-pointer ${
                    isLiked
                      ? "bg-[#FAFF00]/15 border-[#FAFF00] text-[#FAFF00]"
                      : "bg-neutral-800 border-white/10 text-neutral-400 hover:text-white"
                  }`}
                  title="Save to Liked Collection"
                >
                  <Heart className={`w-5 h-5 ${isLiked ? "fill-[#FAFF00]" : ""}`} />
                </button>
              </div>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
};

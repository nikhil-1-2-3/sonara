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
  Disc3,
  Sun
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

export const DiscoLightHero: React.FC = () => {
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
    <div className="relative w-full overflow-hidden select-none py-6 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        
        {/* ============================================================== */}
        {/* LEFT COLUMN: Text Stacked Vertically, One Below the Other     */}
        {/* ============================================================== */}
        <div className="lg:col-span-6 space-y-7 text-left z-20">
          
          {/* Top Retro Strip: NEW PRES. • Sonora Studio Oval Badge • 9S ALTER VERS */}
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-mono font-bold tracking-widest text-[#FAFF00] uppercase border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FAFF00] animate-ping" />
              <span>NEW PRES.</span>
            </div>

            {/* Oval Badge matching the Dharmas Studio specimen */}
            <div className="px-5 py-1.5 rounded-full border border-[#FAFF00] text-[#FAFF00] font-nighty text-base sm:text-lg tracking-wider shadow-[0_0_15px_rgba(250,255,0,0.25)]">
              Sonora Studio
            </div>

            <span className="text-neutral-400 font-normal">9S ALTER VERS</span>
          </div>

          {/* GIANT NIGHTY HEADLINE - STACKED ONE BELOW THE OTHER */}
          <div className="space-y-1 py-1">
            <h1 className="font-nighty text-5xl sm:text-7xl lg:text-8xl xl:text-9xl text-transparent bg-clip-text bg-gradient-to-b from-white via-[#FAFF00] to-[#D7FF00] leading-[0.92] tracking-normal capitalize select-none drop-shadow-[0_10px_35px_rgba(250,255,0,0.25)]">
              {wishPrefix},
            </h1>
            <h2 className="font-nighty text-5xl sm:text-7xl lg:text-8xl xl:text-9xl text-transparent bg-clip-text bg-gradient-to-b from-[#FAFF00] via-[#FAFF00] to-[#C2FF00] leading-[0.92] tracking-normal capitalize select-none drop-shadow-[0_10px_35px_rgba(250,255,0,0.2)]">
              {userName}
            </h2>
          </div>

          {/* Vintage Subtitle in Nighty Font */}
          <p className="font-nighty text-2xl sm:text-3xl lg:text-4xl text-[#FAFF00]/95 tracking-wide lowercase drop-shadow-sm">
            uncompressed 24-bit analog master sound
          </p>

          {/* Narrative Paragraph */}
          <p className="font-sans text-sm sm:text-base text-neutral-400 max-w-xl font-light leading-relaxed">
            A universe sculpted from pure analog frequencies. Experience uncompressed studio master 
            recordings that persist seamlessly across page navigation and browser refreshes.
          </p>

          {/* Action Buttons: Oversized Neon Yellow Play Pill & Spin Random */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={handlePlayToggle}
              className="px-8 sm:px-10 py-4 rounded-full bg-[#FAFF00] hover:bg-[#f4ff33] text-black font-black text-sm sm:text-base tracking-wider uppercase transition-all shadow-[0_0_35px_rgba(250,255,0,0.4)] hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-3"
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
              className="px-6 py-4 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-white/20 text-white font-mono font-bold text-xs sm:text-sm tracking-wider uppercase transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2 hover:border-[#FAFF00]/40"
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
                  : "bg-neutral-900 border-white/10 text-neutral-400 hover:text-white"
              }`}
              title="Save to Liked Collection"
            >
              <Heart className={`w-5 h-5 ${isLiked ? "fill-[#FAFF00]" : ""}`} />
            </button>
          </div>

          {/* Value Checklist with Neon Yellow Checkmarks */}
          <div className="space-y-2.5 pt-3 text-xs sm:text-sm text-neutral-300 font-medium">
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
              <span>Continuous Background Playback Across Pages & Refresh</span>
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
              <span>Curated India Top 100 & Mood Sanctuaries</span>
            </div>
          </div>

          {/* Live Track Player Bar on Left Side */}
          <div className="relative p-4 rounded-2xl bg-neutral-900/90 border border-white/15 max-w-xl backdrop-blur-md flex items-center gap-4 shadow-xl">
            <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-white/15">
              <img
                src={activeTrack.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80"}
                alt={activeTrack.title}
                className="w-full h-full object-cover"
              />
              <div
                onClick={handlePlayToggle}
                className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer hover:bg-black/60 transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-[#FAFF00] text-[#FAFF00]" />
                ) : (
                  <Play className="w-5 h-5 fill-[#FAFF00] text-[#FAFF00] ml-0.5" />
                )}
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-nighty text-base sm:text-lg text-white truncate">
                  {activeTrack.title}
                </h4>
                <span className="text-[10px] font-mono font-bold text-[#FAFF00] px-2 py-0.5 rounded-full bg-black/80 border border-[#FAFF00]/30 shrink-0">
                  24-BIT MASTER
                </span>
              </div>
              <p className="text-xs text-neutral-400 truncate">
                {activeTrack.artistName}
              </p>

              {/* Scrubber Line */}
              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickPos = (e.clientX - rect.left) / rect.width;
                  const newTime = clickPos * (duration || activeTrack.durationSeconds);
                  seek(newTime);
                }}
                className="relative w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden cursor-pointer"
              >
                <div
                  className="h-full bg-gradient-to-r from-[#FAFF00] to-white rounded-full transition-all duration-150"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>

        </div>

        {/* ============================================================== */}
        {/* RIGHT COLUMN: 3D CIRCULAR DISCO LIGHT WITH RADIANT LIGHT BEAMS */}
        {/* ============================================================== */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center relative py-10 px-4 select-none">
          
          {/* Main Disco Stage Container */}
          <div className="relative w-[340px] sm:w-[420px] lg:w-[460px] h-[480px] sm:h-[540px] flex flex-col items-center justify-center">
            
            {/* Hanging Chain & Ceiling Mount */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center z-10">
              {/* Ceiling Mount Ring */}
              <div className="w-8 h-2 rounded-full bg-neutral-600 border border-neutral-400 shadow-md" />
              {/* Metallic Chain Links */}
              <div className="flex flex-col items-center -space-y-1">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="w-2.5 h-4 rounded-full border-2 border-neutral-300 shadow-sm bg-neutral-700"
                  />
                ))}
              </div>
              {/* Swivel Hook */}
              <div className="w-4 h-4 rounded-full border-2 border-[#FAFF00] bg-neutral-800 shadow-[0_0_8px_#FAFF00]" />
            </div>

            {/* ============================================================ */}
            {/* RADIATING VOLUMETRIC LIGHT BEAMS (Coming from the Disco Ball)*/}
            {/* ============================================================ */}

            {/* Layer 1: Clockwise Rotating Radiant Conic Beams */}
            <motion.div
              animate={{
                rotate: 360,
              }}
              transition={{
                duration: isPlaying ? 16 : 30,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute inset-0 m-auto w-[460px] sm:w-[560px] lg:w-[620px] h-[460px] sm:h-[560px] lg:h-[620px] rounded-full pointer-events-none opacity-80 mix-blend-screen"
              style={{
                background: `conic-gradient(from 0deg at 50% 50%, 
                  rgba(250, 255, 0, 0.45) 0deg 9deg, transparent 9deg 22.5deg, 
                  rgba(255, 255, 255, 0.35) 22.5deg 31deg, transparent 31deg 45deg, 
                  rgba(250, 255, 0, 0.45) 45deg 54deg, transparent 54deg 67.5deg, 
                  rgba(255, 255, 255, 0.35) 67.5deg 76deg, transparent 76deg 90deg, 
                  rgba(250, 255, 0, 0.45) 90deg 99deg, transparent 99deg 112.5deg, 
                  rgba(255, 255, 255, 0.35) 112.5deg 121deg, transparent 121deg 135deg, 
                  rgba(250, 255, 0, 0.45) 135deg 144deg, transparent 144deg 157.5deg, 
                  rgba(255, 255, 255, 0.35) 157.5deg 166deg, transparent 166deg 180deg, 
                  rgba(250, 255, 0, 0.45) 180deg 189deg, transparent 189deg 202.5deg, 
                  rgba(255, 255, 255, 0.35) 202.5deg 211deg, transparent 211deg 225deg, 
                  rgba(250, 255, 0, 0.45) 225deg 234deg, transparent 234deg 247.5deg, 
                  rgba(255, 255, 255, 0.35) 247.5deg 256deg, transparent 256deg 270deg, 
                  rgba(250, 255, 0, 0.45) 270deg 279deg, transparent 279deg 292.5deg, 
                  rgba(255, 255, 255, 0.35) 292.5deg 301deg, transparent 301deg 315deg, 
                  rgba(250, 255, 0, 0.45) 315deg 324deg, transparent 324deg 337.5deg, 
                  rgba(255, 255, 255, 0.35) 337.5deg 346deg, transparent 346deg 360deg
                )`,
                filter: "blur(2px)",
              }}
            />

            {/* Layer 2: Counter-Rotating Secondary Light Beams */}
            <motion.div
              animate={{
                rotate: -360,
              }}
              transition={{
                duration: isPlaying ? 24 : 45,
                repeat: Infinity,
                ease: "linear",
              }}
              className="absolute inset-0 m-auto w-[400px] sm:w-[500px] h-[400px] sm:h-[500px] rounded-full pointer-events-none opacity-60 mix-blend-screen"
              style={{
                background: `conic-gradient(from 15deg at 50% 50%, 
                  rgba(230, 255, 0, 0.35) 0deg 6deg, transparent 6deg 30deg, 
                  rgba(255, 255, 255, 0.3) 30deg 36deg, transparent 36deg 60deg, 
                  rgba(230, 255, 0, 0.35) 60deg 66deg, transparent 66deg 90deg, 
                  rgba(255, 255, 255, 0.3) 90deg 96deg, transparent 96deg 120deg, 
                  rgba(230, 255, 0, 0.35) 120deg 126deg, transparent 126deg 150deg, 
                  rgba(255, 255, 255, 0.3) 150deg 156deg, transparent 156deg 180deg, 
                  rgba(230, 255, 0, 0.35) 180deg 186deg, transparent 186deg 210deg, 
                  rgba(255, 255, 255, 0.3) 210deg 216deg, transparent 216deg 240deg, 
                  rgba(230, 255, 0, 0.35) 240deg 246deg, transparent 246deg 270deg, 
                  rgba(255, 255, 255, 0.3) 270deg 276deg, transparent 276deg 300deg, 
                  rgba(230, 255, 0, 0.35) 300deg 306deg, transparent 306deg 330deg, 
                  rgba(255, 255, 255, 0.3) 330deg 336deg, transparent 336deg 360deg
                )`,
                filter: "blur(4px)",
              }}
            />

            {/* Layer 3: Concentric Pulsing Light Wave Rings */}
            {isPlaying && (
              <>
                <motion.div
                  animate={{
                    scale: [1, 2.2],
                    opacity: [0.7, 0],
                  }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                  className="absolute inset-0 m-auto w-64 h-64 rounded-full border-2 border-[#FAFF00] pointer-events-none"
                />
                <motion.div
                  animate={{
                    scale: [1, 1.8],
                    opacity: [0.6, 0],
                  }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    ease: "easeOut",
                    delay: 0.9,
                  }}
                  className="absolute inset-0 m-auto w-64 h-64 rounded-full border border-white pointer-events-none"
                />
              </>
            )}

            {/* Glowing Aura Core */}
            <div className="absolute inset-0 m-auto w-72 h-72 rounded-full bg-[#FAFF00]/25 blur-3xl pointer-events-none" />

            {/* ============================================================ */}
            {/* THE CIRCULAR 3D DISCO MIRROR BALL                           */}
            {/* ============================================================ */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              onClick={handlePlayToggle}
              className="relative w-64 sm:w-72 lg:w-80 h-64 sm:h-72 lg:h-80 rounded-full cursor-pointer z-20 group overflow-hidden"
              style={{
                boxShadow: "inset -25px -25px 50px rgba(0,0,0,0.9), inset 20px 20px 40px rgba(255,255,255,0.7), 0 25px 60px rgba(0,0,0,0.95), 0 0 60px rgba(250,255,0,0.35)",
              }}
            >
              {/* Base Spherical Metallic Gradient */}
              <div 
                className="absolute inset-0 rounded-full"
                style={{
                  background: "radial-gradient(circle at 32% 28%, #ffffff 0%, #e4e4e7 18%, #a1a1aa 45%, #52525b 70%, #18181b 95%)",
                }}
              />

              {/* ROTATING 3D FACETED MIRROR GRID (The Disc Facets) */}
              <motion.div
                animate={{
                  x: [0, -180],
                }}
                transition={{
                  duration: isPlaying ? 9 : 20,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="absolute inset-0 flex w-[200%] h-full pointer-events-none opacity-85"
                style={{
                  backgroundImage: `
                    repeating-linear-gradient(90deg, 
                      rgba(255,255,255,0.7) 0px, rgba(255,255,255,0.7) 1px, 
                      rgba(200,200,200,0.2) 1px, rgba(100,100,100,0.3) 14px, 
                      rgba(40,40,40,0.8) 14px, rgba(40,40,40,0.8) 15px
                    ),
                    repeating-linear-gradient(0deg, 
                      rgba(255,255,255,0.6) 0px, rgba(255,255,255,0.6) 1px, 
                      rgba(180,180,180,0.15) 1px, rgba(80,80,80,0.25) 12px, 
                      rgba(20,20,20,0.75) 12px, rgba(20,20,20,0.75) 13px
                    )
                  `,
                }}
              />

              {/* 3D Sphere Shading Overlay (Curving Depth & Specular Hotspot) */}
              <div 
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background: "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.2) 25%, transparent 60%), radial-gradient(circle at 75% 80%, rgba(0,0,0,0.8) 0%, transparent 60%)",
                }}
              />

              {/* Golden/Neon Light Reflection Sweep */}
              <div 
                className="absolute inset-0 rounded-full pointer-events-none mix-blend-color-dodge opacity-60"
                style={{
                  background: "linear-gradient(135deg, rgba(250,255,0,0.6) 0%, transparent 45%, rgba(250,255,0,0.4) 100%)",
                }}
              />

              {/* SPARKLE LENS FLARES (Twinkling on the Disco Tiles) */}
              <div className="absolute top-10 left-12 w-6 h-6 flex items-center justify-center animate-pulse pointer-events-none">
                <Sun className="w-6 h-6 text-[#FAFF00] drop-shadow-[0_0_8px_#FAFF00]" />
              </div>
              <div className="absolute top-20 right-14 w-5 h-5 flex items-center justify-center animate-ping pointer-events-none">
                <Sparkles className="w-5 h-5 text-white drop-shadow-[0_0_6px_#ffffff]" />
              </div>
              <div className="absolute bottom-16 left-16 w-5 h-5 flex items-center justify-center animate-pulse pointer-events-none">
                <Sparkles className="w-4 h-4 text-[#FAFF00] drop-shadow-[0_0_6px_#FAFF00]" />
              </div>
              <div className="absolute bottom-24 right-20 w-6 h-6 flex items-center justify-center animate-ping pointer-events-none">
                <Sun className="w-5 h-5 text-white drop-shadow-[0_0_8px_#ffffff]" />
              </div>

              {/* Center Core Emblem (Interactive Trigger) */}
              <div className="absolute inset-0 m-auto w-20 h-20 rounded-full bg-black/80 border-2 border-[#FAFF00] backdrop-blur-md flex items-center justify-center shadow-[0_0_20px_rgba(250,255,0,0.6)] group-hover:scale-110 transition-transform">
                {isPlaying ? (
                  <Pause className="w-8 h-8 fill-[#FAFF00] text-[#FAFF00]" />
                ) : (
                  <Play className="w-8 h-8 fill-[#FAFF00] text-[#FAFF00] ml-1" />
                )}
              </div>
            </motion.div>

            {/* DANCING EQUALIZER BARS UNDERNEATH THE DISCO LIGHT */}
            <div className="relative z-20 flex items-end gap-1.5 h-10 mt-6 px-4">
              {[45, 80, 60, 95, 70, 85, 50, 100, 75, 65, 90, 55, 85, 60, 95, 70, 80, 50, 90, 65].map((h, i) => (
                <motion.div
                  key={i}
                  animate={{
                    scaleY: isPlaying ? [0.2, h / 100, 0.35, 1, 0.25] : 0.15,
                  }}
                  transition={{
                    duration: 0.65 + (i % 5) * 0.12,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.03,
                  }}
                  className="w-1.5 sm:w-2 rounded-full bg-gradient-to-t from-[#FAFF00] via-[#FFFF66] to-white origin-bottom shadow-[0_0_8px_rgba(250,255,0,0.5)]"
                  style={{ height: "100%" }}
                />
              ))}
            </div>

            {/* Stage Pedestal Label */}
            <div className="mt-2 text-center z-20">
              <span className="text-[11px] font-mono tracking-widest text-[#FAFF00] uppercase font-bold">
                {isPlaying ? "3D DISCO LIGHT • LIVE BROADCAST" : "CLICK DISCO BALL TO STREAM"}
              </span>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

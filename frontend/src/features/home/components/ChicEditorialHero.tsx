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
  Radio,
  Sliders,
  Flame,
  Moon,
  Disc
} from "lucide-react";
import { TrackSummary, AudioQuality, RightsType } from "@sonora/contracts";
import { usePlayerStore } from "../../../stores/playerStore.js";
import { useAuthStore } from "../../../stores/authStore.js";
import { useUserTasteStore } from "../../../stores/userTasteStore.js";
import { api } from "../../../services/api.js";
import { FAMOUS_MASTER_HITS } from "./MasterStudioHero.js";
import { MOOD_VAULT_STATIONS } from "../../discovery/curatedCatalog.js";

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export const ChicEditorialHero: React.FC = () => {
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

  // Time-aware warm greeting
  const getGreetingPrefix = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "PEACEFUL MORNING";
    if (hour >= 12 && hour < 18) return "TIME TO UNWIND";
    return "TIME TO RELAX";
  };

  const userName = user?.displayName || user?.username || "CURATOR";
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

  const handleQuickMood = (stationId: string) => {
    const station = MOOD_VAULT_STATIONS.find((s) => s.id === stationId);
    if (station && station.tracks.length > 0) {
      playTrack(station.tracks[0], station.tracks);
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="relative w-full overflow-hidden select-none py-6 sm:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        
        {/* ============================================================== */}
        {/* LEFT COLUMN: Editorial High-Fashion Layout with Name & Palette */}
        {/* ============================================================== */}
        <div className="lg:col-span-6 space-y-7 text-left z-20">
          
          {/* Status Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-mono font-bold tracking-widest text-white uppercase backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[#FFAEC5] animate-pulse" />
            <span>
              {isAuthenticated ? `VIP ARCHIVE • ${userName}` : "24-BIT STUDIO MASTER • SONORA SANCTUARY"}
            </span>
          </div>

          {/* Bold Editorial Headline - Klarna-Inspired Structure with Sonora App badge */}
          <div className="space-y-1">
            <h1 className="font-sans font-black text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.08] uppercase">
              {wishPrefix}.<br />
              STREAM MASTER SOUND.<br />
              IN THE{" "}
              <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-xl bg-[#FFAEC5] text-black font-black text-2xl sm:text-3xl lg:text-4xl align-middle mx-1 lowercase shadow-md">
                s.
              </span>{" "}
              APP, <br />
              <span className="text-white">{userName}.</span>
            </h1>
          </div>

          {/* Narrative Paragraph */}
          <p className="font-sans text-sm sm:text-base text-neutral-400 max-w-xl font-normal leading-relaxed">
            Experience uncompressed 24-bit studio audio. Enjoy seamless, uninterrupted 
            playback that persists across pages and browser refreshes. Immerse yourself in 
            India's Top 100 Bollywood, Billboard Global 50 hits, and acoustic mood sanctuaries.
          </p>

          {/* Action Buttons: Iconic Powder Pink Pill & Dark Pill */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              onClick={handlePlayToggle}
              className="px-8 py-3.5 rounded-full bg-[#FFAEC5] hover:bg-[#ff9ebb] text-black font-bold text-xs sm:text-sm tracking-wider uppercase transition-all shadow-[0_10px_25px_-5px_rgba(255,174,197,0.4)] hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2.5"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-black" />
                  <span>PAUSE MASTER</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-black ml-0.5" />
                  <span>STREAM MASTER NOW</span>
                </>
              )}
            </button>

            <button
              onClick={handleSpinRandom}
              className="px-6 py-3.5 rounded-full bg-neutral-900/90 hover:bg-neutral-800 border border-white/20 text-white font-bold text-xs sm:text-sm tracking-wider uppercase transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-2 shadow-sm"
              title="Spin a random studio master"
            >
              <Dices className="w-4 h-4 text-[#FFAEC5]" />
              <span>SPIN RANDOM</span>
            </button>
          </div>

          {/* Feature Checklist with Soft Pink Checkmarks (Matching Reference Image) */}
          <div className="space-y-2.5 pt-3 text-xs sm:text-sm text-neutral-300 font-medium">
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-full bg-[#FFAEC5]/20 text-[#FFAEC5] flex items-center justify-center font-bold text-xs">
                ✓
              </span>
              <span>24-Bit Uncompressed Lossless Audio Masters</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-full bg-[#FFAEC5]/20 text-[#FFAEC5] flex items-center justify-center font-bold text-xs">
                ✓
              </span>
              <span>Continuous Background Playback Across Pages & Refresh</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-full bg-[#FFAEC5]/20 text-[#FFAEC5] flex items-center justify-center font-bold text-xs">
                ✓
              </span>
              <span>Intelligent Auto-Next Queue Progression</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-full bg-[#FFAEC5]/20 text-[#FFAEC5] flex items-center justify-center font-bold text-xs">
                ✓
              </span>
              <span>Curated India Top 100 & Mood Sanctuaries</span>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* RIGHT COLUMN: Scalloped Pink Frame Phone + Floating Music Balls */}
        {/* ============================================================== */}
        <div className="lg:col-span-6 flex justify-center items-center relative py-8 px-4 sm:px-8">
          
          {/* Ambient Glow behind Scalloped Frame */}
          <div className="absolute w-72 h-96 rounded-full bg-[#FFAEC5]/10 blur-3xl pointer-events-none" />

          {/* ============================================================ */}
          {/* FLOATING MUSIC BALLS ("music bolls") Orbiting the Showcase */}
          {/* ============================================================ */}

          {/* Music Ball 1: Large Glossy Blush Pink Sphere with Treble Clef */}
          <motion.div
            animate={{
              y: [-10, 10, -10],
              rotate: [-3, 3, -3],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            whileHover={{ scale: 1.15 }}
            onClick={handleSpinRandom}
            className="absolute -top-4 -left-4 sm:-left-8 z-30 w-16 h-16 sm:w-20 sm:h-20 rounded-full cursor-pointer group"
            title="Blush Sound Orb - Click to Spin Master"
            style={{
              background: "radial-gradient(circle at 32% 28%, #ffffff 0%, #ffc2d4 25%, #ffaec5 55%, #e06085 85%, #6e102b 100%)",
              boxShadow: "0 16px 32px -6px rgba(255, 174, 197, 0.45), inset -4px -4px 10px rgba(0, 0, 0, 0.35)",
            }}
          >
            {/* Gloss Highlight Arc */}
            <div className="absolute top-2 left-3 w-6 h-3 rounded-full bg-white/60 blur-[1px] transform -rotate-45" />
            <div className="w-full h-full flex items-center justify-center text-white/90 drop-shadow-md">
              <span className="text-xl sm:text-2xl font-black font-mono">𝄞</span>
            </div>
          </motion.div>

          {/* Music Ball 2: Metallic Chrome Platinum Sound Sphere with Orbital Ring */}
          <motion.div
            animate={{
              y: [8, -12, 8],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            whileHover={{ scale: 1.18 }}
            onClick={handlePlayToggle}
            className="absolute top-8 -right-4 sm:-right-8 z-30 w-14 h-14 sm:w-16 sm:h-16 rounded-full cursor-pointer"
            title="Platinum Frequency Sphere - Click to Stream"
            style={{
              background: "radial-gradient(circle at 30% 25%, #ffffff 0%, #f4f4f5 30%, #a1a1aa 70%, #27272a 100%)",
              boxShadow: "0 14px 28px -6px rgba(0, 0, 0, 0.6), inset -3px -3px 8px rgba(0, 0, 0, 0.5)",
            }}
          >
            {/* Orbital Acoustic Ring */}
            <div 
              className="absolute -inset-2.5 rounded-full border border-[#FFAEC5]/60 pointer-events-none transform rotate-[35deg] animate-[spin_10s_linear_infinite]"
              style={{ clipPath: "polygon(0 0, 100% 0, 100% 60%, 0 60%)" }}
            />
            <div className="w-full h-full flex items-center justify-center text-white/80">
              <Music2 className="w-5 h-5 text-white drop-shadow" />
            </div>
          </motion.div>

          {/* Music Ball 3: Translucent Glass Acoustic Bubble with Dual Notes */}
          <motion.div
            animate={{
              y: [-12, 8, -12],
              scale: [1, 1.04, 1],
            }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            whileHover={{ scale: 1.15 }}
            onClick={() => handleQuickMood("mood-desi-lofi")}
            className="absolute top-1/2 -right-6 sm:-right-12 z-30 w-14 h-14 sm:w-16 sm:h-16 rounded-full backdrop-blur-md bg-white/15 border border-white/40 shadow-2xl flex items-center justify-center cursor-pointer group"
            title="Glass Lofi Bubble - Click for Midnight Lo-Fi"
            style={{
              boxShadow: "0 12px 30px rgba(255, 174, 197, 0.25), inset 0 0 14px rgba(255, 255, 255, 0.4)",
            }}
          >
            <div className="absolute top-1.5 left-2.5 w-4 h-2 rounded-full bg-white/70 blur-[0.5px] -rotate-30" />
            <span className="text-lg font-bold text-white group-hover:text-[#FFAEC5] transition-colors drop-shadow">♫</span>
          </motion.div>

          {/* Music Ball 4: Rose Quartz Bass Sphere */}
          <motion.div
            animate={{
              y: [10, -8, 10],
            }}
            transition={{
              duration: 5.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            whileHover={{ scale: 1.15 }}
            onClick={() => handleQuickMood("mood-punjabi-heat")}
            className="absolute bottom-16 -left-4 sm:-left-8 z-30 w-12 h-12 sm:w-15 sm:h-15 rounded-full cursor-pointer flex items-center justify-center"
            title="Rose Quartz Bass Sphere - Click for Punjabi Heat"
            style={{
              background: "radial-gradient(circle at 35% 30%, #fed7e2 0%, #f472b6 40%, #be185d 80%, #4a0420 100%)",
              boxShadow: "0 14px 28px -6px rgba(190, 24, 93, 0.45), inset -3px -3px 8px rgba(0, 0, 0, 0.4)",
            }}
          >
            <Flame className="w-5 h-5 text-white/90 drop-shadow" />
          </motion.div>

          {/* Music Ball 5: Golden Sparkle Jeweled Sphere (Echoing Jewelry in Photo) */}
          <motion.div
            animate={{
              y: [-6, 8, -6],
            }}
            transition={{
              duration: 4.8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            whileHover={{ scale: 1.2 }}
            onClick={() => handleQuickMood("mood-sufi-romantic")}
            className="absolute bottom-4 -right-2 sm:-right-6 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full cursor-pointer flex items-center justify-center"
            title="Jeweled Sufi Sphere"
            style={{
              background: "radial-gradient(circle at 30% 30%, #fffbeb 0%, #fde047 35%, #d97706 80%, #451a03 100%)",
              boxShadow: "0 10px 20px -4px rgba(217, 119, 6, 0.4), inset -2px -2px 6px rgba(0, 0, 0, 0.4)",
            }}
          >
            <Sparkles className="w-4 h-4 text-white drop-shadow" />
          </motion.div>

          {/* ============================================================ */}
          {/* THE ICONIC SCALLOPED PINK FRAME (5 Scallops on each side)    */}
          {/* ============================================================ */}
          <div className="relative w-[310px] sm:w-[350px] h-[520px] sm:h-[570px] flex items-center justify-center">
            
            {/* SVG Scalloped Edge Border with Stitched Seams */}
            <svg
              viewBox="0 0 360 560"
              className="absolute inset-0 w-full h-full filter drop-shadow-[0_25px_35px_rgba(0,0,0,0.7)] pointer-events-none"
              preserveAspectRatio="none"
            >
              <defs>
                {/* Subtle Leather/Plush Gradient */}
                <linearGradient id="scallopGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffc5d5" />
                  <stop offset="45%" stopColor="#FFAEC5" />
                  <stop offset="100%" stopColor="#f59ab4" />
                </linearGradient>
              </defs>

              {/* Main Solid Scalloped Silhouette (5 smooth outward arcs per side) */}
              <path
                d="M 70 20 Q 180 15 290 20 Q 310 20 310 55 A 45 45 0 0 1 310 145 A 45 45 0 0 1 310 235 A 45 45 0 0 1 310 325 A 45 45 0 0 1 310 415 A 45 45 0 0 1 310 505 Q 310 540 290 540 Q 180 545 70 540 Q 50 540 50 505 A 45 45 0 0 1 50 415 A 45 45 0 0 1 50 325 A 45 45 0 0 1 50 235 A 45 45 0 0 1 50 145 A 45 45 0 0 1 50 55 Q 50 20 70 20 Z"
                fill="url(#scallopGradient)"
                stroke="#e894aa"
                strokeWidth="1.5"
              />

              {/* Delicate Dashed Hand-Stitched Line (Designer Leather Detail) */}
              <path
                d="M 72 26 Q 180 21 288 26 Q 304 26 304 57 A 40 40 0 0 1 304 143 A 40 40 0 0 1 304 233 A 40 40 0 0 1 304 323 A 40 40 0 0 1 304 413 A 40 40 0 0 1 304 503 Q 304 534 288 534 Q 180 539 72 534 Q 56 534 56 503 A 40 40 0 0 1 56 413 A 40 40 0 0 1 56 323 A 40 40 0 0 1 56 233 A 40 40 0 0 1 56 143 A 40 40 0 0 1 56 57 Q 56 26 72 26 Z"
                fill="none"
                stroke="#d47993"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                opacity="0.8"
              />
            </svg>

            {/* ============================================================ */}
            {/* THE SMARTPHONE DEVICE MOCKUP (Centered Inside Frame)         */}
            {/* ============================================================ */}
            <div className="relative w-[235px] sm:w-[265px] h-[450px] sm:h-[495px] rounded-[34px] bg-[#121214] border-[5px] border-neutral-900 shadow-2xl overflow-hidden flex flex-col justify-between p-3.5 z-10">
              
              {/* Speaker / Camera Notch */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-4 bg-black rounded-full z-30 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-neutral-900 border border-neutral-800" />
              </div>

              {/* Top Phone Status Bar */}
              <div className="flex items-center justify-between text-[10px] font-mono font-bold text-neutral-400 pt-3 px-2 z-20">
                <span>12:54</span>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[9px] uppercase tracking-wider text-white">5G • LOSSLESS</span>
                </div>
              </div>

              {/* Mini App Header */}
              <div className="flex items-center justify-between px-2 pt-1 pb-1 border-b border-white/5">
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-md bg-[#FFAEC5] text-black font-black text-[10px] flex items-center justify-center">
                    s.
                  </span>
                  <span className="font-sans font-black text-xs text-white tracking-wider uppercase">
                    SONORA
                  </span>
                </div>
                <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-[#FFAEC5] border border-[#FFAEC5]/30">
                  MASTER
                </span>
              </div>

              {/* CARD SHOWCASE (Like the Black Klarna Card in the Reference Photo) */}
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 bg-neutral-900/90 shadow-xl group my-1">
                <img
                  src={activeTrack.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80"}
                  alt={activeTrack.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Gradient Vignette */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                {/* 24-bit Badge */}
                <div className="absolute top-2.5 left-2.5">
                  <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-bold bg-black/80 text-white border border-white/20">
                    24-BIT MASTER
                  </span>
                </div>

                {/* Floating Heart / Like */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLike();
                  }}
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/70 text-white hover:text-[#FFAEC5] transition-colors"
                >
                  <Heart className={`w-3.5 h-3.5 ${isLiked ? "fill-[#FFAEC5] text-[#FFAEC5]" : ""}`} />
                </button>

                {/* Overlaid Title & Artist */}
                <div className="absolute bottom-2.5 left-2.5 right-2.5">
                  <h4 className="font-sans font-bold text-xs text-white truncate">
                    {activeTrack.title}
                  </h4>
                  <p className="text-[10px] text-neutral-300 truncate">
                    {activeTrack.artistName}
                  </p>
                </div>
              </div>

              {/* REAL-TIME DANCING EQUALIZER VISUALIZER */}
              <div className="flex items-center justify-center gap-1 h-5 px-2 my-1">
                {[40, 75, 55, 90, 65, 85, 45, 95, 70, 60, 80, 50, 75, 40].map((h, i) => (
                  <motion.div
                    key={i}
                    animate={{
                      scaleY: isPlaying ? [0.25, h / 100, 0.35, 1, 0.3] : 0.2,
                    }}
                    transition={{
                      duration: 0.7 + (i % 5) * 0.15,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: i * 0.04,
                    }}
                    className="w-1 rounded-full bg-gradient-to-t from-[#FFAEC5] to-white origin-bottom"
                    style={{ height: "100%" }}
                  />
                ))}
              </div>

              {/* AUDIO SCRUBBER */}
              <div className="space-y-1 px-1">
                <div className="relative w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#FFAEC5] rounded-full transition-all duration-200"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[9px] font-mono text-neutral-400">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration || activeTrack.durationSeconds)}</span>
                </div>
              </div>

              {/* TACTILE AUDIO CONTROLS */}
              <div className="flex items-center justify-between px-2 pt-1 pb-1">
                <button
                  onClick={handlePrevTrack}
                  className="p-2 rounded-full text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  title="Previous Master"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                {/* Big Blush Pink Play/Pause Button */}
                <button
                  onClick={handlePlayToggle}
                  className="w-11 h-11 rounded-full bg-[#FFAEC5] text-black flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                  title={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5 fill-current" />
                  ) : (
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  onClick={handleNextTrack}
                  className="p-2 rounded-full text-neutral-400 hover:text-white transition-colors cursor-pointer"
                  title="Next Master"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              {/* MINI MOOD SELECTOR PILLS INSIDE PHONE */}
              <div className="grid grid-cols-4 gap-1 pt-1 border-t border-white/5">
                {[
                  { id: "mood-desi-lofi", label: "Lo-Fi" },
                  { id: "mood-punjabi-heat", label: "Punjabi" },
                  { id: "mood-sufi-romantic", label: "Sufi" },
                  { id: "mood-synthwave-drive", label: "Midnight" },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => handleQuickMood(m.id)}
                    className="py-1 rounded-md bg-neutral-900 hover:bg-[#FFAEC5]/20 text-[9px] font-mono font-bold text-neutral-300 hover:text-[#FFAEC5] border border-white/10 transition-colors"
                  >
                    {m.label}
                  </button>
                ))}
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

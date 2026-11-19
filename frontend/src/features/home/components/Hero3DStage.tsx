import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Play, Pause, Sparkles, Disc, Radio, ArrowRight, Volume2 } from "lucide-react";
import { TrackSummary, AudioQuality, RightsType } from "@sonora/contracts";
import { usePlayerStore } from "../../../stores/playerStore.js";
import { GoldButton } from "../../../components/common/GoldButton.js";
import { Link } from "react-router-dom";

export interface HeroSlide {
  track: TrackSummary;
  tagline: string;
  curatorNote: string;
  moodLabel: string;
  bloomColor: string; // Tailwind/CSS color
  badge: string;
}

const FEATURED_HERO_SLIDES: HeroSlide[] = [
  {
    track: {
      id: "BddP6PYo2gs",
      title: "Kesariya",
      artistId: "art-arijit-singh",
      artistName: "Arijit Singh & Pritam",
      albumTitle: "Brahmāstra: Part One – Shiva",
      coverUrl: "https://i.ytimg.com/vi/BddP6PYo2gs/hqdefault.jpg",
      audioUrl: "https://www.youtube.com/watch?v=BddP6PYo2gs",
      durationSeconds: 268,
      audioQuality: AudioQuality.LOSSLESS,
      licenseType: RightsType.EXCLUSIVE_LICENSE,
    },
    tagline: "The golden sonic hymn of modern Indian cinema",
    curatorNote: "Pritam's acoustic sitar weaves through Arijit Singh's soaring vocal master.",
    moodLabel: "Soulful Romantic Master",
    bloomColor: "rgba(198, 161, 91, 0.35)", // Antique Gold
    badge: "ARCHIVAL STUDIO MASTER",
  },
  {
    track: {
      id: "r_0Jj33qCX8",
      title: "Tauba Tauba",
      artistId: "art-karan-aujla",
      artistName: "Karan Aujla",
      albumTitle: "Bad Newz",
      coverUrl: "https://i.ytimg.com/vi/r_0Jj33qCX8/hqdefault.jpg",
      audioUrl: "https://www.youtube.com/watch?v=r_0Jj33qCX8",
      durationSeconds: 207,
      audioQuality: AudioQuality.HIGH,
      licenseType: RightsType.EXCLUSIVE_LICENSE,
    },
    tagline: "High-voltage swagger meets global Punjabi rhythms",
    curatorNote: "Heavy analog 808 sub-bass paired with sharp Punjabi lyricism.",
    moodLabel: "Punjabi High-Voltage",
    bloomColor: "rgba(224, 197, 139, 0.3)", // Champagne Gold
    badge: "GLOBAL TOP HIT",
  },
  {
    track: {
      id: "4NRXx6U8ABQ",
      title: "Blinding Lights",
      artistId: "art-the-weeknd",
      artistName: "The Weeknd",
      albumTitle: "After Hours",
      coverUrl: "https://i.ytimg.com/vi/4NRXx6U8ABQ/hqdefault.jpg",
      audioUrl: "https://www.youtube.com/watch?v=4NRXx6U8ABQ",
      durationSeconds: 200,
      audioQuality: AudioQuality.LOSSLESS,
      licenseType: RightsType.EXCLUSIVE_LICENSE,
    },
    tagline: "80s synth-wave nostalgia reimagined for the 21st century",
    curatorNote: "Analog synthesizer leads recorded with pure 24-bit headroom.",
    moodLabel: "Global Billboard Anthems",
    bloomColor: "rgba(168, 85, 247, 0.25)", // Velvet Violet Bloom
    badge: "LOSSLESS 24-BIT MASTER",
  },
  {
    track: {
      id: "ElZfdU54Cp8",
      title: "Apna Bana Le",
      artistId: "art-arijit-singh",
      artistName: "Arijit Singh & Sachin-Jigar",
      albumTitle: "Bhediya",
      coverUrl: "https://i.ytimg.com/vi/ElZfdU54Cp8/hqdefault.jpg",
      audioUrl: "https://www.youtube.com/watch?v=ElZfdU54Cp8",
      durationSeconds: 261,
      audioQuality: AudioQuality.HIGH,
      licenseType: RightsType.EXCLUSIVE_LICENSE,
    },
    tagline: "A delicate nocturnal ballad of timeless devotion",
    curatorNote: "Sachin-Jigar's intimate sarangi touches and heartfelt harmonies.",
    moodLabel: "Desi Midnight Acoustic",
    bloomColor: "rgba(198, 161, 91, 0.28)", // Warm Amber
    badge: "CURATOR EDITORIAL PICK",
  },
];

interface Hero3DStageProps {
  queueContext?: TrackSummary[];
}

export const Hero3DStage: React.FC<Hero3DStageProps> = ({ queueContext }) => {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isAutoPlayingSlide, setIsAutoPlayingSlide] = useState(true);
  const timerRef = useRef<any>(null);

  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayerStore();
  const activeSlide = FEATURED_HERO_SLIDES[activeSlideIndex];
  const isThisPlaying = currentTrack?.id === activeSlide.track.id && isPlaying;

  // 3D Mouse Parallax Tilt Values
  const stageRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 120 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(xPct);
    mouseY.set(yPct);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Auto-advance slides every 8 seconds unless user paused
  useEffect(() => {
    if (!isAutoPlayingSlide || isThisPlaying) return;
    timerRef.current = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % FEATURED_HERO_SLIDES.length);
    }, 8000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isAutoPlayingSlide, isThisPlaying]);

  const handleSelectSlide = (idx: number) => {
    setActiveSlideIndex(idx);
    setIsAutoPlayingSlide(false);
  };

  const handleHeroPlay = () => {
    if (currentTrack?.id === activeSlide.track.id) {
      togglePlay();
    } else {
      const fullQueue = queueContext && queueContext.length > 0 
        ? queueContext 
        : FEATURED_HERO_SLIDES.map((s) => s.track);
      playTrack(activeSlide.track, fullQueue);
    }
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative rounded-3xl overflow-hidden border border-gold-antique/25 bg-gradient-to-br from-obsidian-deep via-charcoal to-obsidian p-6 sm:p-10 lg:p-14 min-h-[520px] flex flex-col justify-between shadow-2xl transition-all duration-700"
      style={{
        boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.95), inset 0 1px 0 rgba(224, 197, 139, 0.2)",
      }}
    >
      {/* Dynamic Volumetric Ambient Bloom that shifts with each track */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSlide.track.id}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.65, scale: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="absolute -top-24 -right-24 w-[500px] h-[500px] rounded-full filter blur-[120px] pointer-events-none"
          style={{ background: activeSlide.bloomColor }}
        />
      </AnimatePresence>

      {/* Decorative Gold Kintsugi Hairline Accent */}
      <div className="absolute top-0 left-12 right-12 h-[1px] bg-gradient-to-r from-transparent via-gold-champagne/40 to-transparent pointer-events-none" />

      {/* Top Meta Bar */}
      <div className="relative z-20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-gold-antique animate-pulse" />
          <span className="font-pepita text-xl sm:text-2xl text-gold-champagne tracking-wide">
            A universe built around music
          </span>
        </div>

        {/* Studio Quality Tag */}
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-obsidian/80 backdrop-blur-md border border-gold-antique/30 text-[10px] font-mono tracking-widest text-gold-champagne uppercase">
            <Sparkles className="w-3 h-3 text-gold-antique" />
            {activeSlide.badge}
          </span>
        </div>
      </div>

      {/* Main Content Stage: Left Typography + Right 3D Levitating Vinyl */}
      <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center my-6">
        {/* Left Editorial Narrative */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.track.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bronze/70 border border-gold-antique/30 text-xs font-mono text-gold-champagne">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-champagne" />
                {activeSlide.moodLabel}
              </div>

              {/* Master Headline in Reporter Serif with Razor Cuts */}
              <h1 className="font-reporter text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-gold-warm leading-[1.05]">
                {activeSlide.track.title}
              </h1>

              {/* Artist Name & Tagline */}
              <div className="space-y-1">
                <p className="text-xl sm:text-2xl font-light text-gold-champagne">
                  {activeSlide.track.artistName}
                </p>
                <p className="text-xs sm:text-sm text-sonora-muted max-w-lg font-sans">
                  {activeSlide.curatorNote}
                </p>
              </div>

              {/* Master Audio Action Triggers */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={handleHeroPlay}
                  className="px-6 sm:px-8 py-3.5 rounded-full bg-gradient-to-r from-gold-antique to-gold-champagne text-obsidian font-semibold text-sm sm:text-base flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-gold hover:shadow-gold-lg"
                >
                  {isThisPlaying ? (
                    <>
                      <Pause className="w-5 h-5 fill-obsidian" />
                      <span>PAUSE MASTER</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5 fill-obsidian ml-0.5" />
                      <span>PLAY MASTER RECORDING</span>
                    </>
                  )}
                </button>

                <Link
                  to="/discover"
                  className="px-5 py-3.5 rounded-full bg-charcoal/80 hover:bg-bronze/60 border border-gold-antique/30 hover:border-gold-champagne text-gold-champagne text-sm flex items-center gap-2 transition-all group font-mono"
                >
                  <span>EXPLORE CATALOG</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right 3D Levitating Interactive Vinyl Stage */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <motion.div
            style={{
              rotateX,
              rotateY,
              transformStyle: "preserve-3d",
            }}
            className="relative w-64 sm:w-80 aspect-square cursor-pointer group select-none"
            onClick={handleHeroPlay}
          >
            {/* Spinning Physical Vinyl Disc Levitating Above the Sleeve */}
            <div
              className={`absolute top-0 right-0 w-[95%] h-[95%] rounded-full bg-gradient-to-tr from-[#080808] via-[#1a1a1a] to-[#0d0d0d] border-2 border-black/80 shadow-2xl flex items-center justify-center transition-all duration-700 ease-out z-0 ${
                isThisPlaying
                  ? "translate-x-14 -translate-y-8 rotate-180 animate-[spin_8s_linear_infinite]"
                  : "translate-x-8 -translate-y-4 group-hover:translate-x-16 group-hover:-translate-y-8 group-hover:rotate-45"
              }`}
              style={{
                boxShadow: "0 25px 40px rgba(0,0,0,0.9), inset 0 0 0 2px rgba(255,255,255,0.08), inset 0 0 0 8px rgba(0,0,0,0.9), inset 0 0 0 11px rgba(255,255,255,0.04), inset 0 0 0 18px rgba(0,0,0,0.9)",
              }}
            >
              {/* Vinyl Golden Center Label */}
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-gold-antique via-gold-champagne to-bronze flex flex-col items-center justify-center border-2 border-obsidian shadow-inner">
                <span className="font-editorial text-[7px] font-bold text-obsidian uppercase tracking-widest">
                  SONORA
                </span>
                <div className="w-3.5 h-3.5 rounded-full bg-obsidian border border-black" />
                <span className="font-mono text-[5px] text-obsidian tracking-tighter">
                  33⅓ RPM
                </span>
              </div>
            </div>

            {/* Album Sleeve in Foreground */}
            <div
              className="relative z-10 w-full h-full rounded-2xl overflow-hidden border border-gold-antique/30 shadow-2xl bg-charcoal transform-gpu"
              style={{
                boxShadow: "0 20px 40px -10px rgba(0, 0, 0, 0.9), 0 0 30px -5px rgba(198, 161, 91, 0.2)",
              }}
            >
              <img
                src={activeSlide.track.coverUrl}
                alt={activeSlide.track.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />

              {/* Glass Glare Overlay */}
              <div className="absolute inset-0 bg-gradient-to-tr from-obsidian/60 via-transparent to-white/10 pointer-events-none" />

              {/* Floating Studio Seal */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between p-2.5 rounded-xl bg-black/60 backdrop-blur-md border border-gold-antique/20 text-xs">
                <div className="flex items-center gap-2">
                  <Disc className={`w-4 h-4 text-gold-champagne ${isThisPlaying ? "animate-spin" : ""}`} />
                  <span className="font-mono text-[11px] text-gold-warm">Master Audio Fidelity</span>
                </div>
                <span className="font-mono text-[10px] text-gold-antique font-semibold">24-BIT</span>
              </div>

              {/* Play Trigger Overlay */}
              <div className={`absolute inset-0 bg-black/30 flex items-center justify-center transition-opacity duration-300 ${
                isThisPlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              }`}>
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-gold-antique to-gold-champagne flex items-center justify-center text-obsidian shadow-gold-lg transform group-hover:scale-110 transition-transform">
                  {isThisPlaying ? (
                    <Pause className="w-7 h-7 fill-obsidian" />
                  ) : (
                    <Play className="w-7 h-7 fill-obsidian ml-1" />
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Stage Footer: Slide Selector + Live Soundwave Indicator */}
      <div className="relative z-20 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-gold-fracture/40">
        {/* Slide Selector Buttons (01, 02, 03, 04) with Active Indicator */}
        <div className="flex items-center gap-3">
          {FEATURED_HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.track.id}
              onClick={() => handleSelectSlide(idx)}
              className={`group flex items-center gap-2 py-1.5 px-3 rounded-full text-xs font-mono transition-all ${
                activeSlideIndex === idx
                  ? "bg-bronze border border-gold-antique text-gold-champagne shadow-sm"
                  : "text-sonora-muted hover:text-gold-warm border border-white/5 hover:border-gold-antique/30"
              }`}
            >
              <span className="text-[10px] font-bold">{(idx + 1).toString().padStart(2, "0")}</span>
              <span className="hidden md:inline font-sans text-xs truncate max-w-[100px]">
                {slide.track.title}
              </span>
            </button>
          ))}
        </div>

        {/* Live Audio Telemetry Badge */}
        <div className="flex items-center gap-2 text-xs font-mono text-sonora-muted">
          <Volume2 className="w-3.5 h-3.5 text-gold-antique" />
          <span>Lossless Stream • 320 KBPS AAC / FLAC</span>
        </div>
      </div>
    </div>
  );
};


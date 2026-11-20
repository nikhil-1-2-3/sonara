import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, 
  Pause, 
  Dices, 
  Sparkles, 
  Disc, 
  Volume2, 
  Heart,
  Radio,
  Sliders,
  Flame
} from "lucide-react";
import { TrackSummary, AudioQuality, RightsType } from "@sonora/contracts";
import { usePlayerStore } from "../../../stores/playerStore.js";
import { api } from "../../../services/api.js";

export const FAMOUS_MASTER_HITS: TrackSummary[] = [
  {
    id: "BddP6PYo2gs", // Kesariya - Brahmastra
    title: "Kesariya",
    durationSeconds: 268,
    artistId: "art-arijit-singh",
    artistName: "Arijit Singh & Pritam",
    albumTitle: "Brahmāstra: Part One – Shiva",
    coverUrl: "https://i.ytimg.com/vi/BddP6PYo2gs/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=BddP6PYo2gs",
    audioQuality: AudioQuality.LOSSLESS,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "LK7-_dgAVQE", // Tauba Tauba - Bad Newz
    title: "Tauba Tauba",
    durationSeconds: 222,
    artistId: "art-karan-aujla",
    artistName: "Karan Aujla",
    albumTitle: "Bad Newz",
    coverUrl: "https://i.ytimg.com/vi/LK7-_dgAVQE/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=LK7-_dgAVQE",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "ElZfdU54Cp8", // Apna Bana Le - Bhediya
    title: "Apna Bana Le",
    durationSeconds: 261,
    artistId: "art-arijit-singh",
    artistName: "Arijit Singh & Sachin-Jigar",
    albumTitle: "Bhediya",
    coverUrl: "https://i.ytimg.com/vi/ElZfdU54Cp8/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=ElZfdU54Cp8",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "4NRXx6U8ABQ", // Blinding Lights - The Weeknd
    title: "Blinding Lights",
    durationSeconds: 263,
    artistId: "art-the-weeknd",
    artistName: "The Weeknd",
    albumTitle: "After Hours",
    coverUrl: "https://i.ytimg.com/vi/4NRXx6U8ABQ/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=4NRXx6U8ABQ",
    audioQuality: AudioQuality.LOSSLESS,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "Umqb9KENgmk", // Tum Hi Ho - Aashiqui 2
    title: "Tum Hi Ho",
    durationSeconds: 268,
    artistId: "art-arijit-singh",
    artistName: "Arijit Singh",
    albumTitle: "Aashiqui 2",
    coverUrl: "https://i.ytimg.com/vi/Umqb9KENgmk/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=Umqb9KENgmk",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "mH_LFkWxpI0", // Lover - Diljit Dosanjh
    title: "Lover",
    durationSeconds: 188,
    artistId: "art-diljit-dosanjh",
    artistName: "Diljit Dosanjh",
    albumTitle: "MoonChild Era",
    coverUrl: "https://i.ytimg.com/vi/mH_LFkWxpI0/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=mH_LFkWxpI0",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "C9OmyNRyz4E", // 295 - Sidhu Moose Wala
    title: "295",
    durationSeconds: 357,
    artistId: "art-sidhu-moose-wala",
    artistName: "Sidhu Moose Wala",
    albumTitle: "Moosetape",
    coverUrl: "https://i.ytimg.com/vi/C9OmyNRyz4E/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=C9OmyNRyz4E",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "34Na4j8AVgA", // Starboy - The Weeknd
    title: "Starboy",
    durationSeconds: 274,
    artistId: "art-the-weeknd",
    artistName: "The Weeknd ft. Daft Punk",
    albumTitle: "Starboy",
    coverUrl: "https://i.ytimg.com/vi/34Na4j8AVgA/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=34Na4j8AVgA",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "GWNrPJyRTcA", // Chuttamalle - Devara
    title: "Chuttamalle",
    durationSeconds: 217,
    artistId: "art-shilpa-rao",
    artistName: "Shilpa Rao & Anirudh",
    albumTitle: "Devara",
    coverUrl: "https://i.ytimg.com/vi/GWNrPJyRTcA/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=GWNrPJyRTcA",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "iAIBF2ngbWY", // Pehle Bhi Main - Animal
    title: "Pehle Bhi Main",
    durationSeconds: 249,
    artistId: "art-vishal-mishra",
    artistName: "Vishal Mishra & Raj Shekhar",
    albumTitle: "Animal",
    coverUrl: "https://i.ytimg.com/vi/iAIBF2ngbWY/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=iAIBF2ngbWY",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "VuG7ge_8I2Y", // Maan Meri Jaan - King
    title: "Maan Meri Jaan",
    durationSeconds: 259,
    artistId: "art-king",
    artistName: "King",
    albumTitle: "Champagne Talk",
    coverUrl: "https://i.ytimg.com/vi/VuG7ge_8I2Y/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=VuG7ge_8I2Y",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "yH7eDWTH5iM", // Illuminati - Aavesham
    title: "Illuminati",
    durationSeconds: 216,
    artistId: "art-sushin-shyam",
    artistName: "Sushin Shyam & Dabzee",
    albumTitle: "Aavesham",
    coverUrl: "https://i.ytimg.com/vi/yH7eDWTH5iM/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=yH7eDWTH5iM",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "KgdBrGHviv4", // Kahani Suno 2.0 - Kaifi Khalil
    title: "Kahani Suno 2.0",
    durationSeconds: 172,
    artistId: "art-kaifi-khalil",
    artistName: "Kaifi Khalil",
    albumTitle: "Kahani Suno 2.0",
    coverUrl: "https://i.ytimg.com/vi/KgdBrGHviv4/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=KgdBrGHviv4",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "RLzC55ai0eo", // Heeriye - Jasleen Royal & Arijit Singh
    title: "Heeriye",
    durationSeconds: 199,
    artistId: "art-jasleen-royal",
    artistName: "Jasleen Royal ft. Arijit Singh",
    albumTitle: "Heeriye",
    coverUrl: "https://i.ytimg.com/vi/RLzC55ai0eo/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=RLzC55ai0eo",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "Etkd-07gnxM", // O Maahi - Dunki
    title: "O Maahi",
    durationSeconds: 246,
    artistId: "art-arijit-singh",
    artistName: "Arijit Singh & Pritam",
    albumTitle: "Dunki",
    coverUrl: "https://i.ytimg.com/vi/Etkd-07gnxM/hq720.jpg",
    audioUrl: "https://www.youtube.com/watch?v=Etkd-07gnxM",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
];

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export const VinylTurntableHero: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    togglePlay,
    playTrack,
    seek,
  } = usePlayerStore();

  const [isLiked, setIsLiked] = useState(false);
  const [spinDegree, setSpinDegree] = useState(0);

  const activeTrack = currentTrack || FAMOUS_MASTER_HITS[0];

  // Rotate vinyl disc smoothly during playback
  useEffect(() => {
    let animFrame: number;
    if (isPlaying) {
      const step = () => {
        setSpinDegree((prev) => (prev + 0.8) % 360);
        animFrame = requestAnimationFrame(step);
      };
      animFrame = requestAnimationFrame(step);
    }
    return () => cancelAnimationFrame(animFrame);
  }, [isPlaying]);

  const handleDiscClick = () => {
    togglePlay();
  };

  const handleSpinRandom = () => {
    // Pick another famous song from verified genuine studio recordings
    const remaining = FAMOUS_MASTER_HITS.filter((t) => t.id !== activeTrack.id);
    const randomPick = remaining[Math.floor(Math.random() * remaining.length)];
    if (randomPick) {
      playTrack(randomPick, FAMOUS_MASTER_HITS);
    }
  };

  const handleLike = async () => {
    try {
      const res = await api.toggleLike(activeTrack.id);
      setIsLiked(res.isLiked);
    } catch {
      setIsLiked(!isLiked);
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="relative w-full min-h-[580px] lg:min-h-[660px] flex items-center justify-center select-none overflow-hidden pt-4 pb-8">
      {/* 1. Atmospheric Volumetric Glow - Deep Ambient Halo behind Disc and Stage */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Pulsing Liquid Gold Sound Aurora */}
        <div
          className={`absolute top-1/2 right-[10%] -translate-y-1/2 w-[550px] lg:w-[750px] h-[550px] lg:h-[750px] rounded-full filter blur-[150px] transition-all duration-1000 ${
            isPlaying ? "opacity-70 scale-105" : "opacity-30 scale-90"
          }`}
          style={{
            background: isPlaying
              ? "radial-gradient(circle, rgba(224, 197, 139, 0.4) 0%, rgba(198, 161, 91, 0.2) 40%, rgba(41, 33, 23, 0.1) 70%, transparent 80%)"
              : "radial-gradient(circle, rgba(198, 161, 91, 0.2) 0%, transparent 70%)",
          }}
        />

        {/* Ambient Deep Smoked Bronze Glow on Left */}
        <div className="absolute top-1/4 -left-20 w-[450px] h-[450px] rounded-full bg-bronze/35 filter blur-[140px] opacity-40" />

        {/* Floating Subtle Ambient Particles */}
        <div className="absolute inset-0 bg-[radial-gradient(#C6A15B_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.06]" />
      </div>

      {/* 2. Seamless Borderless Stage Layout */}
      <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        
        {/* LEFT COLUMN: Editorial Master Typography & Glass Acoustic Console */}
        <div className="lg:col-span-7 space-y-6 text-left">
          
          {/* Poetic Subheading & Audio Engine Status */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ccff00]/10 backdrop-blur-xl border border-[#ccff00]/40 shadow-[0_0_20px_rgba(204,255,0,0.25)] text-[10px] font-mono font-bold tracking-widest text-[#ccff00] uppercase">
              <span className={`w-2 h-2 rounded-full ${isPlaying ? "bg-[#ccff00] animate-ping" : "bg-[#a3e635]/60"}`} />
              <Sparkles className="w-3 h-3 text-[#ccff00]" />
              <span>SONORA ARCHIVAL MASTER • 24-BIT LOSSLESS</span>
            </div>

            <span className="font-pepita text-xl sm:text-2xl text-[#a3e635] tracking-wide hidden sm:inline drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              A universe sculpted from sound
            </span>
          </div>

          {/* Grand Master Title in Reporter Chisel Serif */}
          <div className="space-y-2">
            <h1 className="font-reporter text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.04] text-white">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#ccff00] via-[#a3e635] to-[#4ade80] drop-shadow-[0_4px_20px_rgba(204,255,0,0.3)]">
                {activeTrack.title}
              </span>
            </h1>

            <p className="text-xl sm:text-2xl font-light text-[#f0fdf4] font-sans tracking-wide">
              {activeTrack.artistName}
            </p>

            {activeTrack.albumTitle && (
              <p className="text-xs font-mono text-[#a3e635]/80 tracking-widest uppercase pt-1">
                Archival Record • {activeTrack.albumTitle}
              </p>
            )}
          </div>

          {/* 3. Frosted Glass Acoustic Console (Glassmorphism Effect Panel) */}
          <div className="relative p-5 sm:p-6 rounded-3xl backdrop-blur-2xl bg-white/[0.025] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.7)] max-w-xl space-y-5">
            {/* Ambient Glass Highlight Line */}
            <div className="absolute top-0 left-8 right-8 h-[1px] bg-gradient-to-r from-transparent via-[#ccff00]/50 to-transparent pointer-events-none" />

            {/* Scrubber Progress Bar */}
            <div className="space-y-2">
              <div
                className="relative w-full h-2 bg-obsidian/90 rounded-full cursor-pointer group shadow-inner"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickX = e.clientX - rect.left;
                  const ratio = Math.max(0, Math.min(1, clickX / rect.width));
                  seek(ratio * duration);
                }}
              >
                <div
                  className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#84cc16] via-[#ccff00] to-[#4ade80] rounded-full transition-all shadow-[0_0_12px_rgba(204,255,0,0.5)]"
                  style={{ width: `${progressPercent}%` }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#ccff00] border-2 border-obsidian shadow-[0_0_10px_#ccff00] opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ left: `calc(${progressPercent}% - 8px)` }}
                />
              </div>

              <div className="flex justify-between text-xs font-mono text-sonora-muted/90">
                <span>{formatTime(currentTime)}</span>
                <span className="text-[#a3e635]/90 font-medium">
                  {isPlaying ? "LIVE ANALOG TURNTABLE ENGAGED" : "TURNTABLE READY"}
                </span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Tactile Controls Ribbon */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              {/* Primary Stream Master Pill with Neon Yellow-Green Gradient */}
              <button
                onClick={handleDiscClick}
                className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#ccff00] via-[#a3e635] to-[#ccff00] text-obsidian font-bold text-sm sm:text-base flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-[0_0_25px_rgba(204,255,0,0.4)] hover:shadow-[0_0_35px_rgba(204,255,0,0.6)] cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-5 h-5 fill-obsidian text-obsidian" />
                    <span>PAUSE MASTER</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-obsidian text-obsidian ml-0.5" />
                    <span>STREAM MASTER</span>
                  </>
                )}
              </button>

              {/* "Spin Random Master" Dice Button */}
              <button
                onClick={handleSpinRandom}
                className="px-5 py-3.5 rounded-full bg-charcoal/80 hover:bg-[#182012] border border-[#a3e635]/40 hover:border-[#ccff00] text-[#ccff00] text-xs sm:text-sm font-mono font-medium flex items-center gap-2.5 transition-all shadow-md group cursor-pointer"
                title="Spin a Random Famous Master Recording"
              >
                <Dices className="w-4 h-4 text-[#ccff00] group-hover:rotate-180 transition-transform duration-500" />
                <span>SPIN RANDOM MASTER</span>
              </button>

              {/* Heart / Library Favorite Button */}
              <button
                onClick={handleLike}
                className={`p-3.5 rounded-full border transition-all cursor-pointer ${
                  isLiked 
                    ? "bg-[#ccff00]/20 border-[#ccff00] text-[#ccff00] shadow-[0_0_15px_rgba(204,255,0,0.4)]" 
                    : "bg-charcoal/60 border-white/10 text-sonora-muted hover:text-[#ccff00] hover:border-[#ccff00]/40"
                }`}
                title="Save to Library"
              >
                <Heart className={`w-4 h-4 ${isLiked ? "fill-[#ccff00]" : ""}`} />
              </button>
            </div>

            {/* Dynamic Glass Equalizer Frequency Visualizer with Neon Yellow-Green Gradient */}
            <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
              <div className="flex items-end gap-1 h-7">
                {[35, 75, 45, 90, 60, 30, 85, 40, 70, 95, 50, 30, 80, 55, 65, 90, 45, 75, 60, 85].map((h, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-full transition-all duration-300 ${
                      isPlaying 
                        ? "bg-gradient-to-t from-[#84cc16] to-[#ccff00] shadow-[0_0_10px_rgba(204,255,0,0.5)]" 
                        : "bg-[#a3e635]/20 h-1.5"
                    }`}
                    style={{
                      height: isPlaying ? `${Math.max(12, h * (0.6 + 0.4 * Math.sin((currentTime * 4) + i)))}%` : "4px",
                      transitionDelay: `${(i % 4) * 40}ms`,
                    }}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2 text-[11px] font-mono text-sonora-muted/80">
                <span className="w-1.5 h-1.5 rounded-full bg-[#ccff00] animate-pulse" />
                <span className="text-[#a3e635]">Lossless 320kbps • Genuine Studio Master</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: The Magnificent Circular Vinyl Turntable Disc */}
        <div className="lg:col-span-5 flex items-center justify-center relative">
          <div className="relative w-80 sm:w-96 lg:w-[440px] aspect-square flex items-center justify-center">
            
            {/* Turntable Platter Deck with Brushed Gold Metallic Rim & Acrylic Edge */}
            <div
              className="absolute inset-0 rounded-full border-4 border-gold-antique/30 bg-gradient-to-b from-[#181614] via-[#0d0c0a] to-black shadow-[0_30px_80px_rgba(0,0,0,0.95)]"
              style={{
                boxShadow: "0 35px 70px -10px rgba(0,0,0,0.95), inset 0 0 50px rgba(0,0,0,0.9)",
              }}
            />

            {/* Outer Subtle Glass Halo Rim */}
            <div className="absolute inset-[-8px] rounded-full border border-gold-antique/15 pointer-events-none" />

            {/* The Master Physical Vinyl Record LP */}
            <motion.div
              onClick={handleDiscClick}
              style={{ transform: `rotate(${spinDegree}deg)` }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="relative w-[88%] h-[88%] rounded-full cursor-pointer group flex items-center justify-center transition-shadow duration-300 z-10"
            >
              {/* Concentric Vinyl Grooves with Realistic Refractive CSS */}
              <div
                className="w-full h-full rounded-full border-2 border-black/95 flex items-center justify-center relative overflow-hidden"
                style={{
                  background: "radial-gradient(circle, #0a0a0a 0%, #161616 20%, #0d0d0d 35%, #181818 55%, #080808 75%, #030303 100%)",
                  boxShadow: `
                    0 25px 60px rgba(0,0,0,0.95),
                    inset 0 0 0 2px rgba(255,255,255,0.08),
                    inset 0 0 0 8px rgba(0,0,0,0.9),
                    inset 0 0 0 12px rgba(255,255,255,0.03),
                    inset 0 0 0 24px rgba(0,0,0,0.9),
                    inset 0 0 0 28px rgba(255,255,255,0.03),
                    inset 0 0 0 44px rgba(0,0,0,0.9),
                    inset 0 0 0 48px rgba(255,255,255,0.03),
                    inset 0 0 0 68px rgba(0,0,0,0.9),
                    inset 0 0 0 72px rgba(255,255,255,0.03),
                    inset 0 0 0 92px rgba(0,0,0,0.9)
                  `,
                }}
              >
                {/* Dynamic Anisotropic Light Sheen sweeping across the record */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-25"
                  style={{
                    background: "conic-gradient(from 45deg, transparent 0deg, rgba(255,255,255,0.12) 40deg, transparent 80deg, transparent 180deg, rgba(255,255,255,0.12) 220deg, transparent 260deg)",
                  }}
                />

                {/* Center Golden Label Hub with Album Art and Spindle */}
                <div
                  className="relative w-32 sm:w-40 h-32 sm:h-40 rounded-full overflow-hidden border-4 border-gold-antique/70 shadow-2xl flex items-center justify-center bg-obsidian z-20"
                >
                  <img
                    src={activeTrack.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80"}
                    alt={activeTrack.title}
                    className="w-full h-full object-cover filter brightness-95 contrast-105"
                  />
                  {/* Subtle Vignette on Hub */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

                  {/* Golden Center Label Ring */}
                  <div className="absolute inset-0 m-auto w-14 sm:w-16 h-14 sm:h-16 rounded-full border border-gold-champagne/70 bg-obsidian/80 backdrop-blur-md flex flex-col items-center justify-center shadow-lg">
                    <span className="font-reporter text-[7px] sm:text-[8px] font-bold text-gold-champagne uppercase tracking-widest">
                      SONORA
                    </span>
                    {/* Brass Center Spindle Hole */}
                    <div className="w-3.5 sm:w-4 h-3.5 sm:h-4 rounded-full bg-gradient-to-tr from-gold-antique to-gold-champagne border border-black shadow-inner flex items-center justify-center my-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-obsidian" />
                    </div>
                    <span className="font-mono text-[5px] sm:text-[6px] text-gold-warm tracking-tighter">
                      33⅓ RPM
                    </span>
                  </div>
                </div>
              </div>

              {/* Hover Center Overlay */}
              <div className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-black/60 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-30 shadow-2xl border border-gold-antique/40">
                {isPlaying ? (
                  <Pause className="w-7 h-7 fill-gold-champagne text-gold-champagne" />
                ) : (
                  <Play className="w-7 h-7 fill-gold-champagne text-gold-champagne ml-0.5" />
                )}
              </div>
            </motion.div>

            {/* Realistic Golden Tonearm & Stylus Needle */}
            <div
              className={`absolute top-2 right-2 sm:right-4 w-24 sm:w-32 h-48 sm:h-64 pointer-events-none transition-transform duration-700 ease-out origin-top-right z-30 ${
                isPlaying 
                  ? "rotate-[26deg] translate-x-1" 
                  : "rotate-0 translate-x-0"
              }`}
            >
              {/* Tonearm Pivot Base */}
              <div className="absolute top-0 right-0 w-9 h-9 rounded-full bg-gradient-to-br from-gold-antique via-gold-champagne to-bronze border-2 border-black/80 shadow-2xl flex items-center justify-center">
                <div className="w-4 h-4 rounded-full bg-obsidian border border-gold-antique/50" />
              </div>
              {/* Metallic Stylus Arm */}
              <div className="absolute top-4 right-4 w-1.5 h-40 sm:h-52 bg-gradient-to-b from-gold-champagne via-gold-antique to-[#3a2f22] rounded-full shadow-lg transform -rotate-6 origin-top" />
              {/* Cartridge & Needle Head with Glowing Stylus Light */}
              <div className="absolute bottom-2 left-2 sm:left-4 w-5 h-7 rounded bg-black border border-gold-antique shadow-2xl flex flex-col items-center justify-center">
                <div className={`w-1 h-2 rounded-full ${isPlaying ? "bg-gold-champagne shadow-[0_0_8px_#E0C58B]" : "bg-gold-antique/40"}`} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, 
  Pause, 
  Dices, 
  Sparkles, 
  Disc, 
  Volume2, 
  SkipForward, 
  SkipBack, 
  Radio, 
  Heart 
} from "lucide-react";
import { TrackSummary, AudioQuality, RightsType } from "@sonora/contracts";
import { usePlayerStore } from "../../../stores/playerStore.js";
import { api } from "../../../services/api.js";

const FAMOUS_MASTER_HITS: TrackSummary[] = [
  {
    id: "BddP6PYo2gs", // Kesariya - Brahmastra
    title: "Kesariya",
    durationSeconds: 268,
    artistId: "art-arijit-singh",
    artistName: "Arijit Singh & Pritam",
    albumTitle: "Brahmāstra: Part One – Shiva",
    coverUrl: "https://i.ytimg.com/vi/BddP6PYo2gs/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=BddP6PYo2gs",
    audioQuality: AudioQuality.LOSSLESS,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "r_0Jj33qCX8", // Tauba Tauba - Bad Newz
    title: "Tauba Tauba",
    durationSeconds: 207,
    artistId: "art-karan-aujla",
    artistName: "Karan Aujla",
    albumTitle: "Bad Newz",
    coverUrl: "https://i.ytimg.com/vi/r_0Jj33qCX8/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=r_0Jj33qCX8",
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
    coverUrl: "https://i.ytimg.com/vi/ElZfdU54Cp8/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=ElZfdU54Cp8",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "4NRXx6U8ABQ", // Blinding Lights - The Weeknd
    title: "Blinding Lights",
    durationSeconds: 200,
    artistId: "art-the-weeknd",
    artistName: "The Weeknd",
    albumTitle: "After Hours",
    coverUrl: "https://i.ytimg.com/vi/4NRXx6U8ABQ/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=4NRXx6U8ABQ",
    audioQuality: AudioQuality.LOSSLESS,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "IJq0ywgH7Gk", // Tum Hi Ho - Aashiqui 2
    title: "Tum Hi Ho",
    durationSeconds: 262,
    artistId: "art-arijit-singh",
    artistName: "Arijit Singh",
    albumTitle: "Aashiqui 2",
    coverUrl: "https://i.ytimg.com/vi/IJq0ywgH7Gk/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=IJq0ywgH7Gk",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "cl0a3i2wFcc", // Lover - Diljit Dosanjh
    title: "Lover",
    durationSeconds: 195,
    artistId: "art-diljit-dosanjh",
    artistName: "Diljit Dosanjh",
    albumTitle: "MoonChild Era",
    coverUrl: "https://i.ytimg.com/vi/cl0a3i2wFcc/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=cl0a3i2wFcc",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "n_FCrCQ6-9U", // 295 - Sidhu Moose Wala
    title: "295",
    durationSeconds: 270,
    artistId: "art-sidhu-moose-wala",
    artistName: "Sidhu Moose Wala",
    albumTitle: "Moosetape",
    coverUrl: "https://i.ytimg.com/vi/n_FCrCQ6-9U/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=n_FCrCQ6-9U",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "D-YDEusLEW8", // Starboy - The Weeknd
    title: "Starboy",
    durationSeconds: 230,
    artistId: "art-the-weeknd",
    artistName: "The Weeknd ft. Daft Punk",
    albumTitle: "Starboy",
    coverUrl: "https://i.ytimg.com/vi/D-YDEusLEW8/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=D-YDEusLEW8",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "gvyUuxdRdR4", // Pehle Bhi Main - Animal
    title: "Pehle Bhi Main",
    durationSeconds: 250,
    artistId: "art-vishal-mishra",
    artistName: "Vishal Mishra & Raj Shekhar",
    albumTitle: "Animal",
    coverUrl: "https://i.ytimg.com/vi/gvyUuxdRdR4/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=gvyUuxdRdR4",
    audioQuality: AudioQuality.HIGH,
    licenseType: RightsType.EXCLUSIVE_LICENSE,
  },
  {
    id: "vxT8u6Y4q5U", // Chuttamalle - Devara
    title: "Chuttamalle",
    durationSeconds: 220,
    artistId: "art-shilpa-rao",
    artistName: "Shilpa Rao & Anirudh",
    albumTitle: "Devara",
    coverUrl: "https://i.ytimg.com/vi/vxT8u6Y4q5U/hqdefault.jpg",
    audioUrl: "https://www.youtube.com/watch?v=vxT8u6Y4q5U",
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
    nextTrack,
    prevTrack,
    seek,
  } = usePlayerStore();

  const [isLiked, setIsLiked] = useState(false);
  const [spinDegree, setSpinDegree] = useState(0);

  const activeTrack = currentTrack || FAMOUS_MASTER_HITS[0];

  // Rotate disc continuously when playing
  useEffect(() => {
    let animFrame: number;
    if (isPlaying) {
      const step = () => {
        setSpinDegree((prev) => (prev + 0.75) % 360);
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
    // Pick another famous song different from current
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
    <div className="relative w-full min-h-[580px] lg:min-h-[640px] flex items-center justify-center select-none overflow-hidden rounded-3xl border border-gold-antique/25 shadow-2xl p-6 sm:p-10 lg:p-14">
      {/* 1. Volumetric Glassmorphic Aurora Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-obsidian-deep via-[#12100d] to-obsidian pointer-events-none" />

      {/* Dynamic Ambient Fluid Light Aura that shifts with track */}
      <div
        className={`absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full filter blur-[140px] pointer-events-none transition-all duration-1000 ${
          isPlaying ? "opacity-60 scale-105" : "opacity-35 scale-95"
        }`}
        style={{
          background: isPlaying 
            ? "radial-gradient(circle, rgba(224, 197, 139, 0.45) 0%, rgba(198, 161, 91, 0.2) 50%, transparent 80%)"
            : "radial-gradient(circle, rgba(198, 161, 91, 0.25) 0%, transparent 70%)",
        }}
      />
      <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full bg-bronze/30 filter blur-[130px] pointer-events-none opacity-40" />

      {/* Floating Kintsugi Gold Fracture Hairline */}
      <div className="absolute top-0 left-16 right-16 h-[1px] bg-gradient-to-r from-transparent via-gold-champagne/40 to-transparent pointer-events-none" />

      {/* 2. Frosted Glass Acoustic Console Structure */}
      <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
        {/* LEFT COLUMN: Poetic Editorial Typography & Tactile Controls */}
        <div className="lg:col-span-6 space-y-6 text-left">
          {/* Poetic Subheading in Pepita Script */}
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-gold-antique animate-pulse" />
            <span className="font-pepita text-2xl sm:text-3xl text-gold-champagne tracking-wide">
              A universe built around music
            </span>
          </div>

          {/* Master Song Title in Reporter Display Serif */}
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bronze/80 border border-gold-antique/30 text-[10px] font-mono tracking-widest text-gold-champagne uppercase">
              <Sparkles className="w-3 h-3 text-gold-antique" />
              ARCHIVAL 24-BIT STUDIO MASTER
            </span>

            <h1 className="font-reporter text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-gold-warm leading-[1.05]">
              {activeTrack.title}
            </h1>

            <p className="text-xl sm:text-2xl text-gold-champagne/90 font-light font-sans">
              {activeTrack.artistName}
            </p>

            {activeTrack.albumTitle && (
              <p className="text-xs font-mono text-sonora-muted/80 tracking-wider uppercase">
                Album • {activeTrack.albumTitle}
              </p>
            )}
          </div>

          {/* Dynamic Audio Progress Bar */}
          <div className="space-y-1.5 max-w-lg pt-2">
            <div
              className="relative w-full h-1.5 bg-obsidian rounded-full cursor-pointer group"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const ratio = clickX / rect.width;
                seek(ratio * duration);
              }}
            >
              <div
                className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-gold-antique to-gold-champagne rounded-full transition-all"
                style={{ width: `${progressPercent}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-gold-warm shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ left: `calc(${progressPercent}% - 7px)` }}
              />
            </div>

            <div className="flex justify-between text-xs font-mono text-sonora-muted">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Primary Action Controls */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            {/* Play/Pause Button */}
            <button
              onClick={handleDiscClick}
              className="px-8 py-3.5 rounded-full bg-gradient-to-r from-gold-antique via-gold-champagne to-gold-antique text-obsidian font-semibold text-sm sm:text-base flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-gold hover:shadow-gold-lg"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-5 h-5 fill-obsidian" />
                  <span>PAUSE MASTER</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-obsidian ml-0.5" />
                  <span>STREAM MASTER</span>
                </>
              )}
            </button>

            {/* "Spin Random Master" Dice Button */}
            <button
              onClick={handleSpinRandom}
              className="px-5 py-3.5 rounded-full bg-charcoal/90 hover:bg-bronze/70 border border-gold-antique/30 hover:border-gold-champagne text-gold-champagne text-xs sm:text-sm font-mono flex items-center gap-2.5 transition-all shadow-md group"
              title="Spin a Random Famous Master Recording"
            >
              <Dices className="w-4 h-4 text-gold-antique group-hover:rotate-180 transition-transform duration-500" />
              <span>SPIN RANDOM MASTER</span>
            </button>

            {/* Like Button */}
            <button
              onClick={handleLike}
              className={`p-3 rounded-full border border-gold-antique/20 hover:border-gold-antique/50 transition-all ${
                isLiked ? "bg-bronze text-gold-antique" : "bg-charcoal/60 text-sonora-muted hover:text-gold-warm"
              }`}
              title="Save to Library"
            >
              <Heart className={`w-4 h-4 ${isLiked ? "fill-gold-antique" : ""}`} />
            </button>
          </div>

          {/* Live Playing Waveform Indicator */}
          <div className="flex items-center gap-3 pt-2">
            <div className="flex items-end gap-1 h-6">
              {[40, 75, 20, 90, 60, 30, 85, 45, 70, 95, 55, 35, 80, 50].map((h, i) => (
                <span
                  key={i}
                  className={`w-1 rounded-full transition-all duration-300 ${
                    isPlaying 
                      ? "bg-gradient-to-t from-gold-antique to-gold-champagne animate-pulse" 
                      : "bg-gold-antique/20 h-2"
                  }`}
                  style={{
                    height: isPlaying ? `${h}%` : "4px",
                    animationDelay: `${(i % 5) * 150}ms`,
                  }}
                />
              ))}
            </div>
            <span className="text-[11px] font-mono text-sonora-muted/80">
              {isPlaying ? "Lossless Stream Engaged • 0.00ms Jitter" : "Turntable Ready • Tap to Spin"}
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: The Master Circular Music Disc (Turntable Stage) */}
        <div className="lg:col-span-6 flex items-center justify-center relative">
          <div className="relative w-72 sm:w-96 lg:w-[420px] aspect-square flex items-center justify-center">
            {/* Turntable Platter Deck with Brushed Gold Metallic Rim */}
            <div
              className="absolute inset-0 rounded-full border-4 border-gold-antique/20 bg-gradient-to-b from-charcoal/90 via-obsidian to-black shadow-2xl"
              style={{
                boxShadow: "0 30px 60px -15px rgba(0, 0, 0, 0.95), inset 0 0 40px rgba(0, 0, 0, 0.9)",
              }}
            />

            {/* The Master Vinyl Record LP */}
            <motion.div
              onClick={handleDiscClick}
              style={{ transform: `rotate(${spinDegree}deg)` }}
              className="relative w-[90%] h-[90%] rounded-full cursor-pointer group flex items-center justify-center transition-shadow duration-300"
            >
              {/* Concentric Vinyl Grooves with Realistic Refractive CSS */}
              <div
                className="w-full h-full rounded-full border-2 border-black/90 flex items-center justify-center"
                style={{
                  background: "radial-gradient(circle, #080808 0%, #151515 25%, #0a0a0a 45%, #181818 65%, #090909 85%, #050505 100%)",
                  boxShadow: `
                    0 20px 50px rgba(0,0,0,0.9),
                    inset 0 0 0 2px rgba(255,255,255,0.08),
                    inset 0 0 0 8px rgba(0,0,0,0.9),
                    inset 0 0 0 12px rgba(255,255,255,0.03),
                    inset 0 0 0 22px rgba(0,0,0,0.9),
                    inset 0 0 0 26px rgba(255,255,255,0.03),
                    inset 0 0 0 40px rgba(0,0,0,0.9),
                    inset 0 0 0 45px rgba(255,255,255,0.03),
                    inset 0 0 0 65px rgba(0,0,0,0.9)
                  `,
                }}
              >
                {/* Center Golden Label Hub with Album Art and Spindle */}
                <div
                  className="relative w-28 sm:w-36 h-28 sm:h-36 rounded-full overflow-hidden border-4 border-gold-antique/60 shadow-xl flex items-center justify-center bg-obsidian"
                >
                  <img
                    src={activeTrack.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80"}
                    alt={activeTrack.title}
                    className="w-full h-full object-cover filter brightness-90 contrast-105"
                  />
                  {/* Subtle Vignette on Hub */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

                  {/* Golden Center Label Ring */}
                  <div className="absolute inset-0 m-auto w-12 sm:w-16 h-12 sm:h-16 rounded-full border border-gold-champagne/60 bg-obsidian/75 backdrop-blur-sm flex flex-col items-center justify-center">
                    <span className="font-editorial text-[7px] sm:text-[8px] font-bold text-gold-champagne uppercase tracking-widest">
                      SONORA
                    </span>
                    {/* Brass Center Spindle Hole */}
                    <div className="w-3.5 sm:w-4 h-3.5 sm:h-4 rounded-full bg-gradient-to-tr from-gold-antique to-gold-champagne border border-black shadow-inner flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-obsidian" />
                    </div>
                    <span className="font-mono text-[5px] sm:text-[6px] text-gold-warm tracking-tighter">
                      33⅓ RPM
                    </span>
                  </div>
                </div>
              </div>

              {/* Hover Center Overlay */}
              <div className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-black/50 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                {isPlaying ? (
                  <Pause className="w-7 h-7 fill-gold-champagne text-gold-champagne" />
                ) : (
                  <Play className="w-7 h-7 fill-gold-champagne text-gold-champagne ml-0.5" />
                )}
              </div>
            </motion.div>

            {/* Realistic Golden Tonearm & Stylus Needle */}
            <div
              className={`absolute top-4 right-2 sm:right-6 w-20 sm:w-28 h-44 sm:h-56 pointer-events-none transition-transform duration-700 ease-out origin-top-right z-20 ${
                isPlaying 
                  ? "rotate-[28deg] translate-x-1" 
                  : "rotate-0 translate-x-0"
              }`}
            >
              {/* Tonearm Pivot Base */}
              <div className="absolute top-0 right-0 w-8 h-8 rounded-full bg-gradient-to-br from-gold-antique to-bronze border border-black shadow-lg" />
              {/* Metallic Stylus Arm */}
              <div className="absolute top-4 right-3.5 w-1.5 h-36 sm:h-48 bg-gradient-to-b from-gold-champagne via-gold-antique to-[#4a3c2b] rounded-full shadow-md transform -rotate-6 origin-top" />
              {/* Cartridge & Needle Head */}
              <div className="absolute bottom-2 left-2 sm:left-4 w-4 h-6 rounded bg-black border border-gold-antique shadow-lg flex items-center justify-center">
                <div className="w-0.5 h-2 bg-gold-champagne shadow-[0_0_5px_#E0C58B]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  Play, 
  Pause, 
  Dices, 
  Sparkles, 
  Volume2, 
  Heart,
  Music2,
  Sliders
} from "lucide-react";
import { TrackSummary, AudioQuality, RightsType } from "@sonora/contracts";
import { usePlayerStore } from "../../../stores/playerStore.js";
import { useUserTasteStore } from "../../../stores/userTasteStore.js";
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

export const MasterStudioHero: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    togglePlay,
    playTrack,
    seek,
  } = usePlayerStore();

  const { isLiked: checkIsLiked, recordLike } = useUserTasteStore();

  const activeTrack = currentTrack || FAMOUS_MASTER_HITS[0];
  const isLiked = checkIsLiked(activeTrack.id);

  const handlePlayToggle = () => {
    togglePlay();
  };

  const handleSpinRandom = () => {
    const remaining = FAMOUS_MASTER_HITS.filter((t) => t.id !== activeTrack.id);
    const randomPick = remaining[Math.floor(Math.random() * remaining.length)];
    if (randomPick) {
      playTrack(randomPick, FAMOUS_MASTER_HITS);
    }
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
    <div className="relative w-full rounded-3xl bg-charcoal/90 border border-white/10 p-6 sm:p-10 lg:p-12 shadow-2xl select-none overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        
        {/* LEFT COLUMN: Modern Rectangular Album Art Showcase (NO circular disc) */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative w-full max-w-sm aspect-square rounded-2xl overflow-hidden border border-white/15 shadow-2xl group">
            <img
              src={activeTrack.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"}
              alt={activeTrack.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            
            {/* Subtle Vignette Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

            {/* Quality Badge */}
            <div className="absolute top-4 left-4 z-10">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider bg-black/80 backdrop-blur-md text-white border border-white/20">
                24-BIT MASTER
              </span>
            </div>

            {/* Click-to-Play Overlay */}
            <div
              onClick={handlePlayToggle}
              className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <div className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-transform">
                {isPlaying ? (
                  <Pause className="w-7 h-7 fill-current" />
                ) : (
                  <Play className="w-7 h-7 fill-current ml-0.5" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Clean, High-Contrast Track Information & Controls */}
        <div className="lg:col-span-7 space-y-6 text-left">
          
          {/* Status Label */}
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white border border-white/15 text-xs font-mono font-semibold uppercase tracking-widest">
              <span className={`w-2 h-2 rounded-full ${isPlaying ? "bg-emerald-400 animate-ping" : "bg-neutral-400"}`} />
              <span>{isPlaying ? "LIVE STREAM ACTIVE" : "STUDIO STANDBY"}</span>
            </span>

            <span className="text-xs font-mono text-neutral-400">
              Lossless 320kbps • Studio Master
            </span>
          </div>

          {/* Straight Bold Track Title & Artist */}
          <div className="space-y-2">
            <h2 className="font-sans font-black text-3xl sm:text-5xl lg:text-6xl text-white tracking-tight uppercase leading-tight">
              {activeTrack.title}
            </h2>

            <p className="text-xl sm:text-2xl font-medium text-neutral-300">
              {activeTrack.artistName}
            </p>

            {activeTrack.albumTitle && (
              <p className="text-xs font-mono text-neutral-400 uppercase tracking-widest pt-1">
                Album • {activeTrack.albumTitle}
              </p>
            )}
          </div>

          {/* Audio Scrubber */}
          <div className="space-y-2 max-w-xl pt-2">
            <div
              className="relative w-full h-2 bg-neutral-800 rounded-full cursor-pointer group"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const ratio = Math.max(0, Math.min(1, clickX / rect.width));
                seek(ratio * duration);
              }}
            >
              <div
                className="absolute left-0 top-0 bottom-0 bg-white rounded-full transition-all"
                style={{ width: `${progressPercent}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-black shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ left: `calc(${progressPercent}% - 8px)` }}
              />
            </div>

            <div className="flex justify-between text-xs font-mono text-neutral-400">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls: Play/Pause, Spin Random Master, Like */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            {/* Primary Action Button */}
            <button
              onClick={handlePlayToggle}
              className="px-8 py-3.5 rounded-full bg-white hover:bg-neutral-200 text-black font-black text-sm tracking-wide uppercase flex items-center gap-3 transition-all hover:scale-105 active:scale-95 shadow-xl cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-5 h-5 fill-black text-black" />
                  <span>PAUSE MASTER</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 fill-black text-black ml-0.5" />
                  <span>STREAM MASTER</span>
                </>
              )}
            </button>

            {/* Spin Random Master Button */}
            <button
              onClick={handleSpinRandom}
              className="px-6 py-3.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white font-mono text-xs font-semibold uppercase tracking-wider flex items-center gap-2.5 border border-white/10 hover:border-white/30 transition-all cursor-pointer group"
              title="Spin another genuine studio master"
            >
              <Dices className="w-4 h-4 text-white group-hover:rotate-180 transition-transform duration-500" />
              <span>SPIN RANDOM</span>
            </button>

            {/* Like Button */}
            <button
              onClick={handleLike}
              className={`p-3.5 rounded-full border transition-all cursor-pointer ${
                isLiked
                  ? "bg-white text-black border-white"
                  : "bg-neutral-800 text-neutral-400 hover:text-white border-white/10"
              }`}
              title="Save to library"
            >
              <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
            </button>
          </div>

          {/* Crisp Equalizer Visualizer (Zero Blurry Glow) */}
          <div className="flex items-center gap-3 pt-3">
            <div className="flex items-end gap-1 h-6">
              {[40, 75, 25, 90, 60, 30, 85, 45, 70, 95, 55, 35, 80, 50, 65, 85].map((h, i) => (
                <span
                  key={i}
                  className={`w-1 rounded-full transition-all duration-300 ${
                    isPlaying ? "bg-white" : "bg-neutral-700 h-1.5"
                  }`}
                  style={{
                    height: isPlaying ? `${Math.max(15, h * (0.6 + 0.4 * Math.sin((currentTime * 4) + i)))}%` : "4px",
                  }}
                />
              ))}
            </div>

            <span className="text-[11px] font-mono text-neutral-400">
              {isPlaying ? "Master Audio Streaming • 0.00ms Jitter" : "Ready to Stream"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};


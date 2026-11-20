import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  Shuffle, 
  Repeat, 
  Heart, 
  Sparkles, 
  Disc3,
  ArrowRight,
  Radio
} from "lucide-react";
import { usePlayerStore } from "../../../stores/playerStore.js";
import { useUserTasteStore } from "../../../stores/userTasteStore.js";
import { api } from "../../../services/api.js";
import { FAMOUS_MASTER_HITS } from "./MasterStudioHero.js";

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

const horizontalSlideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 120 : -120,
    opacity: 0,
    scale: 0.92,
    filter: "blur(6px)",
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      x: { type: "spring", stiffness: 350, damping: 28 },
      opacity: { duration: 0.22 },
      scale: { duration: 0.22 },
      filter: { duration: 0.22 },
    },
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -120 : 120,
    opacity: 0,
    scale: 0.92,
    filter: "blur(6px)",
    transition: {
      x: { type: "spring", stiffness: 350, damping: 28 },
      opacity: { duration: 0.18 },
      scale: { duration: 0.18 },
      filter: { duration: 0.18 },
    },
  }),
};

export const GlassedNowPlayingWidget: React.FC = () => {
  const {
    currentTrack,
    queue,
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    isRepeat,
    togglePlay,
    playTrack,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
  } = usePlayerStore();

  const { isLiked: checkIsLiked, recordLike } = useUserTasteStore();

  const activeTrack = currentTrack || FAMOUS_MASTER_HITS[0];
  const isLiked = checkIsLiked(activeTrack.id);

  // Direction tracking for horizontal sidewise scroll animation
  const [direction, setDirection] = useState<number>(1);
  const prevTrackIdRef = useRef<string>(activeTrack.id);

  useEffect(() => {
    if (activeTrack.id !== prevTrackIdRef.current) {
      const prevIdx = queue.findIndex((t) => t.id === prevTrackIdRef.current);
      const currIdx = queue.findIndex((t) => t.id === activeTrack.id);
      if (prevIdx !== -1 && currIdx !== -1) {
        setDirection(currIdx >= prevIdx ? 1 : -1);
      } else {
        setDirection(1);
      }
      prevTrackIdRef.current = activeTrack.id;
    }
  }, [activeTrack.id, queue]);

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setDirection(1);
    if (!currentTrack) {
      playTrack(FAMOUS_MASTER_HITS[1] || FAMOUS_MASTER_HITS[0], FAMOUS_MASTER_HITS);
    } else {
      nextTrack();
    }
  };

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setDirection(-1);
    if (!currentTrack) {
      playTrack(FAMOUS_MASTER_HITS[0], FAMOUS_MASTER_HITS);
    } else {
      prevTrack();
    }
  };

  const handlePlayToggle = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!currentTrack) {
      playTrack(activeTrack, FAMOUS_MASTER_HITS);
    } else {
      togglePlay();
    }
  };

  const handleLike = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const newLiked = !isLiked;
    recordLike(activeTrack, newLiked);
    try {
      await api.toggleLike(activeTrack.id);
    } catch {}
  };

  const totalDuration = duration || activeTrack.durationSeconds || 240;
  const progressPercent = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;

  // Next song in queue preview
  const nextTrackItem = queue && queue.length > 0 
    ? queue[(currentIndex + 1) % queue.length] 
    : FAMOUS_MASTER_HITS[1];

  return (
    <div className="relative w-full max-w-[420px] sm:max-w-[460px] mx-auto select-none group">
      {/* Outer Ambient Glow Effect */}
      <div className="absolute -inset-1 rounded-[40px] bg-gradient-to-r from-[#FAFF00]/25 via-white/10 to-[#D7FF00]/20 blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

      {/* Main Glassed Frame */}
      <div className="relative rounded-[36px] bg-neutral-900/60 backdrop-blur-3xl border border-white/20 p-6 sm:p-7 shadow-[0_30px_80px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.25),0_0_40px_rgba(250,255,0,0.08)] overflow-hidden">
        
        {/* Top Glare Line Reflection */}
        <div className="absolute inset-x-8 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#FAFF00]/60 to-transparent pointer-events-none" />
        <div className="absolute -top-20 -left-20 w-44 h-44 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-44 h-44 bg-[#FAFF00]/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Glass Header Bar */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-[#FAFF00]/30 text-[10px] sm:text-[11px] font-mono font-bold tracking-widest text-[#FAFF00] uppercase shadow-sm">
            <span className={`w-2 h-2 rounded-full ${isPlaying ? "bg-[#FAFF00] animate-ping" : "bg-neutral-500"}`} />
            <span>NOW STREAMING</span>
          </div>

          {/* Equalizer Visualizer Bars */}
          <div className="flex items-end gap-1 h-5 px-2">
            {[40, 80, 60, 100, 50].map((baseHeight, idx) => (
              <motion.span
                key={idx}
                className="w-1 rounded-full bg-[#FAFF00]"
                animate={{
                  height: isPlaying ? [`${baseHeight}%`, `${Math.max(20, (baseHeight + 35) % 100)}%`, `${baseHeight}%`] : "25%",
                  opacity: isPlaying ? [0.6, 1, 0.6] : 0.35,
                }}
                transition={{
                  duration: 0.6 + idx * 0.12,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>
        </div>

        {/* HORIZONTAL SIDEWISE SCROLL ANIMATION AREA */}
        <div className="relative overflow-hidden w-full min-h-[300px] sm:min-h-[320px] flex items-center justify-center">
          <AnimatePresence mode="popLayout" custom={direction} initial={false}>
            <motion.div
              key={activeTrack.id}
              custom={direction}
              variants={horizontalSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="w-full flex flex-col items-center"
            >
              {/* Cover Art with Spinning Vinyl Disc Peek */}
              <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center my-2">
                {/* Glowing Backlight */}
                <div className="absolute inset-4 rounded-3xl bg-[#FAFF00]/25 blur-2xl -z-10" />

                {/* Spinning Vinyl Record (Peeks out to the right when playing) */}
                <div
                  className={`absolute top-2 right-0 w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-neutral-950 border border-neutral-700 shadow-2xl flex items-center justify-center transition-all duration-700 ease-out ${
                    isPlaying 
                      ? "translate-x-7 sm:translate-x-9 rotate-45 shadow-[0_10px_30px_rgba(0,0,0,0.9)]" 
                      : "translate-x-2 rotate-0 opacity-80"
                  }`}
                >
                  {/* Vinyl Grooves Texture */}
                  <div className="w-full h-full rounded-full border border-neutral-800/80 flex items-center justify-center p-3 sm:p-4">
                    <div className="w-full h-full rounded-full border border-neutral-800/60 flex items-center justify-center p-3 sm:p-4">
                      <div className="w-full h-full rounded-full border border-neutral-800/40 flex items-center justify-center">
                        {/* Center Spindle Label */}
                        <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-[#FAFF00]/60 ${isPlaying ? "animate-[spin_6s_linear_infinite]" : ""}`}>
                          <img
                            src={activeTrack.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80"}
                            alt={activeTrack.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Main Album Artwork */}
                <div className="relative z-10 w-44 h-44 sm:w-52 sm:h-52 rounded-3xl overflow-hidden border border-white/25 shadow-[0_20px_45px_rgba(0,0,0,0.85)] bg-neutral-900 group-hover:scale-[1.02] transition-transform duration-300">
                  <img
                    src={activeTrack.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80"}
                    alt={activeTrack.title}
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Ambient Gloss Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-black/40 via-transparent to-white/15 pointer-events-none" />

                  {/* High-Res Master Audio Tag */}
                  <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-[9px] font-mono text-[#FAFF00] tracking-widest font-bold uppercase">
                    24-BIT MASTER
                  </div>
                </div>
              </div>

              {/* Song Information (Animated Sidewise with the Disc) */}
              <div className="w-full text-center space-y-1 mt-4 px-2">
                <h3 className="font-nighty text-2xl sm:text-3xl text-white tracking-wide truncate max-w-full drop-shadow-md">
                  {activeTrack.title}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 font-medium truncate">
                  {activeTrack.artistName}
                </p>
                <p className="text-[10px] font-mono text-[#FAFF00]/80 uppercase tracking-widest truncate">
                  {activeTrack.albumTitle || "Studio Release"}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Seekable Progress Slider */}
        <div className="w-full space-y-1.5 mt-5 pt-3 border-t border-white/10">
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickPos = (e.clientX - rect.left) / rect.width;
              seek(clickPos * totalDuration);
            }}
            className="relative w-full h-2 rounded-full bg-neutral-800 hover:h-2.5 transition-all cursor-pointer group overflow-hidden"
          >
            <div
              className="h-full bg-gradient-to-r from-[#FAFF00] via-[#FFFF55] to-white rounded-full transition-all duration-150"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 px-0.5">
            <span className="text-[#FAFF00] font-bold">{formatTime(currentTime)}</span>
            <span>{formatTime(totalDuration)}</span>
          </div>
        </div>

        {/* PLAYBACK CONTROLS TOOLBAR */}
        <div className="flex items-center justify-between gap-3 mt-4 pt-1">
          {/* Shuffle Button */}
          <button
            onClick={toggleShuffle}
            className={`p-2.5 rounded-full transition-colors cursor-pointer ${
              isShuffle ? "text-[#FAFF00] bg-white/[0.06]" : "text-neutral-400 hover:text-white"
            }`}
            title="Toggle Shuffle"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          {/* Previous Track Button (Triggers Left Sidewise Scroll) */}
          <button
            onClick={handlePrev}
            className="p-3 rounded-full text-white hover:text-[#FAFF00] bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-sm"
            title="Previous Master Track"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>

          {/* Primary Play / Pause Button */}
          <button
            onClick={handlePlayToggle}
            className="w-14 h-14 rounded-full bg-[#FAFF00] hover:bg-[#f4ff33] text-black flex items-center justify-center transition-all shadow-[0_0_30px_rgba(250,255,0,0.5)] hover:scale-110 active:scale-95 cursor-pointer"
            title={isPlaying ? "Pause Stream" : "Play Stream"}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-black" />
            ) : (
              <Play className="w-6 h-6 fill-black ml-0.5" />
            )}
          </button>

          {/* Next Track Button (Triggers Right Sidewise Scroll) */}
          <button
            onClick={handleNext}
            className="p-3 rounded-full text-white hover:text-[#FAFF00] bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-sm"
            title="Next Master Track"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>

          {/* Like Heart Button */}
          <button
            onClick={handleLike}
            className={`p-2.5 rounded-full transition-colors cursor-pointer ${
              isLiked ? "text-[#FAFF00] bg-[#FAFF00]/10" : "text-neutral-400 hover:text-white"
            }`}
            title="Like this Master"
          >
            <Heart className={`w-4 h-4 ${isLiked ? "fill-[#FAFF00]" : ""}`} />
          </button>
        </div>

        {/* Volume & Next Song Preview Bar */}
        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-4 text-xs">
          {/* Quick Volume Scrubber */}
          <div className="flex items-center gap-2 text-neutral-400">
            <button
              onClick={toggleMute}
              className="hover:text-white transition-colors"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-[#FAFF00]" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-16 sm:w-20 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-[#FAFF00]"
              title="Volume"
            />
          </div>

          {/* Next Track Quick-Jump Pill */}
          {nextTrackItem && (
            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-neutral-300 hover:text-white transition-all text-[11px] truncate max-w-[190px] cursor-pointer"
              title={`Next Up: ${nextTrackItem.title}`}
            >
              <span className="text-[#FAFF00] font-mono font-bold shrink-0">NEXT:</span>
              <span className="truncate">{nextTrackItem.title}</span>
              <ArrowRight className="w-3 h-3 shrink-0 text-[#FAFF00]" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

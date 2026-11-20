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
  Maximize2,
  Heart,
  Sparkles
} from "lucide-react";
import { usePlayerStore } from "../../stores/playerStore.js";
import { api } from "../../services/api.js";

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export const PersistentPlayer: React.FC = () => {
  const {
    currentTrack,
    queue,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    isRepeat,
    isAutoplay,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    toggleAutoplay,
    setFullPlayerOpen,
  } = usePlayerStore();

  const [isLiked, setIsLiked] = useState(false);
  const [direction, setDirection] = useState<number>(1);
  const prevTrackIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (currentTrack && prevTrackIdRef.current && currentTrack.id !== prevTrackIdRef.current) {
      const prevIdx = queue.findIndex((t) => t.id === prevTrackIdRef.current);
      const currIdx = queue.findIndex((t) => t.id === currentTrack.id);
      if (prevIdx !== -1 && currIdx !== -1) {
        setDirection(currIdx >= prevIdx ? 1 : -1);
      } else {
        setDirection(1);
      }
    }
    prevTrackIdRef.current = currentTrack?.id || null;
  }, [currentTrack?.id, queue]);

  if (!currentTrack) {
    return null;
  }

  const handleNext = () => {
    setDirection(1);
    nextTrack();
  };

  const handlePrev = () => {
    setDirection(-1);
    prevTrack();
  };

  const handleLikeToggle = async () => {
    try {
      const res = await api.toggleLike(currentTrack.id);
      setIsLiked(res.isLiked);
    } catch {
      setIsLiked(!isLiked);
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="fixed bottom-16 md:bottom-0 left-0 right-0 h-20 bg-neutral-950/85 backdrop-blur-2xl border-t border-white/10 px-4 md:px-8 flex items-center justify-between z-30 shadow-[0_-10px_35px_rgba(0,0,0,0.8)]">
      {/* Track Info with Horizontal Sidewise Slide Effect */}
      <div className="w-1/4 min-w-[180px] overflow-hidden">
        <AnimatePresence mode="popLayout" custom={direction} initial={false}>
          <motion.div
            key={currentTrack.id}
            custom={direction}
            initial={{ x: direction > 0 ? 55 : -55, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction > 0 ? -55 : 55, opacity: 0 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            className="flex items-center gap-3.5"
          >
            <div 
              onClick={() => setFullPlayerOpen(true)}
              className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-white/20 cursor-pointer group shadow-md"
            >
              <img
                src={currentTrack.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"}
                alt={currentTrack.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Maximize2 className="w-4 h-4 text-[#FAFF00]" />
              </div>
            </div>

            <div className="overflow-hidden min-w-0">
              <p 
                onClick={() => setFullPlayerOpen(true)}
                className="text-sm font-semibold text-white hover:text-[#FAFF00] cursor-pointer truncate transition-colors"
              >
                {currentTrack.title}
              </p>
              <p className="text-xs text-neutral-400 truncate">{currentTrack.artistName}</p>
            </div>

            <button
              onClick={handleLikeToggle}
              className={`hidden sm:flex p-1.5 rounded-full transition-colors ${
                isLiked ? "text-[#FAFF00]" : "text-neutral-400 hover:text-white"
              }`}
              title="Save to Library"
            >
              <Heart className={`w-4 h-4 ${isLiked ? "fill-[#FAFF00]" : ""}`} />
            </button>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Main Controls & Seek Bar */}
      <div className="flex flex-col items-center justify-center max-w-xl w-full px-4">
        {/* Playback Buttons */}
        <div className="flex items-center gap-4 mb-1">
          <button
            onClick={toggleShuffle}
            className={`p-1.5 rounded-full transition-colors hidden sm:block ${
              isShuffle ? "text-[#FAFF00]" : "text-neutral-400 hover:text-white"
            }`}
            title="Shuffle"
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handlePrev}
            className="p-1.5 text-neutral-400 hover:text-white transition-colors"
            title="Previous"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            onClick={togglePlay}
            className="w-9 h-9 rounded-full bg-[#FAFF00] hover:bg-[#f4ff33] text-black flex items-center justify-center hover:scale-105 transition-all shadow-[0_0_15px_rgba(250,255,0,0.4)]"
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-black" /> : <Play className="w-4 h-4 fill-black ml-0.5" />}
          </button>

          <button
            onClick={handleNext}
            className="p-1.5 text-neutral-400 hover:text-white transition-colors"
            title="Next"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            onClick={toggleRepeat}
            className={`p-1.5 rounded-full transition-colors hidden sm:block ${
              isRepeat ? "text-[#FAFF00]" : "text-neutral-400 hover:text-white"
            }`}
            title="Repeat"
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={toggleAutoplay}
            className={`px-2 py-0.5 rounded-full text-[10px] font-mono tracking-wider transition-all hidden sm:flex items-center gap-1 border ${
              isAutoplay
                ? "bg-neutral-800 border-[#FAFF00]/40 text-[#FAFF00] shadow-sm"
                : "border-white/10 text-neutral-400 hover:text-white"
            }`}
            title={isAutoplay ? "Auto-Next Song: ON" : "Auto-Next Song: OFF"}
          >
            <Sparkles className={`w-3 h-3 ${isAutoplay ? "text-[#FAFF00]" : "text-neutral-400"}`} />
            <span>AUTO</span>
          </button>
        </div>

        {/* Progress & Duration Slider */}
        <div className="w-full flex items-center gap-2 text-[11px] text-neutral-400 font-mono">
          <span className="w-8 text-right select-none">{formatTime(currentTime)}</span>
          <div
            className="relative flex-1 h-1.5 bg-neutral-800 rounded-full cursor-pointer group"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const ratio = clickX / rect.width;
              seek(ratio * duration);
            }}
          >
            <div
              className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#FAFF00] to-white rounded-full transition-all"
              style={{ width: `${progressPercent}%` }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#FAFF00] shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ left: `calc(${progressPercent}% - 6px)` }}
            />
          </div>
          <span className="w-8 select-none">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Volume & Aux Controls */}
      <div className="hidden lg:flex items-center justify-end gap-4 w-1/4">
        {/* Quality indicator badge */}
        <span className="px-2 py-0.5 rounded text-[10px] font-mono tracking-wider bg-white/[0.05] text-[#FAFF00] border border-[#FAFF00]/20">
          24-BIT MASTER
        </span>

        {/* Volume Slider */}
        <div className="flex items-center gap-2">
          <button onClick={toggleMute} className="text-neutral-400 hover:text-[#FAFF00] transition-colors">
            {isMuted ? <VolumeX className="w-4 h-4 text-[#FAFF00]" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-20 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-[#FAFF00]"
          />
        </div>

        {/* Full Player expand button */}
        <button
          onClick={() => setFullPlayerOpen(true)}
          className="text-neutral-400 hover:text-[#FAFF00] transition-colors p-1"
          title="Expand View"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

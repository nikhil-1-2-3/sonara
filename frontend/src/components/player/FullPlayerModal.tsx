import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Minimize2, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  Shuffle, 
  Repeat, 
  Heart, 
  ListMusic, 
  FileText,
  Radio,
  Share2,
  Sparkles
} from "lucide-react";
import { usePlayerStore } from "../../stores/playerStore.js";
import { modalVariants } from "../../animations/motion.js";

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export const FullPlayerModal: React.FC = () => {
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
    isFullPlayerOpen,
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
    playTrack,
  } = usePlayerStore();

  const [activeTab, setActiveTab] = useState<"visualizer" | "lyrics" | "queue">("visualizer");

  if (!isFullPlayerOpen || !currentTrack) return null;

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <AnimatePresence>
      <motion.div
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="fixed inset-0 z-50 bg-obsidian-deep/95 backdrop-blur-2xl flex flex-col p-6 md:p-12 overflow-y-auto"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <span className="font-editorial text-xs font-semibold tracking-widest text-gold-champagne/80 uppercase">
              SONORA Cinema Engine
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-gold-antique animate-pulse" />
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab(activeTab === "queue" ? "visualizer" : "queue")}
              className={`p-2 rounded-full border transition-all ${
                activeTab === "queue" ? "bg-bronze border-gold-antique text-gold-champagne" : "border-white/10 text-sonora-muted hover:text-gold-warm"
              }`}
              title="Queue"
            >
              <ListMusic className="w-4 h-4" />
            </button>

            <button
              onClick={() => setFullPlayerOpen(false)}
              className="p-2 rounded-full bg-white/5 border border-white/10 text-sonora-muted hover:text-gold-warm transition-all"
              title="Collapse"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-12 max-w-6xl mx-auto w-full">
          {/* Main Artwork or Visualizer */}
          <div className="w-full max-w-md aspect-square relative rounded-3xl overflow-hidden border border-gold-antique/30 shadow-2xl shadow-gold/10 group">
            <img
              src={currentTrack.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"}
              alt={currentTrack.title}
              className={`w-full h-full object-cover transition-transform duration-1000 ${
                isPlaying ? "scale-105" : "scale-100"
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-transparent to-transparent opacity-60" />
            
            {/* Animated Equalizer Wave Overlay */}
            {isPlaying && (
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between h-12 gap-1.5 px-4 py-2 bg-black/40 backdrop-blur-md rounded-2xl border border-gold-antique/20">
                {[40, 75, 20, 90, 60, 30, 85, 45, 70, 95, 55, 35, 80, 50, 65].map((h, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: ["20%", `${h}%`, "30%"] }}
                    transition={{
                      repeat: Infinity,
                      duration: 0.8 + (i % 4) * 0.2,
                      ease: "easeInOut",
                    }}
                    className="flex-1 bg-gradient-to-t from-gold-antique to-gold-champagne rounded-full"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Details / Tabs */}
          <div className="w-full max-w-lg flex flex-col justify-center">
            {activeTab === "queue" ? (
              <div className="bg-charcoal/80 border border-gold-antique/20 rounded-2xl p-6 h-96 overflow-y-auto">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-editorial text-lg text-gold-champagne">Up Next ({queue.length})</h3>
                  <button
                    onClick={toggleAutoplay}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono border transition-all ${
                      isAutoplay
                        ? "bg-bronze border-gold-antique text-gold-champagne shadow-sm"
                        : "border-white/10 text-sonora-muted hover:text-gold-warm"
                    }`}
                    title="Toggle Continuous Autoplay"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${isAutoplay ? "text-gold-champagne" : "text-sonora-muted"}`} />
                    <span>AUTOPLAY {isAutoplay ? "ON" : "OFF"}</span>
                  </button>
                </div>
                {isAutoplay && (
                  <p className="text-[11px] text-sonora-muted mb-4 flex items-center gap-1.5 font-sans">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-antique animate-pulse" />
                    Continuous Radio Active • Similar studio recordings auto-queue when this list finishes.
                  </p>
                )}
                <div className="space-y-2">
                  {queue.map((t, idx) => (
                    <div
                      key={`${t.id}_${idx}`}
                      onClick={() => playTrack(t, queue)}
                      className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                        t.id === currentTrack.id ? "bg-bronze text-gold-champagne border border-gold-antique/30" : "hover:bg-white/5 text-gold-warm"
                      }`}
                    >
                      <div className="flex items-center gap-3 truncate">
                        <img src={t.coverUrl} className="w-9 h-9 rounded-lg object-cover" alt={t.title} />
                        <div className="truncate">
                          <p className="text-sm font-medium truncate">{t.title}</p>
                          <p className="text-xs text-sonora-muted truncate">{t.artistName}</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-sonora-muted">{formatTime(t.durationSeconds)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-8">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="px-3 py-1 rounded-full text-xs font-mono tracking-widest bg-bronze/80 text-gold-champagne border border-gold-antique/20 inline-block">
                      {currentTrack.licenseType.toUpperCase()}
                    </span>
                    <button
                      onClick={toggleAutoplay}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border transition-all ${
                        isAutoplay
                          ? "bg-bronze border-gold-antique text-gold-champagne shadow-sm"
                          : "border-white/10 text-sonora-muted hover:text-gold-warm"
                      }`}
                      title="Continuous Autoplay: When current track finishes, the next track plays automatically"
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${isAutoplay ? "text-gold-champagne" : "text-sonora-muted"}`} />
                      <span>AUTOPLAY {isAutoplay ? "ON" : "OFF"}</span>
                    </button>
                  </div>
                  <h1 className="font-editorial text-3xl md:text-5xl font-bold text-gold-warm mb-3 tracking-tight">
                    {currentTrack.title}
                  </h1>
                  <p className="text-xl text-sonora-muted font-light">{currentTrack.artistName}</p>
                  {currentTrack.albumTitle && (
                    <p className="text-xs text-sonora-muted/60 mt-1 uppercase tracking-wider font-mono">
                      Album • {currentTrack.albumTitle}
                    </p>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="mb-8">
                  <div
                    className="relative w-full h-2 bg-charcoal rounded-full cursor-pointer group"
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
                  </div>
                  <div className="flex justify-between text-xs font-mono text-sonora-muted mt-2">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                {/* Big Controls */}
                <div className="flex items-center justify-between mb-8">
                  <button
                    onClick={toggleShuffle}
                    className={`p-3 rounded-full transition-all ${
                      isShuffle ? "text-gold-champagne bg-bronze" : "text-sonora-muted hover:text-gold-warm"
                    }`}
                  >
                    <Shuffle className="w-5 h-5" />
                  </button>

                  <div className="flex items-center gap-6">
                    <button onClick={prevTrack} className="p-3 text-gold-warm hover:text-gold-champagne transition-all">
                      <SkipBack className="w-7 h-7" />
                    </button>

                    <button
                      onClick={togglePlay}
                      className="w-16 h-16 rounded-full bg-gradient-to-r from-gold-antique to-gold-champagne text-obsidian flex items-center justify-center hover:scale-105 transition-all shadow-gold-lg"
                    >
                      {isPlaying ? <Pause className="w-7 h-7 fill-obsidian" /> : <Play className="w-7 h-7 fill-obsidian ml-1" />}
                    </button>

                    <button onClick={nextTrack} className="p-3 text-gold-warm hover:text-gold-champagne transition-all">
                      <SkipForward className="w-7 h-7" />
                    </button>
                  </div>

                  <button
                    onClick={toggleRepeat}
                    className={`p-3 rounded-full transition-all ${
                      isRepeat ? "text-gold-champagne bg-bronze" : "text-sonora-muted hover:text-gold-warm"
                    }`}
                  >
                    <Repeat className="w-5 h-5" />
                  </button>
                </div>

                {/* Volume Bar */}
                <div className="flex items-center gap-3">
                  <button onClick={toggleMute} className="text-sonora-muted hover:text-gold-champagne">
                    {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-charcoal rounded-lg appearance-none cursor-pointer accent-gold-champagne"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};


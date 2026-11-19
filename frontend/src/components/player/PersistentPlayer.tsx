import React from "react";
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
  ListMusic,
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

  const [isLiked, setIsLiked] = React.useState(false);

  if (!currentTrack) {
    return null;
  }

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
    <div className="fixed bottom-16 md:bottom-0 left-0 right-0 h-20 bg-charcoal/95 backdrop-blur-xl border-t border-gold-fracture/60 px-4 md:px-8 flex items-center justify-between z-30 shadow-surface">
      {/* Track Info */}
      <div className="flex items-center gap-3.5 w-1/4 min-w-[180px]">
        <div 
          onClick={() => setFullPlayerOpen(true)}
          className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-gold-antique/20 cursor-pointer group shadow-md"
        >
          <img
            src={currentTrack.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"}
            alt={currentTrack.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
            <Maximize2 className="w-4 h-4 text-gold-champagne" />
          </div>
        </div>

        <div className="overflow-hidden">
          <p 
            onClick={() => setFullPlayerOpen(true)}
            className="text-sm font-medium text-gold-warm hover:text-gold-champagne cursor-pointer truncate transition-colors"
          >
            {currentTrack.title}
          </p>
          <p className="text-xs text-sonora-muted truncate">{currentTrack.artistName}</p>
        </div>

        <button
          onClick={handleLikeToggle}
          className={`hidden sm:flex p-1.5 rounded-full transition-colors ${
            isLiked ? "text-gold-antique" : "text-sonora-muted hover:text-gold-champagne"
          }`}
          title="Save to Library"
        >
          <Heart className={`w-4 h-4 ${isLiked ? "fill-gold-antique" : ""}`} />
        </button>
      </div>

      {/* Main Controls & Seek Bar */}
      <div className="flex flex-col items-center justify-center max-w-xl w-full px-4">
        {/* Playback Buttons */}
        <div className="flex items-center gap-4 mb-1">
          <button
            onClick={toggleShuffle}
            className={`p-1.5 rounded-full transition-colors hidden sm:block ${
              isShuffle ? "text-gold-champagne" : "text-sonora-muted hover:text-gold-warm"
            }`}
            title="Shuffle"
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={prevTrack}
            className="p-1.5 text-sonora-muted hover:text-gold-warm transition-colors"
            title="Previous"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            onClick={togglePlay}
            className="w-9 h-9 rounded-full bg-gradient-to-r from-gold-antique to-gold-champagne text-obsidian flex items-center justify-center hover:scale-105 transition-all shadow-gold"
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-obsidian" /> : <Play className="w-4 h-4 fill-obsidian ml-0.5" />}
          </button>

          <button
            onClick={nextTrack}
            className="p-1.5 text-sonora-muted hover:text-gold-warm transition-colors"
            title="Next"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <button
            onClick={toggleRepeat}
            className={`p-1.5 rounded-full transition-colors hidden sm:block ${
              isRepeat ? "text-gold-champagne" : "text-sonora-muted hover:text-gold-warm"
            }`}
            title="Repeat"
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={toggleAutoplay}
            className={`px-2 py-0.5 rounded-full text-[10px] font-mono tracking-wider transition-all hidden sm:flex items-center gap-1 border ${
              isAutoplay
                ? "bg-bronze border-gold-antique text-gold-champagne shadow-sm"
                : "border-white/10 text-sonora-muted hover:text-gold-warm"
            }`}
            title={isAutoplay ? "Auto-Next Song: ON" : "Auto-Next Song: OFF"}
          >
            <Sparkles className={`w-3 h-3 ${isAutoplay ? "text-gold-champagne" : "text-sonora-muted"}`} />
            <span>AUTO</span>
          </button>
        </div>

        {/* Progress & Duration Slider */}
        <div className="w-full flex items-center gap-2 text-[11px] text-sonora-muted font-mono">
          <span className="w-8 text-right select-none">{formatTime(currentTime)}</span>
          <div
            className="relative flex-1 h-1.5 bg-obsidian rounded-full cursor-pointer group"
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
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-gold-warm shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ left: `calc(${progressPercent}% - 6px)` }}
            />
          </div>
          <span className="w-8 select-none">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Volume & Aux Controls */}
      <div className="hidden lg:flex items-center justify-end gap-4 w-1/4">
        {/* Quality indicator badge */}
        <span className="px-2 py-0.5 rounded text-[10px] font-mono tracking-wider bg-bronze/60 text-gold-champagne border border-gold-antique/20">
          320 KBPS
        </span>

        {/* Volume Slider */}
        <div className="flex items-center gap-2">
          <button onClick={toggleMute} className="text-sonora-muted hover:text-gold-champagne transition-colors">
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-20 h-1 bg-obsidian rounded-lg appearance-none cursor-pointer accent-gold-champagne"
          />
        </div>

        {/* Full Player expand button */}
        <button
          onClick={() => setFullPlayerOpen(true)}
          className="text-sonora-muted hover:text-gold-champagne transition-colors p-1"
          title="Expand View"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};


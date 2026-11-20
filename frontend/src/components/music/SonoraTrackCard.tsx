import React, { useState } from "react";
import { motion } from "framer-motion";
import { Play, Pause, Plus, Heart, Disc, Volume2, Sparkles } from "lucide-react";
import { TrackSummary } from "@sonora/contracts";
import { usePlayerStore } from "../../stores/playerStore.js";
import { useUserTasteStore } from "../../stores/userTasteStore.js";
import { api } from "../../services/api.js";

function formatDuration(seconds: number): string {
  if (!seconds || isNaN(seconds)) return "3:30";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

interface SonoraTrackCardProps {
  track: TrackSummary;
  queueContext?: TrackSummary[];
  className?: string;
  showVinylPeek?: boolean;
}

/**
 * SONORA Collectors' Edition Grid Music Card
 * Features an interactive physical vinyl sleeve reveal,
 * kintsugi gold fracture foil edges, dancing audio waveform, and studio master tags.
 */
export const SonoraTrackCard: React.FC<SonoraTrackCardProps> = ({
  track,
  queueContext,
  className = "",
  showVinylPeek = true,
}) => {
  const { currentTrack, isPlaying, playTrack, togglePlay, addToQueue } = usePlayerStore();
  const { isLiked: checkIsLiked, recordLike } = useUserTasteStore();
  const [isHovered, setIsHovered] = useState(false);

  const isLiked = checkIsLiked(track.id);
  const isThisPlaying = currentTrack?.id === track.id && isPlaying;
  const isThisCurrent = currentTrack?.id === track.id;

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isThisCurrent) {
      togglePlay();
    } else {
      playTrack(track, queueContext);
    }
  };

  const handleLikeClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const newLikedState = !isLiked;
    recordLike(track, newLikedState);
    try {
      await api.toggleLike(track.id);
    } catch {}
  };

  const handleQueueClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToQueue(track);
  };

  return (
    <div
      onClick={handlePlayClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative rounded-2xl p-3.5 transition-all duration-300 cursor-pointer select-none overflow-hidden ${
        isThisPlaying
          ? "bg-gradient-to-b from-bronze/80 via-charcoal to-obsidian border border-gold-antique/60 shadow-gold"
          : "bg-gradient-to-b from-charcoal/80 via-charcoal/50 to-obsidian/90 border border-gold-fracture/40 hover:border-gold-antique/40 hover:shadow-surface hover:-translate-y-1"
      } ${className}`}
    >
      {/* Subtle Kintsugi Corner Fracture Highlight */}
      <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[1px] h-10 bg-gradient-to-b from-gold-antique/40 to-transparent rotate-45 transform origin-top-right group-hover:from-gold-champagne transition-all" />
      </div>

      {/* Artwork Sleeve with Interactive Vinyl Record Peek */}
      <div className="relative aspect-square w-full rounded-xl mb-3.5 flex items-center justify-center">
        {/* Physical Vinyl Disc that slides out on hover */}
        {showVinylPeek && (
          <div
            className={`absolute top-1/2 -translate-y-1/2 right-2 w-[85%] h-[85%] rounded-full bg-gradient-to-tr from-[#0a0a0a] via-[#1a1a1a] to-[#0f0f0f] border-2 border-[#1c1c1c] shadow-2xl flex items-center justify-center transition-all duration-500 ease-out z-0 pointer-events-none ${
              isHovered || isThisPlaying
                ? "translate-x-6 rotate-45 opacity-100"
                : "translate-x-0 rotate-0 opacity-40 group-hover:translate-x-6 group-hover:rotate-45 group-hover:opacity-100"
            }`}
            style={{
              boxShadow: "0 0 15px rgba(0,0,0,0.8), inset 0 0 0 2px rgba(255,255,255,0.06), inset 0 0 0 7px rgba(0,0,0,0.8), inset 0 0 0 9px rgba(255,255,255,0.04), inset 0 0 0 15px rgba(0,0,0,0.8)",
            }}
          >
            {/* Center Vinyl Gold Core */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-gold-antique to-gold-champagne flex items-center justify-center border-2 border-black/80">
              <div className="w-2.5 h-2.5 rounded-full bg-obsidian" />
            </div>
          </div>
        )}

        {/* Master Album Sleeve Cover */}
        <div className="relative z-10 w-full h-full rounded-xl overflow-hidden border border-gold-antique/25 shadow-lg bg-charcoal">
          <img
            src={track.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"}
            alt={track.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />

          {/* Vignette Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-black/20" />

          {/* Luxury Studio Master Badge */}
          <div className="absolute top-2 left-2 z-20">
            <span className="px-2 py-0.5 rounded-md text-[9px] font-mono tracking-widest bg-obsidian/90 backdrop-blur-md text-gold-champagne border border-gold-antique/30 shadow-sm flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-gold-antique" />
              24-BIT MASTER
            </span>
          </div>

          {/* Live Dancing Equalizer Waveform Overlay (When Playing) */}
          {isThisPlaying && (
            <div className="absolute top-2 right-2 z-20 flex items-center gap-0.5 px-1.5 py-1 rounded bg-black/80 backdrop-blur-md border border-gold-antique/30">
              <span className="w-1 h-3 bg-gold-champagne rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1 h-4 bg-gold-antique rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1 h-2 bg-gold-champagne rounded-full animate-bounce [animation-delay:-0.45s]" />
              <span className="w-1 h-3.5 bg-gold-antique rounded-full animate-bounce" />
            </div>
          )}

          {/* Floating Action Controls Overlay */}
          <div
            className={`absolute inset-0 z-20 bg-black/40 backdrop-blur-[2px] flex items-center justify-center gap-3 transition-opacity duration-300 ${
              isHovered || isThisPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <button
              onClick={handlePlayClick}
              className="w-12 h-12 rounded-full bg-gradient-to-tr from-gold-antique to-gold-champagne text-obsidian flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-gold"
              title={isThisPlaying ? "Pause" : "Play Master"}
            >
              {isThisPlaying ? (
                <Pause className="w-5 h-5 fill-obsidian" />
              ) : (
                <Play className="w-5 h-5 fill-obsidian ml-0.5" />
              )}
            </button>

            <button
              onClick={handleQueueClick}
              className="w-8 h-8 rounded-full bg-charcoal/90 border border-gold-antique/30 text-gold-warm hover:text-gold-champagne hover:scale-105 transition-all flex items-center justify-center"
              title="Add to Up Next"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Metadata Section with Refined Editorial Hierarchy */}
      <div className="relative z-10">
        <div className="flex items-start justify-between gap-2">
          <div className="overflow-hidden">
            <h4
              className={`font-editorial text-sm font-semibold truncate transition-colors ${
                isThisPlaying ? "text-gold-champagne" : "text-gold-warm group-hover:text-gold-champagne"
              }`}
            >
              {track.title}
            </h4>
            <p className="text-xs text-sonora-muted truncate mt-0.5 group-hover:text-gold-warm/80 transition-colors">
              {track.artistName}
            </p>
          </div>

          <button
            onClick={handleLikeClick}
            className={`shrink-0 p-1 rounded-full transition-colors ${
              isLiked ? "text-gold-antique" : "text-sonora-muted/60 hover:text-gold-champagne opacity-0 group-hover:opacity-100"
            }`}
            title="Save to Library"
          >
            <Heart className={`w-3.5 h-3.5 ${isLiked ? "fill-gold-antique" : ""}`} />
          </button>
        </div>

        {/* Card Footer Bar */}
        <div className="flex items-center justify-between text-[11px] font-mono text-sonora-muted/80 mt-2.5 pt-2 border-t border-gold-fracture/40">
          <span className="flex items-center gap-1 text-gold-antique/80">
            <Disc className="w-3 h-3" />
            Studio Lossless
          </span>
          <span>{formatDuration(track.durationSeconds)}</span>
        </div>
      </div>
    </div>
  );
};

interface SonoraTrackRowProps {
  track: TrackSummary;
  index: number;
  queueContext?: TrackSummary[];
  className?: string;
}

/**
 * SONORA Editorial Cinematic Track Row
 * Features asymmetrical track numbering, vinyl peek thumbnail,
 * dancing audio equalizer, luxury format seals, and instantaneous playback.
 */
export const SonoraTrackRow: React.FC<SonoraTrackRowProps> = ({
  track,
  index,
  queueContext,
  className = "",
}) => {
  const { currentTrack, isPlaying, playTrack, togglePlay, addToQueue } = usePlayerStore();
  const [isLiked, setIsLiked] = useState(false);

  const isThisPlaying = currentTrack?.id === track.id && isPlaying;
  const isThisCurrent = currentTrack?.id === track.id;

  const handleRowClick = () => {
    if (isThisCurrent) {
      togglePlay();
    } else {
      playTrack(track, queueContext);
    }
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await api.toggleLike(track.id);
      setIsLiked(res.isLiked);
    } catch {
      setIsLiked(!isLiked);
    }
  };

  const handleQueue = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToQueue(track);
  };

  return (
    <div
      onClick={handleRowClick}
      className={`group relative flex items-center justify-between p-3 sm:p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer select-none ${
        isThisPlaying
          ? "bg-gradient-to-r from-bronze/80 via-charcoal to-obsidian border-gold-antique shadow-gold"
          : "bg-charcoal/60 hover:bg-bronze/40 border-gold-fracture/40 hover:border-gold-antique/40 hover:shadow-md"
      } ${className}`}
    >
      {/* Left: Index + Artwork + Title */}
      <div className="flex items-center gap-3.5 overflow-hidden">
        {/* Index Numeral or Live Playing Equalizer */}
        <div className="w-6 shrink-0 text-center flex items-center justify-center font-mono text-xs">
          {isThisPlaying ? (
            <div className="flex items-center gap-0.5">
              <span className="w-0.5 h-3 bg-gold-champagne rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-0.5 h-4 bg-gold-antique rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-0.5 h-2 bg-gold-champagne rounded-full animate-bounce" />
            </div>
          ) : (
            <span className="text-sonora-muted/60 group-hover:hidden">
              {(index + 1).toString().padStart(2, "0")}
            </span>
          )}
          <Play className="w-3.5 h-3.5 fill-gold-champagne text-gold-champagne hidden group-hover:block" />
        </div>

        {/* Thumbnail with Vinyl Edge */}
        <div className="relative w-12 h-12 rounded-xl shrink-0">
          {/* Subtle Vinyl Edge Peeking out */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/90 border border-gold-antique/20 group-hover:translate-x-2 transition-transform duration-300 pointer-events-none" />
          <div className="relative z-10 w-full h-full rounded-xl overflow-hidden border border-gold-antique/20 bg-charcoal shadow-sm">
            <img
              src={track.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"}
              alt={track.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>
        </div>

        {/* Title & Artist */}
        <div className="overflow-hidden pr-2">
          <h4
            className={`text-sm font-medium truncate transition-colors ${
              isThisPlaying ? "text-gold-champagne font-semibold" : "text-gold-warm group-hover:text-gold-champagne"
            }`}
          >
            {track.title}
          </h4>
          <p className="text-xs text-sonora-muted truncate mt-0.5 group-hover:text-gold-warm/80 transition-colors">
            {track.artistName}
          </p>
        </div>
      </div>

      {/* Right: Studio Seal + Actions + Duration */}
      <div className="flex items-center gap-3 shrink-0">
        <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-obsidian text-gold-champagne/90 border border-gold-antique/20 shadow-sm">
          <span className="w-1 h-1 rounded-full bg-gold-antique" />
          MASTER
        </span>

        {/* Quick Row Hover Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleQueue}
            className="p-1.5 rounded-full text-sonora-muted hover:text-gold-champagne hover:bg-white/5 transition-colors"
            title="Add to Queue"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleLike}
            className={`p-1.5 rounded-full transition-colors ${
              isLiked ? "text-gold-antique" : "text-sonora-muted hover:text-gold-champagne hover:bg-white/5"
            }`}
            title="Save to Library"
          >
            <Heart className={`w-3.5 h-3.5 ${isLiked ? "fill-gold-antique" : ""}`} />
          </button>
        </div>

        <span className="text-xs font-mono text-sonora-muted/80 w-10 text-right">
          {formatDuration(track.durationSeconds)}
        </span>
      </div>
    </div>
  );
};


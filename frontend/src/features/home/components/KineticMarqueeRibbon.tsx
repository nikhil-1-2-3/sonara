import React from "react";
import { Play, Pause, Sparkles } from "lucide-react";
import { TrackSummary } from "@sonora/contracts";
import { usePlayerStore } from "../../../stores/playerStore.js";

interface KineticMarqueeRibbonProps {
  tracks: TrackSummary[];
}

export const KineticMarqueeRibbon: React.FC<KineticMarqueeRibbonProps> = ({ tracks }) => {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayerStore();

  if (!tracks || tracks.length === 0) return null;

  // Duplicate items for continuous seamless loop
  const marqueeItems = [...tracks, ...tracks, ...tracks];

  const handleTrackClick = (track: TrackSummary) => {
    if (currentTrack?.id === track.id) {
      togglePlay();
    } else {
      playTrack(track, tracks);
    }
  };

  return (
    <div className="relative w-full overflow-hidden py-4 select-none">
      {/* Editorial Section Label */}
      <div className="flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#FFAEC5]" />
          <span className="font-sans font-bold text-xs uppercase tracking-widest text-white">
            Continuous Sonic Ribbon
          </span>
          <span className="text-xs font-mono text-neutral-400">• Studio Masters in Motion</span>
        </div>
        <span className="text-[11px] font-mono text-[#FFAEC5] uppercase tracking-wider hidden sm:inline">
          Click any sleeve to stream
        </span>
      </div>

      {/* Left and Right Fade Gradients */}
      <div className="absolute left-0 top-12 bottom-0 w-16 sm:w-28 bg-gradient-to-r from-[#090909] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-12 bottom-0 w-16 sm:w-28 bg-gradient-to-l from-[#090909] to-transparent z-10 pointer-events-none" />

      {/* Kinetic Infinite Ribbon Track */}
      <div className="flex gap-4 w-max animate-marquee hover:[animation-play-state:paused] transition-all">
        {marqueeItems.map((track, idx) => {
          const isThisPlaying = currentTrack?.id === track.id && isPlaying;
          return (
            <div
              key={`${track.id}-${idx}`}
              onClick={() => handleTrackClick(track)}
              className={`group flex items-center gap-3.5 p-2.5 pr-5 rounded-2xl border transition-all duration-300 cursor-pointer ${
                isThisPlaying
                  ? "bg-neutral-800 border-white shadow-lg"
                  : "bg-neutral-900/80 hover:bg-neutral-800/80 border-white/10 hover:border-white/30 hover:-translate-y-0.5"
              }`}
            >
              {/* Sleeve Artwork */}
              <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-white/10 bg-neutral-950">
                <img
                  src={track.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80"}
                  alt={track.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  loading="lazy"
                />
                <div
                  className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                    isThisPlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {isThisPlaying ? (
                    <Pause className="w-4 h-4 fill-[#FFAEC5] text-[#FFAEC5]" />
                  ) : (
                    <Play className="w-4 h-4 fill-[#FFAEC5] text-[#FFAEC5] ml-0.5" />
                  )}
                </div>
              </div>

              {/* Text Meta */}
              <div className="overflow-hidden max-w-[140px] sm:max-w-[180px]">
                <h4
                  className={`text-xs sm:text-sm font-semibold truncate transition-colors ${
                    isThisPlaying ? "text-[#FFAEC5]" : "text-white group-hover:text-neutral-200"
                  }`}
                >
                  {track.title}
                </h4>
                <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                  {track.artistName}
                </p>
              </div>

              {/* Master Seal */}
              <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-black text-[#FFAEC5] border border-[#FFAEC5]/30 shrink-0">
                MASTER
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

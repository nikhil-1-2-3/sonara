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
    <div className="relative w-full overflow-hidden py-8 select-none">
      {/* Editorial Section Label */}
      <div className="flex items-center justify-between mb-6 px-2">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FAFF00] shadow-[0_0_10px_#FAFF00]" />
          <span className="font-nighty text-2xl sm:text-3xl tracking-wide text-white">
            Continuous Sonic Ribbon
          </span>
          <span className="text-xs font-mono text-neutral-400 hidden sm:inline">• Studio Masters in Motion</span>
        </div>
        <span className="text-xs font-mono text-[#FAFF00] uppercase tracking-wider hidden sm:inline">
          Click any master to stream
        </span>
      </div>

      {/* Left and Right Fade Gradients */}
      <div className="absolute left-0 top-16 bottom-0 w-24 sm:w-36 bg-gradient-to-r from-[#080808] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-16 bottom-0 w-24 sm:w-36 bg-gradient-to-l from-[#080808] to-transparent z-10 pointer-events-none" />

      {/* Kinetic Infinite Ribbon Track */}
      <div className="flex gap-5 w-max animate-marquee hover:[animation-play-state:paused] transition-all">
        {marqueeItems.map((track, idx) => {
          const isThisPlaying = currentTrack?.id === track.id && isPlaying;
          return (
            <div
              key={`${track.id}-${idx}`}
              onClick={() => handleTrackClick(track)}
              className={`group flex items-center gap-4 p-3 pr-6 rounded-2xl border transition-all duration-300 cursor-pointer ${
                isThisPlaying
                  ? "bg-neutral-800 border-[#FAFF00] shadow-[0_0_20px_rgba(250,255,0,0.25)]"
                  : "bg-neutral-900/80 hover:bg-neutral-800/80 border-white/10 hover:border-white/30 hover:-translate-y-1"
              }`}
            >
              {/* Sleeve Artwork */}
              <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-white/15 bg-neutral-950">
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
                    <Pause className="w-5 h-5 fill-[#FAFF00] text-[#FAFF00]" />
                  ) : (
                    <Play className="w-5 h-5 fill-[#FAFF00] text-[#FAFF00] ml-0.5" />
                  )}
                </div>
              </div>

              {/* Text Meta */}
              <div className="overflow-hidden max-w-[150px] sm:max-w-[200px]">
                <h4
                  className={`text-sm font-semibold truncate transition-colors ${
                    isThisPlaying ? "text-[#FAFF00]" : "text-white group-hover:text-neutral-200"
                  }`}
                >
                  {track.title}
                </h4>
                <p className="text-xs text-neutral-400 truncate mt-0.5">
                  {track.artistName}
                </p>
              </div>

              {/* Master Seal */}
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-black text-[#FAFF00] border border-[#FAFF00]/40 shrink-0 font-bold">
                24-BIT
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

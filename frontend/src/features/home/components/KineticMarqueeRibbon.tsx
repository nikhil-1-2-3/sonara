import React from "react";
import { Play, Pause, Disc, Sparkles } from "lucide-react";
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
          <span className="font-pepita text-xl text-gold-champagne">Continuous Sonic Ribbon</span>
          <span className="text-xs font-mono text-sonora-muted/80">• Studio Masters in Motion</span>
        </div>
        <span className="text-[11px] font-mono text-gold-antique uppercase tracking-wider hidden sm:inline">
          Hover to inspect disc • Click to stream
        </span>
      </div>

      {/* Left and Right Fade Gradients */}
      <div className="absolute left-0 top-12 bottom-0 w-16 sm:w-28 bg-gradient-to-r from-obsidian to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-12 bottom-0 w-16 sm:w-28 bg-gradient-to-l from-obsidian to-transparent z-10 pointer-events-none" />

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
                  ? "bg-gradient-to-r from-bronze/90 via-charcoal to-obsidian border-gold-antique shadow-gold"
                  : "bg-charcoal/70 hover:bg-bronze/40 border-gold-fracture/40 hover:border-gold-antique/50 hover:shadow-surface hover:-translate-y-1"
              }`}
            >
              {/* Disc Artwork with Interactive Vinyl Peek */}
              <div className="relative w-12 h-12 rounded-xl shrink-0">
                {/* Physical Vinyl Disc peeking out behind cover */}
                <div
                  className={`absolute right-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/95 border border-gold-antique/20 shadow-md group-hover:translate-x-3.5 transition-transform duration-300 pointer-events-none ${
                    isThisPlaying ? "translate-x-3 animate-[spin_6s_linear_infinite]" : ""
                  }`}
                  style={{
                    boxShadow: "0 0 10px rgba(0,0,0,0.8), inset 0 0 0 2px rgba(255,255,255,0.06)",
                  }}
                >
                  <div className="absolute inset-0 m-auto w-3 h-3 rounded-full bg-gold-antique/70 border border-black" />
                </div>

                <div className="relative z-10 w-full h-full rounded-xl overflow-hidden border border-gold-antique/20 bg-charcoal">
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
                      <Pause className="w-4 h-4 fill-gold-champagne text-gold-champagne" />
                    ) : (
                      <Play className="w-4 h-4 fill-gold-champagne text-gold-champagne ml-0.5" />
                    )}
                  </div>
                </div>
              </div>

              {/* Text Meta */}
              <div className="overflow-hidden max-w-[140px] sm:max-w-[180px]">
                <h4
                  className={`text-xs sm:text-sm font-medium truncate transition-colors ${
                    isThisPlaying ? "text-gold-champagne font-semibold" : "text-gold-warm group-hover:text-gold-champagne"
                  }`}
                >
                  {track.title}
                </h4>
                <p className="text-[11px] text-sonora-muted truncate mt-0.5">
                  {track.artistName}
                </p>
              </div>

              {/* Master Seal */}
              <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-obsidian text-gold-antique/90 border border-gold-antique/20 shrink-0">
                MASTER
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};


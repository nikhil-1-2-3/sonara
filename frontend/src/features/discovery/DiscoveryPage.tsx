import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Play, Sparkles, Filter } from "lucide-react";
import { api } from "../../services/api.js";
import { usePlayerStore } from "../../stores/playerStore.js";
import { GoldButton } from "../../components/common/GoldButton.js";

export const DiscoveryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedMood = searchParams.get("mood") || "all";
  const { playTrack } = usePlayerStore();

  const { data: discoverData, isLoading } = useQuery({
    queryKey: ["discover"],
    queryFn: () => api.getDiscover(),
  });

  const { data: moodTracks } = useQuery({
    queryKey: ["moodTracks", selectedMood],
    queryFn: () => (selectedMood === "all" ? null : api.getTracksByMood(selectedMood)),
    enabled: selectedMood !== "all",
  });

  const displayTracks = selectedMood === "all" ? discoverData?.trendingTracks || [] : moodTracks || [];

  return (
    <div className="space-y-10 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* Editorial Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bronze/60 border border-gold-antique/20 text-xs font-mono text-gold-champagne tracking-widest uppercase mb-3">
          <Sparkles className="w-3 h-3 text-gold-antique" />
          Discovery Canvas
        </div>
        <h1 className="font-editorial text-3xl sm:text-5xl font-extrabold text-gold-champagne mb-2">
          Explore the Universe
        </h1>
        <p className="text-sm text-sonora-muted max-w-2xl">
          Discover ambient, neo-classical, and electronic soundscapes organized by psychological mood and acoustic timbre.
        </p>
      </div>

      {/* Mood Filter Pills */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSearchParams({})}
          className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
            selectedMood === "all"
              ? "bg-gradient-to-r from-gold-antique to-gold-champagne text-obsidian font-semibold shadow-gold"
              : "bg-charcoal text-sonora-muted hover:text-gold-warm border border-white/5"
          }`}
        >
          All Moods
        </button>
        {discoverData?.moods.map((mood) => (
          <button
            key={mood.id}
            onClick={() => setSearchParams({ mood: mood.id })}
            className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
              selectedMood === mood.id
                ? "bg-gradient-to-r from-gold-antique to-gold-champagne text-obsidian font-semibold shadow-gold"
                : "bg-charcoal text-sonora-muted hover:text-gold-warm border border-white/5"
            }`}
          >
            {mood.title}
          </button>
        ))}
      </div>

      {/* Genre Matrix */}
      <section>
        <h2 className="font-editorial text-xl font-bold text-gold-warm mb-4">Acoustic Architectures</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
          {discoverData?.genres.map((genre) => (
            <div
              key={genre.id}
              className="p-4 rounded-2xl bg-charcoal/80 border border-gold-fracture/60 hover:border-gold-antique/40 transition-all hover:bg-bronze/30 group"
            >
              <h3 className="font-editorial font-bold text-sm text-gold-champagne group-hover:translate-x-1 transition-transform">
                {genre.name}
              </h3>
              <p className="text-[11px] text-sonora-muted mt-1 line-clamp-2 leading-relaxed">
                {genre.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Track Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-editorial text-xl font-bold text-gold-warm">
            {selectedMood === "all" ? "Curated Selections" : `Tracks for ${selectedMood.replace("-", " ")}`}
          </h2>
          <span className="text-xs font-mono text-sonora-muted">{displayTracks.length} Works</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {displayTracks.map((track) => (
            <div
              key={track.id}
              onClick={() => playTrack(track, displayTracks)}
              className="flex items-center gap-3.5 p-3 rounded-2xl bg-charcoal/50 hover:bg-bronze/40 border border-gold-fracture/40 hover:border-gold-antique/40 cursor-pointer group transition-all"
            >
              <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-gold-antique/20 shadow-md">
                <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Play className="w-5 h-5 fill-gold-champagne text-gold-champagne" />
                </div>
              </div>
              <div className="overflow-hidden">
                <h4 className="text-sm font-medium text-gold-warm group-hover:text-gold-champagne truncate transition-colors">
                  {track.title}
                </h4>
                <p className="text-xs text-sonora-muted truncate">{track.artistName}</p>
                <span className="text-[10px] font-mono text-gold-antique/80 uppercase">
                  {track.licenseType.replace("_", " ")}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};


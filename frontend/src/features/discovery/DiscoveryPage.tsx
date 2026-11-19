import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Sparkles, List, LayoutGrid } from "lucide-react";
import { api } from "../../services/api.js";
import { usePlayerStore } from "../../stores/playerStore.js";
import { SonoraTrackCard, SonoraTrackRow } from "../../components/music/SonoraTrackCard.js";

export const DiscoveryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedMood = searchParams.get("mood") || "all";
  const [viewMode, setViewMode] = useState<"row" | "grid">("grid");
  const { currentTrack, isPlaying } = usePlayerStore();

  const { data: discoverData } = useQuery({
    queryKey: ["discover"],
    queryFn: () => api.getDiscover(),
  });

  const { data: moodTracks, isLoading: isMoodLoading } = useQuery({
    queryKey: ["moodTracks", selectedMood],
    queryFn: () => (selectedMood === "all" ? null : api.getTracksByMood(selectedMood)),
    enabled: selectedMood !== "all",
  });

  const displayTracks = selectedMood === "all" ? discoverData?.trendingTracks || [] : moodTracks || [];

  return (
    <div className="space-y-10 pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* Editorial Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bronze/60 border border-gold-antique/20 text-xs font-mono text-gold-champagne tracking-widest uppercase mb-3">
          <Sparkles className="w-3 h-3 text-gold-antique" />
          Indian Music Discovery
        </div>
        <h1 className="font-editorial text-3xl sm:text-5xl font-extrabold text-gold-champagne mb-2">
          Explore the Sound of India
        </h1>
        <p className="text-sm text-sonora-muted max-w-2xl">
          Discover Bollywood chartbusters, high-energy Punjabi anthems, soulful Sufi poetry, and timeless sitar ragas.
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
          All Indian Moods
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
        <h2 className="font-editorial text-xl font-bold text-gold-warm mb-4">Indian Musical Traditions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
          {discoverData?.genres.map((genre) => (
            <div
              key={genre.id}
              onClick={() => setSearchParams({ mood: genre.id })}
              className="p-4 rounded-2xl bg-charcoal/80 border border-gold-fracture/60 hover:border-gold-antique/40 transition-all hover:bg-bronze/30 group cursor-pointer"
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
          <div className="flex items-center gap-2">
            <h2 className="font-editorial text-xl font-bold text-gold-warm">
              {selectedMood === "all" ? "Spotlight Indian Selections" : `Tracks for ${selectedMood.replace("-", " ")}`}
            </h2>
            <span className="text-xs font-mono text-sonora-muted">({displayTracks.length} Works)</span>
          </div>

          <div className="flex items-center gap-2">
            {/* View Switcher */}
            <div className="flex items-center rounded-xl bg-obsidian border border-gold-fracture/60 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === "grid" ? "bg-bronze text-gold-champagne shadow-sm" : "text-sonora-muted hover:text-gold-warm"
                }`}
                title="Vinyl Sleeve Grid"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("row")}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === "row" ? "bg-bronze text-gold-champagne shadow-sm" : "text-sonora-muted hover:text-gold-warm"
                }`}
                title="Editorial Rows"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {isMoodLoading ? (
          <p className="text-xs text-gold-antique animate-pulse">Loading tracks from Studio Catalog...</p>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {displayTracks.map((track) => (
              <SonoraTrackCard
                key={track.id}
                track={track}
                queueContext={displayTracks}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {displayTracks.map((track, idx) => (
              <SonoraTrackRow
                key={track.id}
                track={track}
                index={idx}
                queueContext={displayTracks}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

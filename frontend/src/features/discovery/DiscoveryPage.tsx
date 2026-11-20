import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { 
  Sparkles, 
  Flame, 
  Globe, 
  Heart, 
  Moon, 
  Radio, 
  Disc, 
  Play, 
  Pause, 
  Search, 
  LayoutGrid, 
  List,
  Trophy
} from "lucide-react";
import { usePlayerStore } from "../../stores/playerStore.js";
import { SonoraTrackCard, SonoraTrackRow } from "../../components/music/SonoraTrackCard.js";
import { 
  TOP_100_BOLLYWOOD, 
  TOP_50_GLOBAL, 
  MOOD_VAULT_STATIONS, 
  RankedTrack 
} from "./curatedCatalog.js";

type MainTab = "top-100-bollywood" | "top-50-global" | "your-mood";

export const DiscoveryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get("tab") as MainTab) || "top-100-bollywood";
  const [activeTab, setActiveTab] = useState<MainTab>(initialTab);
  const [selectedMoodId, setSelectedMoodId] = useState<string>("lofi-midnight");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "row">("grid");

  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayerStore();

  const handleTabChange = (tab: MainTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Determine which track list to show
  let baseTracks: RankedTrack[] = [];
  if (activeTab === "top-100-bollywood") {
    baseTracks = TOP_100_BOLLYWOOD;
  } else if (activeTab === "top-50-global") {
    baseTracks = TOP_50_GLOBAL;
  } else {
    const station = MOOD_VAULT_STATIONS.find((s) => s.id === selectedMoodId) || MOOD_VAULT_STATIONS[0];
    baseTracks = station.tracks;
  }

  // Filter by query if user is typing
  const filteredTracks = searchQuery.trim()
    ? baseTracks.filter(
        (t) =>
          t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.artistName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (t.albumTitle && t.albumTitle.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : baseTracks;

  return (
    <div className="space-y-8 pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* 1. Archival Vault Grand Editorial Header */}
      <div className="relative border-b border-gold-antique/20 pb-8 pt-2">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-bronze/70 border border-gold-antique/30 text-[11px] font-mono tracking-widest text-gold-champagne uppercase shadow-sm">
              <Trophy className="w-3.5 h-3.5 text-gold-antique" />
              <span>THE SECOND PAGE • ARCHIVAL MUSIC VAULT</span>
            </div>

            <h1 className="font-reporter text-3xl sm:text-5xl lg:text-6xl font-bold text-gold-warm tracking-tight">
              India's Top 100, Global 50 & Mood Vault
            </h1>

            <p className="text-sm sm:text-base text-sonora-muted max-w-2xl font-light">
              Official studio master recordings, ranked and curated. Explore India's Top 100 Bollywood chartbusters, 
              Top 50 Billboard smashes, and late-night acoustic mood reveries.
            </p>
          </div>

          {/* Quick Search in Vault */}
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sonora-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in this archive..."
              className="w-full bg-charcoal/80 border border-gold-antique/30 rounded-full pl-10 pr-4 py-2 text-xs text-gold-warm placeholder-sonora-muted/70 focus:outline-none focus:border-gold-champagne shadow-inner"
            />
          </div>
        </div>

        {/* 2. Primary Navigation Tabs: Top 100 Bollywood, Top 50 Global, Your Mood */}
        <div className="flex items-center justify-between gap-4 mt-8 flex-wrap">
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-charcoal/90 border border-gold-antique/25 backdrop-blur-xl">
            <button
              onClick={() => handleTabChange("top-100-bollywood")}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === "top-100-bollywood"
                  ? "bg-gradient-to-r from-gold-antique via-gold-champagne to-gold-antique text-obsidian shadow-gold"
                  : "text-sonora-muted hover:text-gold-champagne hover:bg-white/5"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>India's Top 100 Bollywood</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-obsidian/30 ml-1">100</span>
            </button>

            <button
              onClick={() => handleTabChange("top-50-global")}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === "top-50-global"
                  ? "bg-gradient-to-r from-gold-antique via-gold-champagne to-gold-antique text-obsidian shadow-gold"
                  : "text-sonora-muted hover:text-gold-champagne hover:bg-white/5"
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Top 50 Global & Billboard</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-obsidian/30 ml-1">50</span>
            </button>

            <button
              onClick={() => handleTabChange("your-mood")}
              className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === "your-mood"
                  ? "bg-gradient-to-r from-gold-antique via-gold-champagne to-gold-antique text-obsidian shadow-gold"
                  : "text-sonora-muted hover:text-gold-champagne hover:bg-white/5"
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>Your Mood Vault</span>
            </button>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-charcoal/80 border border-gold-antique/20">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "grid" ? "bg-bronze text-gold-champagne shadow-sm" : "text-sonora-muted hover:text-gold-warm"
              }`}
              title="Vinyl Sleeves Grid"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("row")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "row" ? "bg-bronze text-gold-champagne shadow-sm" : "text-sonora-muted hover:text-gold-warm"
              }`}
              title="Ranked Editorial List"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Mood Station Sub-Bar (When "Your Mood" Tab is Active) */}
      {activeTab === "your-mood" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {MOOD_VAULT_STATIONS.map((station) => {
              const isSelected = selectedMoodId === station.id;
              return (
                <div
                  key={station.id}
                  onClick={() => setSelectedMoodId(station.id)}
                  className={`p-4 rounded-2xl cursor-pointer transition-all border ${
                    isSelected
                      ? "bg-gradient-to-br from-bronze/90 to-charcoal border-gold-champagne shadow-gold -translate-y-1"
                      : "bg-charcoal/60 hover:bg-bronze/30 border-gold-antique/20 hover:border-gold-antique/50"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-gold-antique animate-pulse" />
                    <h3 className="font-editorial text-sm font-bold text-gold-champagne">
                      {station.name}
                    </h3>
                  </div>
                  <p className="text-[11px] text-sonora-muted line-clamp-2 leading-relaxed">
                    {station.tagline}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Display Counter & Active Category Seal */}
      <div className="flex items-center justify-between text-xs font-mono text-sonora-muted">
        <span className="text-gold-antique">
          Showing {filteredTracks.length} genuine studio master recordings
        </span>
        <span className="uppercase">
          {activeTab === "top-100-bollywood"
            ? "India's Official Hot 100"
            : activeTab === "top-50-global"
            ? "Billboard Global 50"
            : "Sonic Mood Archive"}
        </span>
      </div>

      {/* 5. Track Exhibition (Grid or Ranked Row) */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
          {filteredTracks.map((track) => (
            <div key={track.id} className="relative group">
              {/* Rank Seal Badge */}
              <div className="absolute top-2 left-2 z-30 pointer-events-none">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold tracking-tight shadow-md border ${
                    track.rank <= 3
                      ? "bg-gradient-to-r from-gold-antique to-gold-champagne text-obsidian border-gold-warm"
                      : "bg-obsidian/90 text-gold-antique border-gold-antique/30"
                  }`}
                >
                  #{track.rank}
                </span>
              </div>

              <SonoraTrackCard
                track={track}
                queueContext={filteredTracks}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredTracks.map((track, idx) => (
            <div key={track.id} className="relative flex items-center">
              {/* Rank Position */}
              <div className="w-8 shrink-0 text-center font-mono text-xs font-bold text-gold-antique/80">
                #{track.rank}
              </div>
              <div className="flex-1">
                <SonoraTrackRow
                  track={track}
                  index={idx}
                  queueContext={filteredTracks}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

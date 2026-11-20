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
    <div className="space-y-12 pb-44 max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 pt-6 select-none">
      {/* 1. Archival Vault Grand Editorial Header */}
      <div className="relative border-b border-white/10 pb-10 pt-2 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ccff00]/10 border border-[#ccff00]/30 text-[11px] font-mono font-bold tracking-widest text-[#ccff00] uppercase shadow-sm">
              <Trophy className="w-3.5 h-3.5 text-[#ccff00]" />
              <span>THE ARCHIVAL MUSIC VAULT</span>
            </div>

            <h1 className="font-reporter text-4xl sm:text-6xl font-bold text-white tracking-tight">
              India's Top 100, Global 50 & <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ccff00] via-[#a3e635] to-[#4ade80]">Mood Vault</span>
            </h1>

            <p className="text-sm sm:text-base text-sonora-muted max-w-2xl font-light leading-relaxed">
              Expansive, uncompressed studio masters. Explore India's Top 100 Bollywood chartbusters, 
              Billboard Global 50 hits, and acoustic mood sanctuaries.
            </p>
          </div>

          {/* Quick Search in Vault */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a3e635]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in this archive..."
              className="w-full bg-charcoal/90 border border-white/10 focus:border-[#ccff00] rounded-full pl-11 pr-5 py-2.5 text-xs text-white placeholder-sonora-muted focus:outline-none shadow-inner transition-colors"
            />
          </div>
        </div>

        {/* 2. Primary Navigation Tabs: Top 100 Bollywood, Top 50 Global, Your Mood */}
        <div className="flex items-center justify-between gap-4 flex-wrap pt-2">
          <div className="flex items-center gap-3 p-1.5 rounded-2xl bg-charcoal/90 border border-white/10 backdrop-blur-xl">
            <button
              onClick={() => handleTabChange("top-100-bollywood")}
              className={`px-6 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === "top-100-bollywood"
                  ? "bg-gradient-to-r from-[#ccff00] via-[#a3e635] to-[#ccff00] text-obsidian shadow-[0_0_20px_rgba(204,255,0,0.3)] font-bold"
                  : "text-sonora-muted hover:text-[#ccff00] hover:bg-white/5"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>India's Top 100 Bollywood</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-obsidian/40 ml-1">100</span>
            </button>

            <button
              onClick={() => handleTabChange("top-50-global")}
              className={`px-6 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === "top-50-global"
                  ? "bg-gradient-to-r from-[#ccff00] via-[#a3e635] to-[#ccff00] text-obsidian shadow-[0_0_20px_rgba(204,255,0,0.3)] font-bold"
                  : "text-sonora-muted hover:text-[#ccff00] hover:bg-white/5"
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Top 50 Global & Billboard</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-obsidian/40 ml-1">50</span>
            </button>

            <button
              onClick={() => handleTabChange("your-mood")}
              className={`px-6 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === "your-mood"
                  ? "bg-gradient-to-r from-[#ccff00] via-[#a3e635] to-[#ccff00] text-obsidian shadow-[0_0_20px_rgba(204,255,0,0.3)] font-bold"
                  : "text-sonora-muted hover:text-[#ccff00] hover:bg-white/5"
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>Your Mood Vault</span>
            </button>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-charcoal/80 border border-white/10">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "grid" ? "bg-[#ccff00] text-obsidian shadow-sm" : "text-sonora-muted hover:text-[#ccff00]"
              }`}
              title="Vinyl Sleeves Grid"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("row")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "row" ? "bg-[#ccff00] text-obsidian shadow-sm" : "text-sonora-muted hover:text-[#ccff00]"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {MOOD_VAULT_STATIONS.map((station) => {
              const isSelected = selectedMoodId === station.id;
              return (
                <div
                  key={station.id}
                  onClick={() => setSelectedMoodId(station.id)}
                  className={`p-6 rounded-3xl cursor-pointer transition-all border ${
                    isSelected
                      ? "bg-gradient-to-br from-[#182012] via-charcoal to-obsidian border-[#ccff00] shadow-[0_10px_35px_rgba(204,255,0,0.25)] -translate-y-1"
                      : "bg-charcoal/60 hover:bg-bronze/30 border-white/10 hover:border-[#a3e635]/50"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-[#ccff00] animate-pulse" />
                    <h3 className="font-reporter text-base font-bold text-[#ccff00]">
                      {station.name}
                    </h3>
                  </div>
                  <p className="text-xs text-sonora-muted line-clamp-2 leading-relaxed">
                    {station.tagline}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Display Counter & Active Category Seal */}
      <div className="flex items-center justify-between text-xs font-mono text-sonora-muted px-1">
        <span className="text-[#a3e635]">
          Showing {filteredTracks.length} genuine studio master recordings
        </span>
        <span className="uppercase text-sonora-muted/80">
          {activeTab === "top-100-bollywood"
            ? "India's Official Hot 100"
            : activeTab === "top-50-global"
            ? "Billboard Global 50"
            : "Sonic Mood Archive"}
        </span>
      </div>

      {/* 5. Spacious, Airy Track Exhibition */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
          {filteredTracks.map((track) => (
            <div key={track.id} className="relative group">
              {/* Rank Seal Badge */}
              <div className="absolute top-2 left-2 z-30 pointer-events-none">
                <span
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold tracking-tight shadow-md border ${
                    track.rank <= 3
                      ? "bg-gradient-to-r from-[#ccff00] to-[#a3e635] text-obsidian border-[#ccff00] shadow-[0_0_12px_rgba(204,255,0,0.5)]"
                      : "bg-obsidian/90 text-[#a3e635] border-[#a3e635]/30"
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTracks.map((track, idx) => (
            <div key={track.id} className="relative flex items-center">
              {/* Rank Position */}
              <div className="w-10 shrink-0 text-center font-mono text-xs font-bold text-[#ccff00]/90">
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

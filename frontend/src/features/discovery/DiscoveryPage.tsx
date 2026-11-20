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
      {/* 1. Archival Vault Grand Header */}
      <div className="relative border-b border-white/10 pb-10 pt-2 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-mono font-bold tracking-widest text-white uppercase shadow-sm">
              <Trophy className="w-3.5 h-3.5 text-white" />
              <span>THE ARCHIVAL MUSIC VAULT</span>
            </div>

            <h1 className="font-sans font-black text-4xl sm:text-6xl text-white tracking-tight uppercase">
              INDIA'S TOP 100, GLOBAL 50 & MOOD VAULT
            </h1>

            <p className="text-sm sm:text-base text-neutral-400 max-w-2xl font-light leading-relaxed">
              Expansive, uncompressed studio masters. Explore India's Top 100 Bollywood chartbusters, 
              Billboard Global 50 hits, and acoustic mood sanctuaries.
            </p>
          </div>

          {/* Quick Search in Vault */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in this archive..."
              className="w-full bg-neutral-900 border border-white/10 focus:border-white rounded-full pl-11 pr-5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* 2. Primary Navigation Tabs: Top 100 Bollywood, Top 50 Global, Your Mood */}
        <div className="flex items-center justify-between gap-4 flex-wrap pt-2">
          <div className="flex items-center gap-3 p-1.5 rounded-2xl bg-neutral-900 border border-white/10 backdrop-blur-xl">
            <button
              onClick={() => handleTabChange("top-100-bollywood")}
              className={`px-6 py-3 rounded-xl text-xs sm:text-sm font-bold uppercase transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === "top-100-bollywood"
                  ? "bg-white text-black shadow-lg"
                  : "text-neutral-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>India's Top 100 Bollywood</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-neutral-800 text-white ml-1">100</span>
            </button>

            <button
              onClick={() => handleTabChange("top-50-global")}
              className={`px-6 py-3 rounded-xl text-xs sm:text-sm font-bold uppercase transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === "top-50-global"
                  ? "bg-white text-black shadow-lg"
                  : "text-neutral-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Top 50 Global & Billboard</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-neutral-800 text-white ml-1">50</span>
            </button>

            <button
              onClick={() => handleTabChange("your-mood")}
              className={`px-6 py-3 rounded-xl text-xs sm:text-sm font-bold uppercase transition-all flex items-center gap-2.5 cursor-pointer ${
                activeTab === "your-mood"
                  ? "bg-white text-black shadow-lg"
                  : "text-neutral-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Moon className="w-4 h-4" />
              <span>Your Mood Vault</span>
            </button>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-neutral-900 border border-white/10">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "grid" ? "bg-white text-black shadow-sm" : "text-neutral-400 hover:text-white"
              }`}
              title="Vinyl Sleeves Grid"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("row")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "row" ? "bg-white text-black shadow-sm" : "text-neutral-400 hover:text-white"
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
                      ? "bg-neutral-800 border-white text-white shadow-2xl -translate-y-1"
                      : "bg-neutral-900 hover:bg-neutral-800/60 border-white/10 hover:border-white/30 text-neutral-300"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-white" />
                    <h3 className="font-sans font-bold text-base text-white uppercase">
                      {station.name}
                    </h3>
                  </div>
                  <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed font-light">
                    {station.tagline}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Display Counter & Active Category Seal */}
      <div className="flex items-center justify-between text-xs font-mono text-neutral-400 px-1">
        <span className="text-white font-medium">
          Showing {filteredTracks.length} genuine studio master recordings
        </span>
        <span className="uppercase text-neutral-500">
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
                      ? "bg-white text-black border-white font-black"
                      : "bg-neutral-900 text-white border-white/20"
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
              <div className="w-10 shrink-0 text-center font-mono text-xs font-bold text-neutral-300">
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

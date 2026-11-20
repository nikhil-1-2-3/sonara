import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { 
  Sparkles, 
  ChevronRight, 
  Flame, 
  Globe, 
  Heart, 
  Music2, 
  Trophy,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { api } from "../../services/api.js";
import { usePlayerStore } from "../../stores/playerStore.js";
import { useAuthStore } from "../../stores/authStore.js";
import { useUserTasteStore } from "../../stores/userTasteStore.js";
import { KintsugiDivider } from "../../components/common/KintsugiDivider.js";
import { SonoraTrackCard } from "../../components/music/SonoraTrackCard.js";
import { NightyRetroStudioHero } from "./components/NightyRetroStudioHero.js";
import { FAMOUS_MASTER_HITS } from "./components/MasterStudioHero.js";
import { KineticMarqueeRibbon } from "./components/KineticMarqueeRibbon.js";
import { AnimatedMoodBoxes } from "./components/AnimatedMoodBoxes.js";
import { TOP_100_BOLLYWOOD, TOP_50_GLOBAL } from "../discovery/curatedCatalog.js";

export const HomePage: React.FC = () => {
  const { currentTrack, isPlaying } = usePlayerStore();
  const { user } = useAuthStore();
  const { getPersonalizedRecommendations, history, likedTracks } = useUserTasteStore();

  const [showFullTop100, setShowFullTop100] = useState(false);
  const [showFullTop50, setShowFullTop50] = useState(false);

  const { data: discoverData } = useQuery({
    queryKey: ["discover"],
    queryFn: () => api.getDiscover(),
  });

  const trendingTracks = (discoverData?.trendingTracks && discoverData.trendingTracks.length > 0)
    ? discoverData.trendingTracks
    : FAMOUS_MASTER_HITS;

  // Personalized recommendations from interaction cache
  const personalizedTracks = getPersonalizedRecommendations(trendingTracks, 6);

  const displayedTop100 = showFullTop100 ? TOP_100_BOLLYWOOD : TOP_100_BOLLYWOOD.slice(0, 12);
  const displayedTop50 = showFullTop50 ? TOP_50_GLOBAL : TOP_50_GLOBAL.slice(0, 12);

  return (
    <div className="space-y-24 sm:space-y-36 pb-48 max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 pt-6">
      
      {/* 1. AUTHENTIC RETRO STUDIO HERO IN NIGHTY TYPEFACE & NEON LIGHT YELLOW */}
      <section className="relative">
        <NightyRetroStudioHero />
      </section>

      {/* 2. KINETIC SOUND RIBBON (Gliding Infinite Masters in Continuous Motion) */}
      <section className="-mx-6 sm:-mx-10 lg:-mx-12">
        <KineticMarqueeRibbon tracks={trendingTracks} />
      </section>

      <KintsugiDivider />

      {/* 3. ON-PAGE CURATED MOOD SANCTUARIES (SPACIOUS 3D MOOD BOXES) */}
      <section className="relative">
        <AnimatedMoodBoxes />
      </section>

      <KintsugiDivider />

      {/* 4. INDIA'S TOP 100 BOLLYWOOD MASTERS (EXPANSIVE & SPACIOUS) */}
      <section className="space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-white/10 pb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FAFF00]/10 border border-[#FAFF00]/30 text-xs font-mono font-bold tracking-widest text-[#FAFF00] uppercase mb-1">
              <Trophy className="w-3.5 h-3.5 text-[#FAFF00]" />
              <span>OFFICIAL INDIAN HIT PARADE</span>
            </div>
            <h2 className="font-nighty text-4xl sm:text-5xl lg:text-6xl text-white tracking-wide">
              India's Top 100 Bollywood Masters
            </h2>
            <p className="text-sm sm:text-base text-neutral-400 max-w-2xl font-light leading-relaxed">
              Ranked from #1 blockbuster anthems to legendary timeless film scores. Direct uncompressed streaming.
            </p>
          </div>

          <button
            onClick={() => setShowFullTop100(!showFullTop100)}
            className="px-6 py-3 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white border border-white/20 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2.5 transition-all cursor-pointer hover:border-[#FAFF00]/40 shrink-0"
          >
            <span>{showFullTop100 ? "Collapse to Top 12" : "View All 100 Bollywood Songs"}</span>
            {showFullTop100 ? <ChevronUp className="w-4 h-4 text-[#FAFF00]" /> : <ChevronDown className="w-4 h-4 text-[#FAFF00]" />}
          </button>
        </div>

        {/* Spacious, Generously Padded Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 sm:gap-8">
          {displayedTop100.map((track) => (
            <div key={track.id} className="relative group">
              {/* Rank Badge */}
              <div className="absolute top-2.5 left-2.5 z-30 pointer-events-none">
                <span
                  className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-black tracking-tight border ${
                    track.rank <= 3
                      ? "bg-[#FAFF00] text-black border-[#FAFF00] shadow-[0_0_12px_rgba(250,255,0,0.4)]"
                      : "bg-neutral-900 text-white border-white/20"
                  }`}
                >
                  #{track.rank}
                </span>
              </div>

              <SonoraTrackCard
                track={track}
                queueContext={TOP_100_BOLLYWOOD}
              />
            </div>
          ))}
        </div>
      </section>

      <KintsugiDivider />

      {/* 5. TOP 50 GLOBAL & BILLBOARD HITS */}
      <section className="space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-white/10 pb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FAFF00]/10 border border-[#FAFF00]/30 text-xs font-mono font-bold tracking-widest text-[#FAFF00] uppercase mb-1">
              <Globe className="w-3.5 h-3.5 text-[#FAFF00]" />
              <span>GLOBAL BILLBOARD 50</span>
            </div>
            <h2 className="font-nighty text-4xl sm:text-5xl lg:text-6xl text-white tracking-wide">
              Top 50 International Smash Hits
            </h2>
            <p className="text-sm sm:text-base text-neutral-400 max-w-2xl font-light leading-relaxed">
              Chart-topping global anthems from The Weeknd, Taylor Swift, Ed Sheeran, and Billie Eilish.
            </p>
          </div>

          <button
            onClick={() => setShowFullTop50(!showFullTop50)}
            className="px-6 py-3 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white border border-white/20 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2.5 transition-all cursor-pointer hover:border-[#FAFF00]/40 shrink-0"
          >
            <span>{showFullTop50 ? "Collapse to Top 12" : "View All 50 Global Hits"}</span>
            {showFullTop50 ? <ChevronUp className="w-4 h-4 text-[#FAFF00]" /> : <ChevronDown className="w-4 h-4 text-[#FAFF00]" />}
          </button>
        </div>

        {/* Spacious Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 sm:gap-8">
          {displayedTop50.map((track) => (
            <div key={track.id} className="relative group">
              <div className="absolute top-2.5 left-2.5 z-30 pointer-events-none">
                <span
                  className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-black tracking-tight border ${
                    track.rank <= 3
                      ? "bg-[#FAFF00] text-black border-[#FAFF00] shadow-[0_0_12px_rgba(250,255,0,0.4)]"
                      : "bg-neutral-900 text-white border-white/20"
                  }`}
                >
                  #{track.rank}
                </span>
              </div>

              <SonoraTrackCard
                track={track}
                queueContext={TOP_50_GLOBAL}
              />
            </div>
          ))}
        </div>
      </section>

      <KintsugiDivider />

      {/* 6. PERSONALIZED TASTE PROFILE */}
      <section className="space-y-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b border-white/10 pb-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FAFF00] animate-pulse" />
              <span className="font-mono font-bold text-xs uppercase tracking-widest text-[#FAFF00]">
                {history.length > 0 ? "Tailored to Your Sonic Profile" : "Personalized For Your Taste"}
              </span>
            </div>
            <h2 className="font-nighty text-3xl sm:text-4xl lg:text-5xl text-white tracking-wide">
              {history.length > 0 ? "Because You Listened to Studio Masters" : "Curator Archival Collections"}
            </h2>
          </div>

          <Link
            to="/discover"
            className="text-xs font-mono text-[#FAFF00] hover:text-white flex items-center gap-2 transition-colors group px-5 py-2.5 rounded-full bg-neutral-900 border border-white/10 hover:border-[#FAFF00]/40"
          >
            <span>BROWSE ARCHIVE VAULT</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Spacious, uncompressed grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 sm:gap-8">
          {personalizedTracks.map((track) => (
            <SonoraTrackCard
              key={track.id}
              track={track}
              queueContext={personalizedTracks}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

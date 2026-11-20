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
import { ChicEditorialHero } from "./components/ChicEditorialHero.js";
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
    <div className="space-y-12 sm:space-y-16 pb-40 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
      
      {/* 1. CHIC EDITORIAL HERO (LEFT: WARM WISH & USER NAME, POWDER PINK PALETTE | RIGHT: SCALLOPED PHONE & FLOATING MUSIC BALLS) */}
      <section className="relative">
        <ChicEditorialHero />
      </section>

      {/* 2. KINETIC SOUND RIBBON (Gliding Infinite Masters in Continuous Motion) */}
      <section className="-mx-4 sm:-mx-6 lg:-mx-8">
        <KineticMarqueeRibbon tracks={trendingTracks} />
      </section>

      <KintsugiDivider />

      {/* 3. ON-PAGE ANIMATED MOOD BOXES (DESI LO-FI, PUNJABI HEAT, SUFI ROMANTIC, LATE NIGHT DRIVE) */}
      <AnimatedMoodBoxes />

      <KintsugiDivider />

      {/* 4. INDIA'S TOP 100 BOLLYWOOD (SPACIOUS & EXPANDABLE ON MAIN PAGE) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-mono font-bold tracking-widest text-white uppercase mb-2">
              <Trophy className="w-3.5 h-3.5 text-[#FFAEC5]" />
              <span>OFFICIAL INDIAN HIT PARADE</span>
            </div>
            <h2 className="font-sans font-black text-3xl sm:text-4xl text-white tracking-tight uppercase">
              India's Top 100 Bollywood Masters
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-xl font-light mt-1">
              Ranked from #1 blockbusters to legendary film scores. Instant streaming on this page.
            </p>
          </div>

          <button
            onClick={() => setShowFullTop100(!showFullTop100)}
            className="px-5 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white border border-white/20 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
          >
            <span>{showFullTop100 ? "Collapse to Top 12" : "View All 100 Bollywood Songs"}</span>
            {showFullTop100 ? <ChevronUp className="w-4 h-4 text-[#FFAEC5]" /> : <ChevronDown className="w-4 h-4 text-[#FFAEC5]" />}
          </button>
        </div>

        {/* Spacious Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 sm:gap-6">
          {displayedTop100.map((track) => (
            <div key={track.id} className="relative group">
              {/* Rank Badge */}
              <div className="absolute top-2 left-2 z-30 pointer-events-none">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold tracking-tight border ${
                    track.rank <= 3
                      ? "bg-[#FFAEC5] text-black border-[#FFAEC5] font-black"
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

      {/* 5. TOP 50 GLOBAL & BILLBOARD HITS (DIRECTLY ON MAIN PAGE) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-mono font-bold tracking-widest text-white uppercase mb-2">
              <Globe className="w-3.5 h-3.5 text-[#FFAEC5]" />
              <span>GLOBAL BILLBOARD 50</span>
            </div>
            <h2 className="font-sans font-black text-3xl sm:text-4xl text-white tracking-tight uppercase">
              Top 50 International Smash Hits
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-xl font-light mt-1">
              Chart-topping global anthems from The Weeknd, Taylor Swift, Ed Sheeran, and Billie Eilish.
            </p>
          </div>

          <button
            onClick={() => setShowFullTop50(!showFullTop50)}
            className="px-5 py-2.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white border border-white/20 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
          >
            <span>{showFullTop50 ? "Collapse to Top 12" : "View All 50 Global Hits"}</span>
            {showFullTop50 ? <ChevronUp className="w-4 h-4 text-[#FFAEC5]" /> : <ChevronDown className="w-4 h-4 text-[#FFAEC5]" />}
          </button>
        </div>

        {/* Spacious Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 sm:gap-6">
          {displayedTop50.map((track) => (
            <div key={track.id} className="relative group">
              <div className="absolute top-2 left-2 z-30 pointer-events-none">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold tracking-tight border ${
                    track.rank <= 3
                      ? "bg-[#FFAEC5] text-black border-[#FFAEC5] font-black"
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

      {/* 6. PERSONALIZED TASTE & USER INTERACTION CACHING */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-[#FFAEC5] animate-pulse" />
              <span className="font-sans font-bold text-xs uppercase tracking-wider text-neutral-400">
                {history.length > 0 ? "Tailored to Your Sonic Profile" : "Personalized For Your Taste"}
              </span>
            </div>
            <h2 className="font-sans font-black text-2xl sm:text-3xl text-white tracking-tight uppercase">
              {history.length > 0 ? "Because You Listened to Studio Masters" : "Curator Archival Collections"}
            </h2>
          </div>

          <Link
            to="/discover"
            className="text-xs font-mono text-neutral-400 hover:text-white flex items-center gap-1.5 transition-colors group"
          >
            <span>BROWSE ARCHIVE VAULT</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-[#FFAEC5]" />
          </Link>
        </div>

        {/* Minimal, elegant grid of bespoke vinyl sleeve cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 sm:gap-6">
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

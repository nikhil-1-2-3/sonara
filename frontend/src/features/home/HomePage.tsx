import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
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
import { MasterStudioHero, FAMOUS_MASTER_HITS } from "./components/MasterStudioHero.js";
import { KineticMarqueeRibbon } from "./components/KineticMarqueeRibbon.js";
import { AnimatedMoodBoxes } from "./components/AnimatedMoodBoxes.js";
import { TOP_100_BOLLYWOOD, TOP_50_GLOBAL } from "../discovery/curatedCatalog.js";

// Word-to-word staggered kinetic animation variants (Zero blurry glow)
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.05,
    },
  },
};

const wordVariants = {
  hidden: {
    opacity: 0,
    y: 28,
    scale: 0.9,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      damping: 18,
      stiffness: 140,
    },
  },
};

export const HomePage: React.FC = () => {
  const { currentTrack, isPlaying } = usePlayerStore();
  const { user } = useAuthStore();
  const isAuthenticated = !!user;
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

  // Compute warm wish with user name at the end
  const getWarmWish = () => {
    const hour = new Date().getHours();
    let prefix = "Time to relax";
    if (hour >= 5 && hour < 12) prefix = "Peaceful morning";
    else if (hour >= 12 && hour < 18) prefix = "Time to unwind";
    else prefix = "Time to relax";

    const name = user?.displayName || user?.username || "curator";
    return `${prefix}, ${name}`;
  };

  const words = getWarmWish().toUpperCase().split(" ");
  const displayedTop100 = showFullTop100 ? TOP_100_BOLLYWOOD : TOP_100_BOLLYWOOD.slice(0, 12);
  const displayedTop50 = showFullTop50 ? TOP_50_GLOBAL : TOP_50_GLOBAL.slice(0, 12);

  return (
    <div className="space-y-14 sm:space-y-20 pb-40 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      
      {/* 1. WORD-TO-WORD ANIMATED STRAIGHT BOLD HEADLINE (NO GLOW, NO CURSIVE) */}
      <section className="text-center pt-4 pb-2 select-none relative">
        {/* Clean Architectural Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 mb-5 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-[11px] font-mono font-bold tracking-widest text-white uppercase">
            {isAuthenticated ? `VIP ARCHIVE • ${user?.displayName || user?.username}` : `24-BIT STUDIO MASTER • SANCTUARY ACTIVE`}
          </span>
        </div>

        {/* Word to Word Animated Straight Bold Title */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-5 gap-y-1 max-w-5xl mx-auto"
        >
          {words.map((word, idx) => (
            <motion.span
              key={`${word}-${idx}`}
              variants={wordVariants}
              className="inline-block font-sans font-black text-5xl sm:text-7xl md:text-8xl lg:text-9xl text-white tracking-tight uppercase leading-none"
            >
              {word}
            </motion.span>
          ))}
        </motion.div>

        <p className="font-sans text-xs sm:text-sm md:text-base text-neutral-400 max-w-lg mx-auto font-normal tracking-wide mt-4">
          A universe sculpted from analog sound • Uncompressed studio recordings
        </p>
      </section>

      {/* 2. THE MASTER STUDIO HERO (CLEAN RECTANGULAR ALBUM SLEEVE • ZERO CIRCULAR DISC) */}
      <section className="relative">
        <MasterStudioHero />
      </section>

      {/* 3. KINETIC SOUND RIBBON (Gliding Infinite Masters in Continuous Motion) */}
      <section className="-mx-4 sm:-mx-6 lg:-mx-8">
        <KineticMarqueeRibbon tracks={trendingTracks} />
      </section>

      <KintsugiDivider />

      {/* 4. ON-PAGE ANIMATED MOOD BOXES (DESI LO-FI, PUNJABI HEAT, SUFI ROMANTIC, LATE NIGHT DRIVE) */}
      <AnimatedMoodBoxes />

      <KintsugiDivider />

      {/* 5. INDIA'S TOP 100 BOLLYWOOD (SPACIOUS & EXPANDABLE ON MAIN PAGE) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-mono font-bold tracking-widest text-white uppercase mb-2">
              <Trophy className="w-3.5 h-3.5 text-white" />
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
            className="px-5 py-2.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white border border-white/20 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
          >
            <span>{showFullTop100 ? "Collapse to Top 12" : "View All 100 Bollywood Songs"}</span>
            {showFullTop100 ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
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
                      ? "bg-white text-black border-white font-black"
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

      {/* 6. TOP 50 GLOBAL & BILLBOARD HITS (DIRECTLY ON MAIN PAGE) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-mono font-bold tracking-widest text-white uppercase mb-2">
              <Globe className="w-3.5 h-3.5 text-white" />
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
            className="px-5 py-2.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white border border-white/20 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
          >
            <span>{showFullTop50 ? "Collapse to Top 12" : "View All 50 Global Hits"}</span>
            {showFullTop50 ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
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
                      ? "bg-white text-black border-white font-black"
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

      {/* 7. PERSONALIZED TASTE & USER INTERACTION CACHING */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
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
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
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

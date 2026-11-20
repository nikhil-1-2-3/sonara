import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { 
  Sparkles, 
  Disc, 
  ChevronRight, 
  Flame, 
  Radio, 
  Trophy, 
  Globe, 
  Heart, 
  Music2, 
  Layers,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { api } from "../../services/api.js";
import { usePlayerStore } from "../../stores/playerStore.js";
import { useAuthStore } from "../../stores/authStore.js";
import { useUserTasteStore } from "../../stores/userTasteStore.js";
import { KintsugiDivider } from "../../components/common/KintsugiDivider.js";
import { SonoraTrackCard } from "../../components/music/SonoraTrackCard.js";
import { VinylTurntableHero, FAMOUS_MASTER_HITS } from "./components/VinylTurntableHero.js";
import { KineticMarqueeRibbon } from "./components/KineticMarqueeRibbon.js";
import { AnimatedMoodBoxes } from "./components/AnimatedMoodBoxes.js";
import { TOP_100_BOLLYWOOD, TOP_50_GLOBAL } from "../discovery/curatedCatalog.js";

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

  const displayedTop100 = showFullTop100 ? TOP_100_BOLLYWOOD : TOP_100_BOLLYWOOD.slice(0, 12);
  const displayedTop50 = showFullTop50 ? TOP_50_GLOBAL : TOP_50_GLOBAL.slice(0, 12);

  return (
    <div className="space-y-14 sm:space-y-20 pb-40 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-1">
      
      {/* 1. 3D ANIMATED NEON YELLOW-GREEN WARM WISHES HEADLINE WITH USER NAME */}
      <motion.section
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        style={{ perspective: 1200 }}
        className="text-center pt-4 pb-2 select-none relative"
      >
        {/* Neon Yellow-Green Status Tag */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#ccff00]/10 border border-[#ccff00]/40 shadow-[0_0_20px_rgba(204,255,0,0.25)] mb-4 backdrop-blur-xl">
          <span className="w-2 h-2 rounded-full bg-[#ccff00] animate-ping" />
          <span className="text-[10px] sm:text-[11px] font-mono font-bold tracking-widest text-[#ccff00] uppercase">
            {isAuthenticated ? `VIP ARCHIVE • ${user?.displayName || user?.username}` : `24-BIT STUDIO MASTER • SANCTUARY ACTIVE`}
          </span>
        </div>

        {/* 3D Floating Perspective Text */}
        <motion.div
          animate={{
            rotateX: [-3, 3, -3],
            rotateY: [-4, 4, -4],
            y: [-5, 5, -5],
          }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative inline-block"
        >
          <h1
            className="font-pepita text-6xl sm:text-8xl md:text-9xl lg:text-[9.5rem] tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-[#ccff00] via-[#a3e635] to-[#4ade80] leading-tight"
            style={{
              textShadow: `
                0 1px 0 #84cc16,
                0 2px 0 #65a30d,
                0 3px 0 #4d7c0f,
                0 4px 0 #3f6212,
                0 12px 35px rgba(204, 255, 0, 0.5),
                0 25px 80px rgba(163, 230, 53, 0.25)
              `,
            }}
          >
            {getWarmWish()}
          </h1>
        </motion.div>

        <p className="font-editorial text-xs sm:text-sm md:text-base text-[#a3e635]/90 max-w-lg mx-auto font-light tracking-wide mt-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
          A universe sculpted from analog sound • Touch the vinyl to stream
        </p>
      </motion.section>

      {/* 2. THE FOCAL MASTER VINYL TURNTABLE STAGE (RIGHT DISC, LEFT CONSOLE) */}
      <section className="relative">
        <VinylTurntableHero />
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ccff00]/10 border border-[#ccff00]/30 text-xs font-mono font-bold tracking-widest text-[#ccff00] uppercase mb-2">
              <Trophy className="w-3.5 h-3.5 text-[#ccff00]" />
              <span>OFFICIAL INDIAN HIT PARADE</span>
            </div>
            <h2 className="font-reporter text-3xl sm:text-4xl font-bold text-white tracking-tight">
              India's Top 100 <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ccff00] via-[#a3e635] to-[#4ade80]">Bollywood Masters</span>
            </h2>
            <p className="text-xs sm:text-sm text-sonora-muted max-w-xl font-light mt-1">
              Ranked from #1 blockbusters to legendary film scores. Full audio streaming with zero page switches.
            </p>
          </div>

          <button
            onClick={() => setShowFullTop100(!showFullTop100)}
            className="px-5 py-2.5 rounded-full bg-charcoal/90 hover:bg-[#182012] border border-[#a3e635]/40 hover:border-[#ccff00] text-[#ccff00] text-xs font-mono font-medium flex items-center gap-2 transition-all shadow-md self-start sm:self-auto cursor-pointer"
          >
            <span>{showFullTop100 ? "Collapse to Top 12" : "View All 100 Bollywood Songs"}</span>
            {showFullTop100 ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {/* Spacious 4-Column Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5 sm:gap-6">
          {displayedTop100.map((track) => (
            <div key={track.id} className="relative group">
              {/* Rank Seal Badge */}
              <div className="absolute top-2 left-2 z-30 pointer-events-none">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold tracking-tight shadow-md border ${
                    track.rank <= 3
                      ? "bg-gradient-to-r from-[#ccff00] to-[#a3e635] text-obsidian border-[#ccff00] shadow-[0_0_10px_rgba(204,255,0,0.4)]"
                      : "bg-obsidian/90 text-[#a3e635] border-[#a3e635]/30"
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ccff00]/10 border border-[#ccff00]/30 text-xs font-mono font-bold tracking-widest text-[#ccff00] uppercase mb-2">
              <Globe className="w-3.5 h-3.5 text-[#ccff00]" />
              <span>GLOBAL BILLBOARD 50</span>
            </div>
            <h2 className="font-reporter text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Top 50 International <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ccff00] via-[#a3e635] to-[#4ade80]">Smash Hits</span>
            </h2>
            <p className="text-xs sm:text-sm text-sonora-muted max-w-xl font-light mt-1">
              Chart-topping global anthems from The Weeknd, Taylor Swift, Ed Sheeran, and Billie Eilish.
            </p>
          </div>

          <button
            onClick={() => setShowFullTop50(!showFullTop50)}
            className="px-5 py-2.5 rounded-full bg-charcoal/90 hover:bg-[#182012] border border-[#a3e635]/40 hover:border-[#ccff00] text-[#ccff00] text-xs font-mono font-medium flex items-center gap-2 transition-all shadow-md self-start sm:self-auto cursor-pointer"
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
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold tracking-tight shadow-md border ${
                    track.rank <= 3
                      ? "bg-gradient-to-r from-[#ccff00] to-[#a3e635] text-obsidian border-[#ccff00] shadow-[0_0_10px_rgba(204,255,0,0.4)]"
                      : "bg-obsidian/90 text-[#a3e635] border-[#a3e635]/30"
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
              <span className="w-2 h-2 rounded-full bg-[#ccff00] animate-pulse" />
              <span className="font-pepita text-2xl text-[#ccff00]">
                {history.length > 0 ? "Tailored to Your Sonic Profile" : "Personalized For Your Taste"}
              </span>
            </div>
            <h2 className="font-reporter text-2xl sm:text-3xl font-bold text-white">
              {history.length > 0 ? "Because You Listened to Studio Masters" : "Curator Archival Collections"}
            </h2>
          </div>

          <Link
            to="/discover"
            className="text-xs font-mono text-[#a3e635] hover:text-[#ccff00] flex items-center gap-1.5 transition-colors group"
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

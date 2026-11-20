import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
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
  Layers 
} from "lucide-react";
import { api } from "../../services/api.js";
import { usePlayerStore } from "../../stores/playerStore.js";
import { useAuthStore } from "../../stores/authStore.js";
import { useUserTasteStore } from "../../stores/userTasteStore.js";
import { KintsugiDivider } from "../../components/common/KintsugiDivider.js";
import { SonoraTrackCard } from "../../components/music/SonoraTrackCard.js";
import { VinylTurntableHero, FAMOUS_MASTER_HITS } from "./components/VinylTurntableHero.js";
import { KineticMarqueeRibbon } from "./components/KineticMarqueeRibbon.js";

export const HomePage: React.FC = () => {
  const { currentTrack, isPlaying } = usePlayerStore();
  const { user } = useAuthStore();
  const isAuthenticated = !!user;
  const { getPersonalizedRecommendations, history, likedTracks } = useUserTasteStore();

  const { data: discoverData } = useQuery({
    queryKey: ["discover"],
    queryFn: () => api.getDiscover(),
  });

  const trendingTracks = (discoverData?.trendingTracks && discoverData.trendingTracks.length > 0)
    ? discoverData.trendingTracks
    : FAMOUS_MASTER_HITS;
  
  const hiddenGems = (discoverData?.hiddenGems && discoverData.hiddenGems.length > 0)
    ? discoverData.hiddenGems
    : FAMOUS_MASTER_HITS.slice(6);

  // Personalized tracks based on user interaction cache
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

  return (
    <div className="space-y-12 sm:space-y-16 pb-36 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-1">
      
      {/* 1. GRAND WARM WISHES IN LARGE ANIMATED CURSIVE SCRIPT WITH USER NAME */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="text-center pt-3 pb-2 select-none relative"
      >
        {/* Subtle Ambient Refractive Halo */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-28 bg-gold-antique/10 filter blur-3xl pointer-events-none rounded-full" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-charcoal/80 border border-gold-antique/30 backdrop-blur-xl mb-3 shadow-lg">
          <span className="w-2 h-2 rounded-full bg-gold-champagne animate-pulse" />
          <span className="text-[10px] sm:text-[11px] font-mono tracking-widest text-gold-champagne uppercase">
            {isAuthenticated ? `Welcome Back • Personal Sanctuary` : `Sonic Sanctuary • Guest Edition`}
          </span>
        </div>

        {/* The Grand Large Cursive Title */}
        <h1 className="font-pepita text-5xl sm:text-7xl md:text-8xl lg:text-9xl tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-gold-champagne via-[#FFF9EE] to-gold-antique animate-pulse [animation-duration:4s] drop-shadow-[0_12px_30px_rgba(224,197,139,0.35)] leading-tight">
          {getWarmWish()}
        </h1>

        <p className="font-editorial text-xs sm:text-sm md:text-base text-sonora-muted/90 max-w-lg mx-auto font-light tracking-wide mt-1">
          A universe sculpted from analog sound • Touch the vinyl to stream
        </p>
      </motion.section>

      {/* 2. THE FOCAL MASTER VINYL TURNTABLE STAGE */}
      <section className="relative">
        <VinylTurntableHero />
      </section>

      {/* 3. THE SECOND PAGE PORTAL BANNER (INDIA'S TOP 100, GLOBAL 50, MOOD VAULT) */}
      <section className="relative">
        <Link
          to="/discover"
          className="group block relative p-6 sm:p-8 rounded-3xl overflow-hidden border border-gold-antique/30 hover:border-gold-champagne bg-gradient-to-r from-charcoal via-bronze/40 to-obsidian transition-all duration-500 shadow-2xl hover:shadow-gold-lg hover:-translate-y-1"
        >
          {/* Luminous Sweep Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-gold-antique/5 via-gold-champagne/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-gold-antique/20 border border-gold-antique/40 text-[10px] font-mono tracking-widest text-gold-champagne uppercase">
                  THE SECOND PAGE
                </span>
                <span className="text-xs font-mono text-sonora-muted">
                  Full Curated Archive Vault
                </span>
              </div>

              <h3 className="font-reporter text-2xl sm:text-4xl font-bold text-gold-warm group-hover:text-gold-champagne transition-colors">
                Explore India's Top 100, Global 50 & Mood Vault
              </h3>

              <p className="text-xs sm:text-sm text-sonora-muted max-w-2xl font-light">
                Discover the complete ranked masterworks — from Bollywood #1 blockbusters to Billboard global hits and midnight acoustic mood reveries.
              </p>
            </div>

            {/* Badges & Action Pill */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-obsidian/80 border border-gold-antique/20 text-xs font-mono text-gold-warm">
                  100 Bollywood
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-obsidian/80 border border-gold-antique/20 text-xs font-mono text-gold-warm">
                  50 Global
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-obsidian/80 border border-gold-antique/20 text-xs font-mono text-gold-warm">
                  4 Moods
                </span>
              </div>

              <div className="px-5 py-3 rounded-full bg-gradient-to-r from-gold-antique to-gold-champagne text-obsidian font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-gold group-hover:scale-105 transition-all">
                <span>ENTER SECOND PAGE</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </Link>
      </section>

      {/* 4. KINETIC SOUND RIBBON (Gliding Infinite Masters in Continuous Motion) */}
      <section className="-mx-4 sm:-mx-6 lg:-mx-8">
        <KineticMarqueeRibbon tracks={trendingTracks} />
      </section>

      <KintsugiDivider />

      {/* 5. PERSONALIZED TASTE & RECENT INTERACTIONS (Interaction Caching) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-gold-champagne animate-pulse" />
              <span className="font-pepita text-2xl text-gold-champagne">
                {history.length > 0 ? "Tailored to Your Sonic Profile" : "Curator Archival Collections"}
              </span>
            </div>
            <h2 className="font-reporter text-2xl sm:text-3xl font-bold text-gold-warm">
              {history.length > 0 ? "Because You Listened to Studio Masters" : "Featured Studio Master Recordings"}
            </h2>
          </div>

          <Link
            to="/discover"
            className="text-xs font-mono text-gold-antique hover:text-gold-champagne flex items-center gap-1.5 transition-colors group"
          >
            <span>VIEW ALL 100 WORKS</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Minimal, elegant grid of bespoke vinyl sleeve cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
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

import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { 
  Sparkles, 
  Disc, 
  ChevronRight, 
  Music2 
} from "lucide-react";
import { api } from "../../services/api.js";
import { usePlayerStore } from "../../stores/playerStore.js";
import { KintsugiDivider } from "../../components/common/KintsugiDivider.js";
import { SonoraTrackCard } from "../../components/music/SonoraTrackCard.js";
import { VinylTurntableHero } from "./components/VinylTurntableHero.js";
import { KineticMarqueeRibbon } from "./components/KineticMarqueeRibbon.js";

export const HomePage: React.FC = () => {
  const { currentTrack, isPlaying } = usePlayerStore();

  const { data: discoverData } = useQuery({
    queryKey: ["discover"],
    queryFn: () => api.getDiscover(),
  });

  const trendingTracks = discoverData?.trendingTracks || [];
  const hiddenGems = discoverData?.hiddenGems || [];

  return (
    <div className="space-y-10 sm:space-y-14 pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
      {/* 1. The Focal Master Vinyl Turntable Stage (Glassmorphism & Circular Disc with Randomizer) */}
      <section>
        <VinylTurntableHero />
      </section>

      {/* 2. Kinetic Sound Ribbon (Gliding Infinite Masters in Motion) */}
      <section className="-mx-4 sm:-mx-6 lg:-mx-8">
        <KineticMarqueeRibbon tracks={trendingTracks} />
      </section>

      <KintsugiDivider />

      {/* 3. Curated Masterworks & Hidden Gems (Refined Vinyl Sleeve Cards) */}
      <section>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-6">
          <div>
            <span className="font-pepita text-2xl text-gold-champagne block">
              Curator Archival Collections
            </span>
            <h2 className="font-reporter text-2xl sm:text-3xl font-bold text-gold-warm">
              Featured Studio Master Recordings
            </h2>
          </div>

          <Link
            to="/discover"
            className="text-xs font-mono text-gold-antique hover:text-gold-champagne flex items-center gap-1.5 transition-colors"
          >
            <span>VIEW ALL WORKS</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Minimal, elegant grid of bespoke vinyl sleeve cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {(hiddenGems.length > 0 ? hiddenGems : trendingTracks.slice(0, 6)).map((track) => (
            <SonoraTrackCard
              key={track.id}
              track={track}
              queueContext={hiddenGems.length > 0 ? hiddenGems : trendingTracks}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

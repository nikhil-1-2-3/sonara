import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { 
  Sparkles, 
  Disc, 
  ChevronRight, 
  Flame,
  Radio
} from "lucide-react";
import { api } from "../../services/api.js";
import { usePlayerStore } from "../../stores/playerStore.js";
import { KintsugiDivider } from "../../components/common/KintsugiDivider.js";
import { SonoraTrackCard } from "../../components/music/SonoraTrackCard.js";
import { VinylTurntableHero, FAMOUS_MASTER_HITS } from "./components/VinylTurntableHero.js";
import { KineticMarqueeRibbon } from "./components/KineticMarqueeRibbon.js";

export const HomePage: React.FC = () => {
  const { currentTrack, isPlaying } = usePlayerStore();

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

  return (
    <div className="space-y-12 sm:space-y-16 pb-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-1">
      {/* 1. The Focal Master Vinyl Turntable Stage (Seamless Circular Disc with Frosted Glass Console) */}
      <section className="relative">
        <VinylTurntableHero />
      </section>

      {/* 2. Kinetic Sound Ribbon (Gliding Infinite Masters in Continuous Motion) */}
      <section className="-mx-4 sm:-mx-6 lg:-mx-8">
        <KineticMarqueeRibbon tracks={trendingTracks} />
      </section>

      <KintsugiDivider />

      {/* 3. Curated Masterworks & Hidden Gems (Refined Vinyl Sleeve Cards) */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-gold-antique" />
              <span className="font-pepita text-2xl text-gold-champagne">
                Curator Archival Collections
              </span>
            </div>
            <h2 className="font-reporter text-2xl sm:text-3xl font-bold text-gold-warm">
              Featured Studio Master Recordings
            </h2>
          </div>

          <Link
            to="/discover"
            className="text-xs font-mono text-gold-antique hover:text-gold-champagne flex items-center gap-1.5 transition-colors group"
          >
            <span>EXPLORE FULL ARCHIVE</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Minimal, elegant grid of bespoke vinyl sleeve cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
          {hiddenGems.slice(0, 6).map((track) => (
            <SonoraTrackCard
              key={track.id}
              track={track}
              queueContext={hiddenGems}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

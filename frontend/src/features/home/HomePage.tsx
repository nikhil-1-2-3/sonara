import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { 
  Flame, 
  Music2, 
  ChevronRight, 
  Sparkles, 
  Disc, 
  Radio, 
  Headphones 
} from "lucide-react";
import { api } from "../../services/api.js";
import { usePlayerStore } from "../../stores/playerStore.js";
import { KintsugiDivider } from "../../components/common/KintsugiDivider.js";
import { SonoraTrackCard, SonoraTrackRow } from "../../components/music/SonoraTrackCard.js";
import { Hero3DStage } from "./components/Hero3DStage.js";
import { KineticMarqueeRibbon } from "./components/KineticMarqueeRibbon.js";
import { FluidSoundCapsules } from "./components/FluidSoundCapsules.js";
import { LiveFrequencyBeacon } from "./components/LiveFrequencyBeacon.js";

export const HomePage: React.FC = () => {
  const { currentTrack, isPlaying } = usePlayerStore();

  const { data: discoverData, isLoading } = useQuery({
    queryKey: ["discover"],
    queryFn: () => api.getDiscover(),
  });

  const { data: publicRooms } = useQuery({
    queryKey: ["publicRooms"],
    queryFn: () => api.getPublicRooms(),
  });

  const trendingTracks = discoverData?.trendingTracks || [];
  const hiddenGems = discoverData?.hiddenGems || [];

  return (
    <div className="space-y-12 sm:space-y-16 pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* 1. Dynamic 3D Levitating Vinyl Stage (Interactive Multi-Slide Carousel) */}
      <section>
        <Hero3DStage queueContext={trendingTracks} />
      </section>

      {/* 2. Kinetic Sound Ribbon (Continuous Marquee of Vinyl Releases in Motion) */}
      <section className="-mx-4 sm:-mx-6 lg:-mx-8">
        <KineticMarqueeRibbon tracks={trendingTracks} />
      </section>

      {/* 3. Fluid Acoustic Sound Capsules (Dynamic Mood Spheres) */}
      <section>
        <FluidSoundCapsules />
      </section>

      <KintsugiDivider />

      {/* 4. Trending Indian Masterpieces (Bespoke SonoraTrackRow Cards with Vinyl Disc Peek) */}
      <section>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-bronze/80 border border-gold-antique/30 shadow-sm">
              <Flame className="w-5 h-5 text-gold-champagne" />
            </div>
            <div>
              <span className="font-pepita text-2xl text-gold-champagne block">
                Pure Studio Masters
              </span>
              <h2 className="font-reporter text-2xl sm:text-3xl font-bold text-gold-warm">
                Trending Indian Masterpieces
              </h2>
            </div>
          </div>

          <Link
            to="/search?q=punjabi"
            className="text-xs font-mono text-gold-antique hover:text-gold-champagne flex items-center gap-1.5 transition-colors"
          >
            <span>EXPLORE ALL HITS</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {trendingTracks.slice(0, 8).map((track, idx) => (
            <SonoraTrackRow
              key={track.id}
              track={track}
              index={idx}
              queueContext={trendingTracks}
            />
          ))}
        </div>
      </section>

      {/* 5. Live Frequency Beacon (Acoustic Sonar Radar for SONORA Together) */}
      <section>
        <LiveFrequencyBeacon rooms={publicRooms} />
      </section>

      <KintsugiDivider />

      {/* 6. Indian Hidden Gems & Classical Sitar (Collectors' Edition Vinyl Sleeve Grid) */}
      <section>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-bronze/80 border border-gold-antique/30 shadow-sm">
              <Music2 className="w-5 h-5 text-gold-champagne" />
            </div>
            <div>
              <span className="font-pepita text-2xl text-gold-champagne block">
                Underground & Classical
              </span>
              <h2 className="font-reporter text-2xl sm:text-3xl font-bold text-gold-warm">
                Acoustic Ragas & Independent Gems
              </h2>
            </div>
          </div>
          <span className="text-xs font-mono text-sonora-muted/80">
            Hover sleeves to inspect vinyl
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {hiddenGems.map((track) => (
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

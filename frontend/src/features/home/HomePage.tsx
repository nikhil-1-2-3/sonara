import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { 
  Play, 
  Sparkles, 
  Radio, 
  Compass, 
  ChevronRight, 
  Heart,
  Headphones,
  Flame,
  Music2
} from "lucide-react";
import { api } from "../../services/api.js";
import { usePlayerStore } from "../../stores/playerStore.js";
import { GoldButton } from "../../components/common/GoldButton.js";
import { KintsugiDivider } from "../../components/common/KintsugiDivider.js";
import { TrackSummary, AudioQuality, RightsType } from "@sonora/contracts";

const DEFAULT_INDIAN_HERO: TrackSummary = {
  id: "aBB7a",
  title: "Nashe Si Chadh Gayi",
  artistId: "art-arijit",
  artistName: "Arijit Singh",
  albumTitle: "Befikre / YRF Hits",
  coverUrl: "https://val002.open-audio-validator.com/content/QmdCnPVkNifbVL6c7zSBLxz7bKti8oyQJug4F6zidNqVPa/480x480.jpg",
  audioUrl: "https://api.audius.co/v1/tracks/aBB7a/stream?app_name=SONORA",
  durationSeconds: 238,
  audioQuality: AudioQuality.LOSSLESS,
  licenseType: RightsType.CREATIVE_COMMONS,
};

export const HomePage: React.FC = () => {
  const { playTrack, currentTrack, isPlaying } = usePlayerStore();

  const { data: discoverData } = useQuery({
    queryKey: ["discover"],
    queryFn: () => api.getDiscover(),
  });

  const { data: publicRooms } = useQuery({
    queryKey: ["publicRooms"],
    queryFn: () => api.getPublicRooms(),
  });

  const heroTrack = discoverData?.heroTrack || DEFAULT_INDIAN_HERO;
  const isHeroPlaying = currentTrack?.id === heroTrack.id && isPlaying;

  return (
    <div className="space-y-12 pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* 1. Cinematic Hero Spotlight */}
      <section className="relative rounded-3xl overflow-hidden gold-fracture-border p-8 md:p-14 min-h-[460px] flex flex-col justify-end shadow-2xl">
        <img
          src={heroTrack.coverUrl}
          alt={heroTrack.title}
          className="absolute inset-0 w-full h-full object-cover object-center brightness-40 scale-105 filter blur-[1px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/70 to-transparent" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold-antique/10 rounded-full filter blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bronze/80 border border-gold-antique/30 text-xs font-mono text-gold-champagne tracking-widest uppercase mb-4">
            <Sparkles className="w-3.5 h-3.5 text-gold-antique" />
            Curator Editorial Spotlight • Indian Music Universe
          </div>

          <h1 className="font-editorial text-4xl sm:text-6xl font-extrabold text-gold-warm tracking-tight mb-3">
            {heroTrack.title}
          </h1>

          <p className="text-lg md:text-xl text-gold-champagne/90 font-light mb-6">
            By <span className="font-medium text-gold-warm">{heroTrack.artistName}</span> • Streamed in 320kbps Lossless Audius Protocol.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <GoldButton
              size="lg"
              onClick={() => playTrack(heroTrack, discoverData?.trendingTracks)}
              className="gap-2.5 shadow-gold-lg"
            >
              <Play className="w-5 h-5 fill-obsidian" />
              {isHeroPlaying ? "Playing Now" : "Listen Now"}
            </GoldButton>

            <Link to="/search?q=bollywood">
              <GoldButton variant="secondary" size="lg">
                Explore Bollywood
              </GoldButton>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Explore by Mood */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-gold-champagne">Explore by Indian Moods</h2>
            <p className="text-xs text-sonora-muted">From high-octane Bhangra beats to soulful twilight ragas.</p>
          </div>
          <Link to="/discover" className="text-xs text-gold-antique hover:text-gold-champagne flex items-center gap-1">
            View All <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {(discoverData?.moods || [
            { id: "bollywood-euphoria", title: "Bollywood Euphoria", description: "Grand cinematic celebrations & party anthems.", coverGradient: "from-[#292117] via-[#C6A15B]/30 to-[#090909]" },
            { id: "punjabi-bhangra", title: "Punjabi Beats & Bhangra", description: "High-energy dhol, urban beats & drops.", coverGradient: "from-[#121212] via-[#3d3224] to-[#090909]" },
            { id: "sufi-soul", title: "Sufi & Soulful Ghazals", description: "Mystic poetry, acoustic strings & devotion.", coverGradient: "from-[#1c160f] via-[#92908A]/20 to-[#090909]" },
            { id: "monsoon-chill", title: "Monsoon Hindi Lo-Fi", description: "Intimate vocals, rainy day chai melodies.", coverGradient: "from-[#090909] via-[#1c160f] to-[#121212]" },
            { id: "classical-sitar", title: "Classical Ragas & Sitar", description: "Sacred sitar, tabla & meditative textures.", coverGradient: "from-[#121212] via-[#292117] to-[#090909]" },
          ]).map((mood) => (
            <Link
              key={mood.id}
              to={`/discover?mood=${mood.id}`}
              className="group relative h-36 rounded-2xl p-5 overflow-hidden border border-gold-antique/15 hover:border-gold-antique/40 transition-all duration-300 hover:shadow-gold flex flex-col justify-between"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${mood.coverGradient} opacity-90 group-hover:scale-105 transition-transform duration-500`} />
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-xs font-mono tracking-widest text-gold-antique uppercase">{mood.id.replace("-", " ")}</span>
                <Compass className="w-4 h-4 text-gold-champagne/70 group-hover:rotate-45 transition-transform duration-300" />
              </div>
              <div className="relative z-10">
                <h3 className="font-editorial font-bold text-base text-gold-warm group-hover:text-gold-champagne transition-colors">
                  {mood.title}
                </h3>
                <p className="text-[11px] text-sonora-muted line-clamp-1">{mood.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Trending Indian Masterpieces */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-gold-antique" />
            <div>
              <h2 className="font-editorial text-2xl font-bold text-gold-champagne">Trending Indian Masterpieces</h2>
              <p className="text-xs text-sonora-muted">The most resonant Bollywood, Punjabi & Desi tracks on Audius.</p>
            </div>
          </div>
          <Link to="/search?q=punjabi" className="text-xs text-gold-antique hover:text-gold-champagne flex items-center gap-1">
            More Hits <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {discoverData?.trendingTracks.slice(0, 8).map((track, idx) => {
            const isThisPlaying = currentTrack?.id === track.id && isPlaying;
            return (
              <div
                key={track.id}
                onClick={() => playTrack(track, discoverData.trendingTracks)}
                className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer group transition-all ${
                  isThisPlaying
                    ? "bg-bronze/70 border-gold-antique shadow-gold"
                    : "bg-charcoal/70 hover:bg-bronze/40 border-gold-fracture/40 hover:border-gold-antique/40"
                }`}
              >
                <div className="flex items-center gap-3.5 overflow-hidden">
                  <span className="font-mono text-xs text-sonora-muted/60 w-5 text-center shrink-0">{idx + 1}</span>
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-gold-antique/20">
                    <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                      isThisPlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    }`}>
                      <Play className="w-4 h-4 fill-gold-champagne text-gold-champagne" />
                    </div>
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="text-sm font-medium text-gold-warm group-hover:text-gold-champagne truncate transition-colors">
                      {track.title}
                    </h4>
                    <p className="text-xs text-sonora-muted truncate">{track.artistName}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-obsidian text-gold-antique border border-gold-antique/20">
                    Audius
                  </span>
                  <span className="text-xs font-mono text-sonora-muted">
                    {Math.floor(track.durationSeconds / 60)}:{(track.durationSeconds % 60).toString().padStart(2, "0")}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <KintsugiDivider />

      {/* 4. SONORA Together: Live Listening Rooms */}
      <section className="p-8 rounded-3xl bg-gradient-to-r from-bronze/60 via-charcoal to-obsidian border border-gold-antique/30 shadow-surface">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-gold-champagne animate-ping" />
              <h2 className="font-editorial text-2xl font-bold text-gold-champagne">SONORA Together</h2>
            </div>
            <p className="text-xs text-sonora-muted">Listen to Indian hits synchronously with friends with drift correction & real-time chat.</p>
          </div>
          <Link to="/together">
            <GoldButton variant="outline" size="sm" className="gap-2">
              <Radio className="w-4 h-4" />
              Join or Create Room
            </GoldButton>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {publicRooms?.slice(0, 2).map((room) => (
            <Link
              key={room.id}
              to={`/together/${room.id}`}
              className="p-5 rounded-2xl bg-charcoal/90 hover:bg-bronze/40 border border-gold-antique/20 hover:border-gold-champagne transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono tracking-wider text-gold-champagne uppercase px-2.5 py-0.5 rounded-full bg-bronze border border-gold-antique/30">
                  #{room.roomCode}
                </span>
                <span className="text-xs text-sonora-muted flex items-center gap-1.5">
                  <Headphones className="w-3.5 h-3.5 text-gold-antique" />
                  {room.participantCount} Active Listeners
                </span>
              </div>

              <h3 className="font-editorial text-lg font-bold text-gold-warm group-hover:text-gold-champagne transition-colors mb-1">
                {room.title}
              </h3>
              <p className="text-xs text-sonora-muted line-clamp-1 mb-4">{room.description}</p>

              <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs">
                <span className="text-gold-antique">Host: {room.leaderName}</span>
                <span className="text-gold-champagne group-hover:translate-x-1 transition-transform flex items-center gap-1">
                  Join Room →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Indian Hidden Gems & Classical Sitar */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Music2 className="w-5 h-5 text-gold-antique" />
            <div>
              <h2 className="font-editorial text-2xl font-bold text-gold-champagne">Indian Hidden Gems & Classical Sitar</h2>
              <p className="text-xs text-sonora-muted">Meditative ragas, Sufi acoustics, and independent underground Indian compositions.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {discoverData?.hiddenGems.map((track) => (
            <div
              key={track.id}
              onClick={() => playTrack(track, discoverData.hiddenGems)}
              className="group cursor-pointer p-3 rounded-2xl bg-charcoal/40 hover:bg-charcoal border border-transparent hover:border-gold-antique/30 transition-all"
            >
              <div className="relative aspect-square rounded-xl overflow-hidden mb-3 border border-gold-fracture">
                <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Play className="w-5 h-5 fill-gold-champagne text-gold-champagne" />
                </div>
              </div>
              <h4 className="text-sm font-medium text-gold-warm truncate group-hover:text-gold-champagne">{track.title}</h4>
              <p className="text-xs text-sonora-muted truncate">{track.artistName}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

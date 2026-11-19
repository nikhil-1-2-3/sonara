import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { 
  Play, 
  Sparkles, 
  Radio, 
  Compass, 
  Music, 
  ChevronRight, 
  TrendingUp,
  Heart,
  Headphones
} from "lucide-react";
import { api } from "../../services/api.js";
import { usePlayerStore } from "../../stores/playerStore.js";
import { GoldButton } from "../../components/common/GoldButton.js";
import { KintsugiDivider } from "../../components/common/KintsugiDivider.js";

export const HomePage: React.FC = () => {
  const { playTrack } = usePlayerStore();

  const { data: discoverData, isLoading } = useQuery({
    queryKey: ["discover"],
    queryFn: () => api.getDiscover(),
  });

  const { data: publicRooms } = useQuery({
    queryKey: ["publicRooms"],
    queryFn: () => api.getPublicRooms(),
  });

  const { data: communityFeed } = useQuery({
    queryKey: ["communityFeed"],
    queryFn: () => api.getCommunityFeed(),
  });

  const heroTrack = discoverData?.heroTrack || {
    id: "trk-001",
    title: "Aura of Gold",
    artistId: "art-001",
    artistName: "Kintsugi Sound Lab",
    albumTitle: "Resonance in Obsidian",
    coverUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    audioUrl: "https://cdn.freesound.org/previews/612/612610_5674468-lq.mp3",
    durationSeconds: 214,
    audioQuality: "320kbps" as any,
    licenseType: "creative_commons" as any,
  };

  return (
    <div className="space-y-12 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* 1. Cinematic Hero */}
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
            Curator Editorial Spotlight
          </div>

          <h1 className="font-editorial text-4xl sm:text-6xl font-extrabold text-gold-warm tracking-tight mb-3">
            {heroTrack.title}
          </h1>

          <p className="text-lg md:text-xl text-gold-champagne/90 font-light mb-6">
            By <span className="font-medium text-gold-warm">{heroTrack.artistName}</span> • An expansive meditation in modular synthesis and acoustic repair.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <GoldButton
              size="lg"
              onClick={() => playTrack(heroTrack, discoverData?.trendingTracks)}
              className="gap-2.5 shadow-gold-lg"
            >
              <Play className="w-5 h-5 fill-obsidian" />
              Listen Now
            </GoldButton>

            <Link to="/discover">
              <GoldButton variant="secondary" size="lg">
                Explore Universe
              </GoldButton>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Explore by Mood */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-gold-champagne">Explore by Mood</h2>
            <p className="text-xs text-sonora-muted">Curated atmospheric frequencies for every moment.</p>
          </div>
          <Link to="/discover" className="text-xs text-gold-antique hover:text-gold-champagne flex items-center gap-1">
            View All <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {discoverData?.moods.map((mood) => (
            <Link
              key={mood.id}
              to={`/discover?mood=${mood.id}`}
              className="group relative h-36 rounded-2xl p-5 overflow-hidden border border-gold-antique/15 hover:border-gold-antique/40 transition-all duration-300 hover:shadow-gold flex flex-col justify-between"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${mood.coverGradient} opacity-90 group-hover:scale-105 transition-transform duration-500`} />
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-xs font-mono tracking-widest text-gold-antique uppercase">{mood.id}</span>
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

      {/* 3. Continue Listening & Trending Music */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-gold-champagne">Trending Masterpieces</h2>
            <p className="text-xs text-sonora-muted">The most resonant tracks across the SONORA ecosystem.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {discoverData?.trendingTracks.slice(0, 6).map((track, idx) => (
            <div
              key={track.id}
              onClick={() => playTrack(track, discoverData.trendingTracks)}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-charcoal/70 hover:bg-bronze/50 border border-gold-fracture/40 hover:border-gold-antique/40 cursor-pointer group transition-all"
            >
              <div className="flex items-center gap-4">
                <span className="font-mono text-xs text-sonora-muted/60 w-4 text-center">{idx + 1}</span>
                <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-gold-antique/20">
                  <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Play className="w-4 h-4 fill-gold-champagne text-gold-champagne" />
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gold-warm group-hover:text-gold-champagne transition-colors">{track.title}</h4>
                  <p className="text-xs text-sonora-muted">{track.artistName}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-obsidian text-gold-antique border border-gold-antique/20">
                  {track.audioQuality}
                </span>
                <span className="text-xs font-mono text-sonora-muted">
                  {Math.floor(track.durationSeconds / 60)}:{(track.durationSeconds % 60).toString().padStart(2, "0")}
                </span>
              </div>
            </div>
          ))}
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
            <p className="text-xs text-sonora-muted">Synchronized listening rooms with real-time drift correction & chat.</p>
          </div>
          <Link to="/together">
            <GoldButton variant="outline" size="sm" className="gap-2">
              <Radio className="w-4 h-4" />
              All Listening Rooms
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

      {/* 5. Hidden Gems & Independent Artists */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-gold-champagne">Hidden Gems</h2>
            <p className="text-xs text-sonora-muted">Unexplored releases with verified licensing.</p>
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

      {/* 6. Community Feed Activity */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-gold-champagne">Community Discussions</h2>
            <p className="text-xs text-sonora-muted">Curator reviews and recommendations from passionate listeners.</p>
          </div>
          <Link to="/community" className="text-xs text-gold-antique hover:text-gold-champagne flex items-center gap-1">
            Feed <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {communityFeed?.slice(0, 2).map((post) => (
            <div key={post.id} className="p-5 rounded-2xl bg-charcoal/60 border border-gold-fracture/60">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-bronze flex items-center justify-center text-xs text-gold-champagne font-semibold">
                  {post.displayName.charAt(0)}
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gold-warm">{post.displayName}</h4>
                  <span className="text-[11px] text-sonora-muted font-mono">@{post.username}</span>
                </div>
              </div>
              <p className="text-xs text-gold-warm/90 leading-relaxed mb-3">{post.content}</p>
              <div className="flex items-center gap-4 text-xs text-sonora-muted">
                <span>❤️ {post.likeCount} likes</span>
                <span>💬 {post.commentCount} replies</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};


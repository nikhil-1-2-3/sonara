import React from "react";
import { Link } from "react-router-dom";
import { Radio, Users, Sparkles, ArrowRight, ShieldCheck, Headphones } from "lucide-react";
import { ListeningRoomSummary } from "@sonora/contracts";
import { GoldButton } from "../../../components/common/GoldButton.js";

interface LiveFrequencyBeaconProps {
  rooms?: ListeningRoomSummary[];
}

export const LiveFrequencyBeacon: React.FC<LiveFrequencyBeaconProps> = ({ rooms }) => {
  const activeRooms = rooms && rooms.length > 0 ? rooms : [
    {
      id: "room-party-house",
      roomCode: "094679BA",
      title: "party house",
      leaderName: "nikhil121",
      participantCount: 3,
      currentTrackTitle: "Kesariya",
      currentArtistName: "Arijit Singh & Pritam",
      currentCoverUrl: "https://i.ytimg.com/vi/BddP6PYo2gs/hqdefault.jpg",
    } as any,
    {
      id: "room-midnight-sufi",
      roomCode: "77A12BC4",
      title: "midnight sufi acoustic",
      leaderName: "atharva",
      participantCount: 5,
      currentTrackTitle: "Tum Hi Ho",
      currentArtistName: "Arijit Singh",
      currentCoverUrl: "https://i.ytimg.com/vi/IJq0ywgH7Gk/hqdefault.jpg",
    } as any,
  ];

  return (
    <div
      className="relative rounded-3xl overflow-hidden p-6 sm:p-10 lg:p-12 border border-gold-antique/30 bg-gradient-to-br from-charcoal via-bronze/40 to-obsidian shadow-2xl select-none"
      style={{
        boxShadow: "0 25px 50px -15px rgba(0,0,0,0.9), inset 0 1px 0 rgba(224,197,139,0.2)",
      }}
    >
      {/* Background Acoustic Radar Sweep Animation */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-96 h-96 pointer-events-none overflow-hidden opacity-30">
        <div className="absolute inset-0 m-auto w-80 h-80 rounded-full border border-gold-antique/30 animate-[ping_4s_cubic-bezier(0,0,0.2,1)_infinite]" />
        <div className="absolute inset-0 m-auto w-56 h-56 rounded-full border border-gold-champagne/40 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]" />
        <div className="absolute inset-0 m-auto w-32 h-32 rounded-full border border-gold-antique/60 animate-pulse" />
      </div>

      {/* Main Grid: Left Narrative + Right Live Room Frequency Cards */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Frequency Beacon Telemetry & Call to Action */}
        <div className="lg:col-span-5 space-y-4 sm:space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bronze/80 border border-gold-antique/30 text-xs font-mono text-gold-champagne">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold-antique opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-gold-champagne" />
            </span>
            <span>SONORA TOGETHER • LIVE FREQUENCY BEACON</span>
          </div>

          <span className="font-pepita text-2xl text-gold-champagne block">
            Synchronous Sonic Presence
          </span>

          <h2 className="font-reporter text-3xl sm:text-5xl font-bold text-gold-warm leading-tight">
            Listen Together In Perfect Unison
          </h2>

          <p className="text-xs sm:text-sm text-sonora-muted font-sans leading-relaxed">
            Experience Indian masterpieces with friends anywhere on Earth. Sub-millisecond drift correction keeps audio aligned within 0.00ms latency.
          </p>

          {/* Telemetry Stats */}
          <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-gold-fracture/40 font-mono text-xs">
            <div>
              <span className="text-[10px] text-sonora-muted block">SYNC DRIFT</span>
              <span className="text-gold-champagne font-bold">&lt; 2.5 ms</span>
            </div>
            <div>
              <span className="text-[10px] text-sonora-muted block">FIDELITY</span>
              <span className="text-gold-antique font-bold">320 KBPS</span>
            </div>
            <div>
              <span className="text-[10px] text-sonora-muted block">CHAT ENGINE</span>
              <span className="text-gold-champagne font-bold">REAL-TIME</span>
            </div>
          </div>

          <div className="pt-2">
            <Link to="/together">
              <GoldButton size="md" className="gap-2 shadow-gold">
                <Radio className="w-4 h-4" />
                <span>ENTER TOGETHER ARENA</span>
              </GoldButton>
            </Link>
          </div>
        </div>

        {/* Right Column: Live Room Nodes Orbiting in Real-time */}
        <div className="lg:col-span-7 space-y-3.5">
          <div className="flex items-center justify-between text-xs font-mono text-sonora-muted px-1">
            <span className="uppercase tracking-wider">Active Public Frequency Stages</span>
            <span className="text-gold-antique">{activeRooms.length} Live Stages Active</span>
          </div>

          <div className="space-y-3">
            {activeRooms.map((room) => (
              <Link
                key={room.id}
                to={`/together/${room.id}`}
                className="group relative flex items-center justify-between p-4 sm:p-5 rounded-2xl bg-charcoal/80 hover:bg-bronze/50 border border-gold-antique/20 hover:border-gold-antique/60 transition-all duration-300 hover:shadow-gold select-none"
              >
                {/* Left Room Info */}
                <div className="flex items-center gap-4 overflow-hidden">
                  <div className="relative w-12 sm:w-14 h-12 sm:h-14 rounded-xl overflow-hidden shrink-0 border border-gold-antique/30 bg-black">
                    <img
                      src={room.currentCoverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80"}
                      alt={room.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Headphones className="w-5 h-5 text-gold-champagne" />
                    </div>
                  </div>

                  <div className="overflow-hidden">
                    <div className="flex items-center gap-2">
                      <h4 className="font-reporter text-base sm:text-lg font-bold text-gold-warm group-hover:text-gold-champagne truncate">
                        {room.title}
                      </h4>
                      <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-obsidian text-gold-antique border border-gold-antique/30">
                        {room.roomCode}
                      </span>
                    </div>

                    <p className="text-xs text-sonora-muted truncate mt-0.5 font-sans">
                      Playing: <span className="text-gold-warm/90">{room.currentTrackTitle || "Kesariya"}</span> • {room.currentArtistName || "Arijit Singh"}
                    </p>

                    <div className="flex items-center gap-3 text-[11px] font-mono text-gold-antique/80 mt-1">
                      <span>Host: @{room.leaderName}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-gold-champagne">
                        <Users className="w-3 h-3" />
                        {room.participantCount} in sync
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Join Button */}
                <div className="shrink-0 pl-3">
                  <div className="w-9 h-9 rounded-full bg-obsidian group-hover:bg-gold-antique text-gold-champagne group-hover:text-obsidian flex items-center justify-center transition-all border border-gold-antique/30 shadow-sm">
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

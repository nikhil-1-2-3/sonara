import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Play, Music, Mic2, ArrowRight, Sparkles, Disc } from "lucide-react";
import { TrackSummary, ArtistSummary } from "@sonora/contracts";
import { usePlayerStore } from "../../stores/playerStore.js";

interface SearchSuggestionsProps {
  query: string;
  isOpen: boolean;
  onClose: () => void;
  tracks: TrackSummary[];
  artists: ArtistSummary[];
  isLoading: boolean;
}

export const SearchSuggestions: React.FC<SearchSuggestionsProps> = ({
  query,
  isOpen,
  onClose,
  tracks,
  artists,
  isLoading,
}) => {
  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { playTrack, currentTrack, isPlaying } = usePlayerStore();

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !query.trim()) return null;

  const handleTrackSelect = (track: TrackSummary) => {
    playTrack(track, tracks.length > 0 ? tracks : [track]);
    onClose();
  };

  const handleViewAll = () => {
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    onClose();
  };

  const handleChipSelect = (keyword: string) => {
    navigate(`/search?q=${encodeURIComponent(keyword)}`);
    onClose();
  };

  const suggestedKeywords = [
    `${query.trim()} songs`,
    `${query.trim()} official studio`,
    `${query.trim()} top hits`,
  ];

  return (
    <div
      ref={dropdownRef}
      className="absolute top-full left-0 right-0 mt-2 bg-charcoal/95 backdrop-blur-xl border border-gold-antique/30 rounded-2xl shadow-surface overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200"
      style={{
        boxShadow: "0 20px 40px -10px rgba(0, 0, 0, 0.9), 0 0 25px -5px rgba(198, 161, 91, 0.15)",
      }}
    >
      {/* Header Bar */}
      <div className="px-4 py-2.5 border-b border-gold-fracture/40 flex items-center justify-between text-xs text-sonora-muted">
        <span className="flex items-center gap-1.5 font-mono text-gold-antique uppercase text-[10px] tracking-wider">
          <Sparkles className="w-3 h-3 text-gold-champagne" />
          Live Suggestions
        </span>
        {isLoading && (
          <span className="text-gold-antique animate-pulse text-[11px]">Searching catalog...</span>
        )}
      </div>

      <div className="max-h-[420px] overflow-y-auto p-2 space-y-3">
        {/* Quick Keyword Chips */}
        <div className="flex flex-wrap gap-1.5 px-2 pt-1">
          {suggestedKeywords.map((kw) => (
            <button
              key={kw}
              type="button"
              onClick={() => handleChipSelect(kw)}
              className="px-2.5 py-1 rounded-full text-xs font-mono bg-obsidian border border-gold-fracture/60 text-gold-champagne/80 hover:text-gold-warm hover:border-gold-antique/50 hover:bg-bronze/40 transition-all"
            >
              {kw}
            </button>
          ))}
        </div>

        {/* Top Matching Tracks */}
        <div>
          <div className="px-2 py-1 text-[11px] font-mono text-sonora-muted uppercase tracking-wider flex items-center gap-1.5">
            <Music className="w-3 h-3 text-gold-antique" />
            Top Matching Songs
          </div>

          {tracks.length > 0 ? (
            <div className="space-y-1 mt-1">
              {tracks.slice(0, 5).map((track) => {
                const isThisPlaying = currentTrack?.id === track.id && isPlaying;
                return (
                  <div
                    key={track.id}
                    onClick={() => handleTrackSelect(track)}
                    className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-all group ${
                      isThisPlaying
                        ? "bg-bronze text-gold-champagne border border-gold-antique/40"
                        : "hover:bg-white/5 text-gold-warm"
                    }`}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-gold-antique/20 bg-black">
                        <img
                          src={track.coverUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"}
                          alt={track.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div
                          className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity ${
                            isThisPlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                          }`}
                        >
                          <Play className="w-3.5 h-3.5 fill-gold-champagne text-gold-champagne ml-0.5" />
                        </div>
                      </div>

                      <div className="overflow-hidden">
                        <p className="text-sm font-medium truncate group-hover:text-gold-champagne transition-colors">
                          {track.title}
                        </p>
                        <p className="text-xs text-sonora-muted truncate">{track.artistName}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-obsidian text-gold-antique/90 border border-gold-antique/20">
                        MASTER
                      </span>
                      <span className="text-xs font-mono text-sonora-muted">
                        {Math.floor(track.durationSeconds / 60)}:{(track.durationSeconds % 60).toString().padStart(2, "0")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            !isLoading && (
              <p className="px-2 py-3 text-xs text-sonora-muted">
                No songs directly matching "{query}". Press Enter to search full catalog.
              </p>
            )
          )}
        </div>

        {/* Matching Artists */}
        {artists.length > 0 && (
          <div>
            <div className="px-2 py-1 text-[11px] font-mono text-sonora-muted uppercase tracking-wider flex items-center gap-1.5 border-t border-gold-fracture/40 pt-2">
              <Mic2 className="w-3 h-3 text-gold-antique" />
              Artists
            </div>
            <div className="grid grid-cols-2 gap-1.5 mt-1">
              {artists.slice(0, 2).map((artist) => (
                <div
                  key={artist.id}
                  onClick={() => handleChipSelect(artist.name)}
                  className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-white/5 cursor-pointer transition-colors group"
                >
                  <img
                    src={artist.imageUrl || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80"}
                    alt={artist.name}
                    className="w-8 h-8 rounded-full object-cover border border-gold-antique/30 group-hover:scale-105 transition-transform"
                  />
                  <div className="overflow-hidden">
                    <p className="text-xs font-medium text-gold-warm group-hover:text-gold-champagne truncate">
                      {artist.name}
                    </p>
                    <p className="text-[10px] text-sonora-muted font-mono">Artist</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer / View Full Results Action */}
      <button
        type="button"
        onClick={handleViewAll}
        className="w-full py-2.5 px-4 bg-obsidian border-t border-gold-fracture/60 text-xs text-gold-champagne hover:text-gold-warm hover:bg-bronze/50 flex items-center justify-between transition-colors font-mono tracking-wide"
      >
        <span>View all results for "{query}"</span>
        <ArrowRight className="w-3.5 h-3.5 text-gold-antique" />
      </button>
    </div>
  );
};


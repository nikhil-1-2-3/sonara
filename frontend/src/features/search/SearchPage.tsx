import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, Play, Music, Mic2, Disc } from "lucide-react";
import { api } from "../../services/api.js";
import { usePlayerStore } from "../../stores/playerStore.js";

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get("q") || "";
  const [searchTerm, setSearchTerm] = useState(queryParam);
  const { playTrack } = usePlayerStore();

  useEffect(() => {
    setSearchTerm(queryParam);
  }, [queryParam]);

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ["search", queryParam],
    queryFn: () => (queryParam ? api.searchMusic(queryParam) : null),
    enabled: Boolean(queryParam),
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setSearchParams({ q: searchTerm.trim() });
    }
  };

  return (
    <div className="space-y-8 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* Big Search Input */}
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="font-editorial text-3xl sm:text-4xl font-extrabold text-gold-champagne mb-4">
          Search the Soundscape
        </h1>
        <form onSubmit={handleSearchSubmit} className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold-antique" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by track title, artist name, or album..."
            className="w-full bg-charcoal border border-gold-antique/30 rounded-full pl-12 pr-6 py-3.5 text-gold-warm placeholder:text-sonora-muted focus:outline-none focus:border-gold-champagne focus:shadow-gold transition-all text-sm md:text-base"
          />
        </form>
      </div>

      {/* Results */}
      {queryParam ? (
        <div className="space-y-10">
          {/* Tracks */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Music className="w-4 h-4 text-gold-antique" />
              <h2 className="font-editorial text-xl font-bold text-gold-warm">Tracks</h2>
            </div>
            {searchResults?.tracks && searchResults.tracks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {searchResults.tracks.map((track) => (
                  <div
                    key={track.id}
                    onClick={() => playTrack(track, searchResults.tracks)}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-charcoal/60 hover:bg-bronze/40 border border-gold-fracture/40 cursor-pointer group transition-all"
                  >
                    <div className="flex items-center gap-3.5">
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
                    <span className="text-xs font-mono text-sonora-muted">
                      {Math.floor(track.durationSeconds / 60)}:{(track.durationSeconds % 60).toString().padStart(2, "0")}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-sonora-muted">No tracks match your query.</p>
            )}
          </section>

          {/* Artists */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Mic2 className="w-4 h-4 text-gold-antique" />
              <h2 className="font-editorial text-xl font-bold text-gold-warm">Artists</h2>
            </div>
            {searchResults?.artists && searchResults.artists.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {searchResults.artists.map((artist) => (
                  <div key={artist.id} className="p-4 rounded-2xl bg-charcoal/60 border border-gold-fracture/40 text-center">
                    <img src={artist.imageUrl} alt={artist.name} className="w-20 h-20 rounded-full mx-auto mb-3 object-cover border border-gold-antique/30" />
                    <h4 className="font-editorial font-bold text-sm text-gold-champagne">{artist.name}</h4>
                    <p className="text-xs text-sonora-muted">{artist.monthlyListeners.toLocaleString()} monthly listeners</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-sonora-muted">No artists found.</p>
            )}
          </section>
        </div>
      ) : (
        <div className="text-center py-16 text-sonora-muted text-sm">
          Type a query above to explore authorized tracks, artists, and compositions.
        </div>
      )}
    </div>
  );
};


import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, Play, Music, Mic2, Sparkles, Flame } from "lucide-react";
import { api } from "../../services/api.js";
import { usePlayerStore } from "../../stores/playerStore.js";

const QUICK_SEARCH_CHIPS = [
  "Kesariya Arijit Singh",
  "Blinding Lights The Weeknd",
  "Tauba Tauba Karan Aujla",
  "Chuttamalle Devara",
  "Cruel Summer Taylor Swift",
  "295 Sidhu Moose Wala",
  "Lover Diljit Dosanjh",
  "Apna Bana Le",
  "Shape of You Ed Sheeran",
  "Tum Hi Ho Arijit Singh",
  "Starboy The Weeknd",
  "Pehle Bhi Main Animal",
];

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get("q") || "";
  const [searchTerm, setSearchTerm] = useState(queryParam);
  const { playTrack, currentTrack, isPlaying } = usePlayerStore();

  useEffect(() => {
    setSearchTerm(queryParam);
  }, [queryParam]);

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ["search", queryParam || "bollywood"],
    queryFn: () => api.searchMusic(queryParam || "bollywood"),
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setSearchParams({ q: searchTerm.trim() });
    }
  };

  const handleChipClick = (chip: string) => {
    setSearchTerm(chip);
    setSearchParams({ q: chip });
  };

  return (
    <div className="space-y-8 pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* Big Search Input */}
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="font-editorial text-3xl sm:text-4xl font-extrabold text-gold-champagne mb-3">
          Search the Universal Music Catalog
        </h1>
        <p className="text-xs text-sonora-muted mb-6">
          Access the world's complete music catalog: every official Bollywood, Punjabi, Hollywood, Pop, Rock & Classical studio master.
        </p>

        <form onSubmit={handleSearchSubmit} className="relative mb-5">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold-antique" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search any song (e.g. Kesariya, Blinding Lights, 295, Cruel Summer, Lover)..."
            className="w-full bg-charcoal border border-gold-antique/30 rounded-full pl-12 pr-6 py-3.5 text-gold-warm placeholder:text-sonora-muted focus:outline-none focus:border-gold-champagne focus:shadow-gold transition-all text-sm md:text-base"
          />
        </form>

        {/* Quick Filter Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {QUICK_SEARCH_CHIPS.map((chip) => (
            <button
              key={chip}
              onClick={() => handleChipClick(chip)}
              className={`px-3 py-1 rounded-full text-xs font-mono transition-all ${
                queryParam.toLowerCase() === chip.toLowerCase()
                  ? "bg-gold-antique text-obsidian font-bold shadow-gold"
                  : "bg-charcoal/80 text-gold-champagne/80 hover:text-gold-warm border border-gold-antique/20 hover:border-gold-antique/50"
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="space-y-10">
        {/* Tracks */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Music className="w-4 h-4 text-gold-antique" />
              <h2 className="font-editorial text-xl font-bold text-gold-warm">
                {queryParam ? `Tracks for "${queryParam}"` : "Spotlight Indian Tracks"}
              </h2>
            </div>
            {isLoading && (
              <span className="text-xs text-gold-antique animate-pulse">Searching Audius...</span>
            )}
          </div>

          {searchResults?.tracks && searchResults.tracks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {searchResults.tracks.map((track) => {
                const isThisPlaying = currentTrack?.id === track.id && isPlaying;
                return (
                  <div
                    key={track.id}
                    onClick={() => playTrack(track, searchResults.tracks)}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer group transition-all ${
                      isThisPlaying
                        ? "bg-bronze/70 border-gold-antique shadow-gold"
                        : "bg-charcoal/60 hover:bg-bronze/40 border-gold-fracture/40 hover:border-gold-antique/40"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 overflow-hidden">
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
                        Official Master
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
            !isLoading && <p className="text-xs text-sonora-muted">No tracks match your query.</p>
          )}
        </section>

        {/* Artists */}
        {searchResults?.artists && searchResults.artists.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Mic2 className="w-4 h-4 text-gold-antique" />
              <h2 className="font-editorial text-xl font-bold text-gold-warm">Artists</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {searchResults.artists.slice(0, 4).map((artist) => (
                <div
                  key={artist.id}
                  onClick={() => handleChipClick(artist.name)}
                  className="p-4 rounded-2xl bg-charcoal/60 border border-gold-fracture/40 hover:border-gold-antique/40 cursor-pointer text-center group transition-all"
                >
                  <img
                    src={artist.imageUrl || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80"}
                    alt={artist.name}
                    className="w-20 h-20 rounded-full mx-auto mb-3 object-cover border border-gold-antique/30 group-hover:scale-105 transition-transform"
                  />
                  <h3 className="font-editorial font-bold text-sm text-gold-warm group-hover:text-gold-champagne truncate">
                    {artist.name}
                  </h3>
                  <p className="text-[11px] text-sonora-muted">Verified Audius Artist</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

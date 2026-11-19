import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, Music, Mic2, Sparkles, LayoutGrid, List, X } from "lucide-react";
import { api } from "../../services/api.js";
import { SonoraTrackCard, SonoraTrackRow } from "../../components/music/SonoraTrackCard.js";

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
  const [viewMode, setViewMode] = useState<"row" | "grid">("row");
  const debounceRef = useRef<any>(null);

  useEffect(() => {
    setSearchTerm(queryParam);
  }, [queryParam]);

  // Live Keyword Debounce: As user types, search updates dynamically
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchTerm(val);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const trimmed = val.trim();
      if (trimmed.length > 0) {
        setSearchParams({ q: trimmed }, { replace: true });
      }
    }, 320);
  };

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ["search", queryParam || "bollywood"],
    queryFn: () => api.searchMusic(queryParam || "bollywood"),
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (searchTerm.trim()) {
      setSearchParams({ q: searchTerm.trim() });
    }
  };

  const handleChipClick = (chip: string) => {
    setSearchTerm(chip);
    setSearchParams({ q: chip });
  };

  const handleClear = () => {
    setSearchTerm("");
    setSearchParams({ q: "bollywood" });
  };

  return (
    <div className="space-y-8 pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* Big Search Input */}
      <div className="max-w-2xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bronze/60 border border-gold-antique/25 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-gold-champagne" />
          <span className="text-[11px] font-mono tracking-widest text-gold-champagne uppercase">
            SONORA Universal Studio Master Engine
          </span>
        </div>

        <h1 className="font-editorial text-3xl sm:text-4xl font-extrabold text-gold-warm mb-3">
          Discover Any Song in the World
        </h1>
        <p className="text-xs text-sonora-muted mb-6">
          Instant keyword search across all genuine studio masters: Bollywood, Punjabi, Global Top 50, Sufi, Lo-Fi & Classical.
        </p>

        <form onSubmit={handleSearchSubmit} className="relative mb-5">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold-antique" />
          <input
            type="text"
            value={searchTerm}
            onChange={handleInputChange}
            placeholder="Type any keyword (e.g. Kesariya, Arijit, Weekend, Tauba, Diljit, Sad, Party)..."
            className="w-full bg-charcoal/90 border border-gold-antique/30 rounded-full pl-12 pr-12 py-3.5 text-gold-warm placeholder:text-sonora-muted focus:outline-none focus:border-gold-champagne focus:shadow-gold transition-all text-sm md:text-base"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-sonora-muted hover:text-gold-champagne transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        {/* Quick Filter Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {QUICK_SEARCH_CHIPS.map((chip) => (
            <button
              key={chip}
              onClick={() => handleChipClick(chip)}
              className={`px-3 py-1 rounded-full text-xs font-mono transition-all ${
                queryParam.toLowerCase() === chip.toLowerCase()
                  ? "bg-gradient-to-r from-gold-antique to-gold-champagne text-obsidian font-bold shadow-gold"
                  : "bg-charcoal/80 text-gold-champagne/80 hover:text-gold-warm border border-gold-fracture/60 hover:border-gold-antique/40 hover:bg-bronze/40"
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Results Section */}
      <div className="space-y-10">
        {/* Tracks */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Music className="w-4 h-4 text-gold-antique" />
              <h2 className="font-editorial text-xl font-bold text-gold-warm">
                {queryParam ? `Tracks for "${queryParam}"` : "Universal Master Selections"}
              </h2>
              {searchResults?.tracks && (
                <span className="text-xs font-mono text-sonora-muted/80">({searchResults.tracks.length} releases)</span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {isLoading && (
                <span className="text-xs text-gold-antique animate-pulse flex items-center gap-1 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold-antique animate-ping" />
                  Searching Master Catalog...
                </span>
              )}

              {/* View Switcher: Rows vs Vinyl Sleeve Grid */}
              <div className="hidden sm:flex items-center rounded-xl bg-obsidian border border-gold-fracture/60 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("row")}
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === "row" ? "bg-bronze text-gold-champagne shadow-sm" : "text-sonora-muted hover:text-gold-warm"
                  }`}
                  title="Editorial Row View"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-lg transition-all ${
                    viewMode === "grid" ? "bg-bronze text-gold-champagne shadow-sm" : "text-sonora-muted hover:text-gold-warm"
                  }`}
                  title="Vinyl Sleeve Grid View"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {searchResults?.tracks && searchResults.tracks.length > 0 ? (
            viewMode === "row" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {searchResults.tracks.map((track, idx) => (
                  <SonoraTrackRow
                    key={track.id}
                    track={track}
                    index={idx}
                    queueContext={searchResults.tracks}
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {searchResults.tracks.map((track) => (
                  <SonoraTrackCard
                    key={track.id}
                    track={track}
                    queueContext={searchResults.tracks}
                  />
                ))}
              </div>
            )
          ) : (
            !isLoading && (
              <div className="p-12 text-center rounded-2xl bg-charcoal/40 border border-gold-fracture/40">
                <p className="text-sm text-gold-warm mb-1">No songs matched "{queryParam}".</p>
                <p className="text-xs text-sonora-muted">Try a different keyword or artist name above.</p>
              </div>
            )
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
                  className="p-5 rounded-2xl bg-charcoal/60 border border-gold-fracture/40 hover:border-gold-antique/40 cursor-pointer text-center group transition-all hover:bg-bronze/30 shadow-surface"
                >
                  <div className="relative w-20 h-20 mx-auto mb-3">
                    <img
                      src={artist.imageUrl || "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80"}
                      alt={artist.name}
                      className="w-full h-full rounded-full object-cover border-2 border-gold-antique/30 group-hover:scale-105 group-hover:border-gold-champagne transition-all shadow-md"
                    />
                    <div className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-gold-antique border-2 border-charcoal flex items-center justify-center" />
                  </div>
                  <h3 className="font-editorial font-bold text-sm text-gold-warm group-hover:text-gold-champagne truncate">
                    {artist.name}
                  </h3>
                  <p className="text-[11px] text-sonora-muted font-mono mt-0.5">Verified Master Artist</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

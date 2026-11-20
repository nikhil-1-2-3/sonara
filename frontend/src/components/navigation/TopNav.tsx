import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, User, LogOut, Radio, Music, Shield, X } from "lucide-react";
import { useAuthStore } from "../../stores/authStore.js";
import { GoldButton } from "../common/GoldButton.js";
import { SearchSuggestions } from "./SearchSuggestions.js";
import { api } from "../../services/api.js";
import { TrackSummary, ArtistSummary } from "@sonora/contracts";

export const TopNav: React.FC = () => {
  const navigate = useNavigate();
  const { user, openAuthModal, logout } = useAuthStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [suggestedTracks, setSuggestedTracks] = useState<TrackSummary[]>([]);
  const [suggestedArtists, setSuggestedArtists] = useState<ArtistSummary[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const debounceTimerRef = useRef<any>(null);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSuggestedTracks([]);
      setSuggestedArtists([]);
      setIsSuggestionsOpen(false);
      return;
    }

    setIsSearching(true);
    debounceTimerRef.current = setTimeout(async () => {
      try {
        const results = await api.searchMusic(trimmed);
        setSuggestedTracks(results.tracks || []);
        setSuggestedArtists((results.artists as any) || []);
        setIsSuggestionsOpen(true);
      } catch (err) {
        console.warn("[Live Search Error]", err);
      } finally {
        setIsSearching(false);
      }
    }, 220);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSuggestionsOpen(false);
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="h-16 border-b border-gold-fracture/40 bg-obsidian/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-4 md:px-8">
      {/* Search Input with Live Suggestions */}
      <div className="relative w-full max-w-md hidden sm:block">
        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gold-antique" />
          <input
            type="text"
            placeholder="Search keywords, songs, artists (e.g. Kesariya, Arijit, Weekend)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (searchQuery.trim().length >= 2) setIsSuggestionsOpen(true);
            }}
            className="w-full bg-charcoal/70 border border-gold-fracture/60 rounded-full pl-10 pr-9 py-2 text-sm text-gold-warm placeholder:text-sonora-muted/60 focus:outline-none focus:border-gold-antique/60 focus:bg-charcoal transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setIsSuggestionsOpen(false);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sonora-muted hover:text-gold-champagne transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>

        {/* Live Search Suggestions Dropdown */}
        <SearchSuggestions
          query={searchQuery}
          isOpen={isSuggestionsOpen}
          onClose={() => setIsSuggestionsOpen(false)}
          tracks={suggestedTracks}
          artists={suggestedArtists}
          isLoading={isSearching}
        />
      </div>

      {/* Mobile Title (when search is hidden) */}
      <div className="sm:hidden flex items-center gap-2.5">
        <img src="/logo.png" alt="Sonora" className="w-8 h-8 object-contain filter drop-shadow-[0_0_8px_rgba(250,255,0,0.3)]" />
        <span className="font-nighty text-xl tracking-wider text-[#FAFF00]">SONORA</span>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Together Live Status Pill */}
        <Link
          to="/together"
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-bronze/60 border border-gold-antique/20 hover:border-gold-antique/50 text-xs text-gold-champagne transition-all"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold-antique opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-gold-champagne"></span>
          </span>
          <span className="font-medium tracking-wide hidden md:inline">SONORA Together</span>
          <Radio className="w-3.5 h-3.5 md:hidden" />
        </Link>

        {/* User Account / Sign In */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2.5 p-1 rounded-full border border-gold-antique/30 hover:border-gold-champagne transition-all"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-bronze to-obsidian flex items-center justify-center text-xs font-semibold text-gold-champagne">
                {user.displayName.charAt(0).toUpperCase()}
              </div>
            </button>

            {isDropdownOpen && (
              <div 
                className="absolute right-0 mt-2 w-52 bg-charcoal border border-gold-antique/20 rounded-2xl shadow-surface py-2 z-50 text-sm"
                onClick={() => setIsDropdownOpen(false)}
              >
                <div className="px-4 py-2 border-b border-white/5">
                  <p className="font-medium text-gold-warm truncate">{user.displayName}</p>
                  <p className="text-xs text-sonora-muted truncate">@{user.username}</p>
                </div>

                <Link
                  to="/library"
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sonora-muted hover:text-gold-champagne hover:bg-white/5 transition-colors"
                >
                  <Music className="w-4 h-4" />
                  Your Library
                </Link>

                <Link
                  to="/artist-portal"
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sonora-muted hover:text-gold-champagne hover:bg-white/5 transition-colors"
                >
                  <Shield className="w-4 h-4" />
                  Artist Portal
                </Link>

                <button
                  onClick={() => logout()}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-red-400/80 hover:text-red-400 hover:bg-white/5 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <GoldButton size="sm" onClick={() => openAuthModal("login")}>
            Sign In
          </GoldButton>
        )}
      </div>
    </header>
  );
};


import React from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  Home, 
  Compass, 
  Search, 
  Library, 
  Users, 
  MessageSquare, 
  Sparkles,
  Radio
} from "lucide-react";

export const Sidebar: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { label: "Home", path: "/", icon: Home },
    { label: "Discover", path: "/discover", icon: Compass },
    { label: "Search", path: "/search", icon: Search },
    { label: "Library", path: "/library", icon: Library },
    { label: "Together", path: "/together", icon: Radio, highlight: true },
    { label: "Community", path: "/community", icon: MessageSquare },
    { label: "Artist Portal", path: "/artist-portal", icon: Sparkles },
  ];

  return (
    <aside className="hidden md:flex flex-col items-center w-20 hover:w-56 transition-all duration-300 ease-in-out bg-obsidian-light border-r border-gold-fracture/40 py-6 z-30 select-none group">
      {/* Brand Monogram */}
      <Link to="/" className="flex items-center gap-3 px-4 mb-8">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-bronze to-obsidian border border-gold-antique/40 flex items-center justify-center shadow-gold shrink-0">
          <span className="font-editorial text-lg font-bold text-gold-champagne tracking-wider">S</span>
        </div>
        <span className="font-editorial font-bold text-lg tracking-widest text-gold-warm opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
          SONORA
        </span>
      </Link>

      {/* Navigation Links */}
      <nav className="flex flex-col gap-2 w-full px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3.5 px-3 py-3 rounded-xl transition-all duration-200 group/item ${
                isActive
                  ? "bg-bronze text-gold-champagne border border-gold-antique/30 shadow-gold"
                  : "text-sonora-muted hover:text-gold-warm hover:bg-white/[0.04]"
              } ${item.highlight && !isActive ? "text-gold-antique/80 hover:text-gold-champagne" : ""}`}
              title={item.label}
            >
              <Icon className={`w-5 h-5 shrink-0 transition-transform duration-200 group-hover/item:scale-110 ${isActive ? "text-gold-champagne" : ""}`} />
              <span className="text-sm font-medium tracking-wide whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto w-full px-4 text-center">
        <div className="hidden group-hover:block text-[10px] text-sonora-muted/60 tracking-widest uppercase font-mono transition-opacity duration-300">
          Universe of Sound
        </div>
      </div>
    </aside>
  );
};


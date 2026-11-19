import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Compass, Search, Library, Radio } from "lucide-react";

export const MobileNav: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { label: "Home", path: "/", icon: Home },
    { label: "Discover", path: "/discover", icon: Compass },
    { label: "Search", path: "/search", icon: Search },
    { label: "Library", path: "/library", icon: Library },
    { label: "Together", path: "/together", icon: Radio },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-obsidian-light/95 backdrop-blur-lg border-t border-gold-fracture/40 flex items-center justify-around z-30 px-2">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;

        return (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg transition-colors ${
              isActive ? "text-gold-champagne" : "text-sonora-muted hover:text-gold-warm"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] tracking-wider font-medium">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};


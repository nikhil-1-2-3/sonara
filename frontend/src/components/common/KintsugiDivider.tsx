import React from "react";

export const KintsugiDivider: React.FC<{ className?: string }> = ({ className = "" }) => {
  return (
    <div className={`relative w-full py-4 flex items-center justify-center ${className}`}>
      <div className="w-full h-px bg-gradient-to-r from-transparent via-gold-antique/30 to-transparent" />
      <div className="absolute w-2 h-2 rotate-45 border border-gold-antique/50 bg-obsidian" />
    </div>
  );
};


import React from "react";

interface GoldButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export const GoldButton: React.FC<GoldButtonProps> = ({
  variant = "primary",
  size = "md",
  children,
  className = "",
  ...props
}) => {
  const base = "inline-flex items-center justify-center font-medium transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none rounded-full";

  const sizeStyles = {
    sm: "px-3.5 py-1.5 text-xs gap-1.5",
    md: "px-5 py-2.5 text-sm gap-2",
    lg: "px-7 py-3 text-base gap-2.5",
  };

  const variantStyles = {
    primary: "bg-gradient-to-r from-gold-antique to-gold-champagne text-obsidian font-semibold hover:shadow-gold hover:brightness-105",
    secondary: "bg-bronze hover:bg-bronze-light text-gold-champagne border border-gold-antique/20 hover:border-gold-antique/40",
    outline: "border border-gold-antique/30 hover:border-gold-antique text-gold-warm hover:text-gold-champagne hover:bg-gold-antique/10",
    ghost: "text-gold-warm/80 hover:text-gold-champagne hover:bg-white/5",
  };

  return (
    <button
      className={`${base} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};


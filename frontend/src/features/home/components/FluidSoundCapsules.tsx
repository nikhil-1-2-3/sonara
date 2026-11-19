import React from "react";
import { Link } from "react-router-dom";
import { Compass, Sparkles, Disc, Waves, Flame, Moon, Heart, Zap } from "lucide-react";

interface MoodCapsule {
  id: string;
  title: string;
  description: string;
  scriptLabel: string;
  icon: React.ReactNode;
  gradient: string;
  ambientBloom: string;
}

const MOOD_CAPSULES: MoodCapsule[] = [
  {
    id: "bollywood-blockbusters",
    title: "Bollywood Blockbusters",
    description: "Grand cinematic celebrations, festive brass & iconic orchestra.",
    scriptLabel: "Cinematic Grandeur",
    icon: <Sparkles className="w-4 h-4 text-gold-champagne" />,
    gradient: "from-[#292117] via-[#C6A15B]/30 to-[#090909]",
    ambientBloom: "rgba(198, 161, 91, 0.25)",
  },
  {
    id: "punjabi-heat",
    title: "Punjabi High-Voltage",
    description: "Pure Punjabi fire: Dhol rhythms, 808 swagger & chart anthems.",
    scriptLabel: "Urban Swagger",
    icon: <Zap className="w-4 h-4 text-gold-champagne" />,
    gradient: "from-[#1c160f] via-[#3d3224] to-[#090909]",
    ambientBloom: "rgba(224, 197, 139, 0.25)",
  },
  {
    id: "soulful-romantic",
    title: "Soulful Romantic & Sufi",
    description: "Heartwarming acoustic poetry, acoustic strings & devotion.",
    scriptLabel: "Poetic Intimacy",
    icon: <Heart className="w-4 h-4 text-gold-champagne" />,
    gradient: "from-[#121212] via-[#292117] to-[#090909]",
    ambientBloom: "rgba(198, 161, 91, 0.2)",
  },
  {
    id: "chill-lofi",
    title: "Desi Lo-Fi & Twilight Chill",
    description: "Warm tape-saturation, gentle rains, and relaxed acoustic chords.",
    scriptLabel: "Late Night Echoes",
    icon: <Moon className="w-4 h-4 text-gold-champagne" />,
    gradient: "from-[#090909] via-[#1c160f] to-[#121212]",
    ambientBloom: "rgba(146, 144, 138, 0.2)",
  },
  {
    id: "indian-classical",
    title: "Classical Ragas & Sitar",
    description: "Meditative sitar improvisations, complex talas & spiritual transcendence.",
    scriptLabel: "Sacred Harmonics",
    icon: <Waves className="w-4 h-4 text-gold-champagne" />,
    gradient: "from-[#1c160f] via-[#C6A15B]/20 to-[#090909]",
    ambientBloom: "rgba(198, 161, 91, 0.25)",
  },
];

export const FluidSoundCapsules: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <span className="font-pepita text-2xl text-gold-champagne block">
            Acoustic Mood Spheres
          </span>
          <h2 className="font-reporter text-2xl sm:text-3xl font-bold text-gold-warm">
            Explore the Universe of Indian Sound
          </h2>
        </div>
        <Link
          to="/discover"
          className="text-xs font-mono text-gold-antique hover:text-gold-champagne flex items-center gap-1.5 transition-colors"
        >
          <span>ALL SONIC REALMS</span>
          <Compass className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Morphing Fluid Capsule Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {MOOD_CAPSULES.map((capsule, idx) => (
          <Link
            key={capsule.id}
            to={`/discover?mood=${capsule.id}`}
            className="group relative h-48 rounded-3xl p-6 overflow-hidden border border-gold-antique/20 hover:border-gold-antique/60 transition-all duration-500 hover:shadow-gold flex flex-col justify-between hover:-translate-y-1.5 select-none"
            style={{
              boxShadow: "0 10px 30px -10px rgba(0,0,0,0.8), inset 0 1px 0 rgba(224,197,139,0.15)",
            }}
          >
            {/* Morphing Gradient Mesh Background */}
            <div
              className={`absolute inset-0 bg-gradient-to-br ${capsule.gradient} opacity-90 group-hover:scale-110 transition-transform duration-700`}
            />

            {/* Glowing Ambient Light Bloom */}
            <div
              className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full filter blur-2xl opacity-40 group-hover:opacity-80 transition-opacity duration-500 pointer-events-none"
              style={{ background: capsule.ambientBloom }}
            />

            {/* Subtle Kintsugi Gold Line */}
            <div className="absolute top-0 right-0 w-24 h-[1px] bg-gradient-to-l from-gold-champagne/40 to-transparent pointer-events-none" />

            {/* Top Bar inside Capsule */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="font-pepita text-lg text-gold-champagne">
                {capsule.scriptLabel}
              </span>
              <div className="p-2 rounded-full bg-black/40 backdrop-blur-md border border-gold-antique/25 group-hover:rotate-45 transition-transform duration-300">
                {capsule.icon}
              </div>
            </div>

            {/* Live Audio Equalizer Waveform Bars that dance on hover */}
            <div className="relative z-10 flex items-end gap-1 h-5 my-auto opacity-40 group-hover:opacity-100 transition-opacity">
              {[30, 60, 95, 45, 80, 50, 70].map((h, i) => (
                <span
                  key={i}
                  className="w-1 bg-gradient-to-t from-gold-antique to-gold-champagne rounded-full transition-all duration-300 group-hover:animate-pulse"
                  style={{ height: `${h}%`, animationDelay: `${i * 100}ms` }}
                />
              ))}
            </div>

            {/* Bottom Meta */}
            <div className="relative z-10">
              <span className="font-mono text-[9px] text-sonora-muted/80 uppercase tracking-widest block mb-0.5">
                SONIC REALM • 0{idx + 1}
              </span>
              <h3 className="font-reporter font-bold text-lg text-gold-warm group-hover:text-gold-champagne transition-colors leading-snug">
                {capsule.title}
              </h3>
              <p className="text-[11px] text-sonora-muted/80 line-clamp-1 mt-1 font-sans">
                {capsule.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};


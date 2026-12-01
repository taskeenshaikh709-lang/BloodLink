import React from 'react';
import { ShieldCheck, Plus, Activity } from 'lucide-react';

/**
 * Hero3DVisual
 * Refined CSS/SVG 3D healthcare-tech illustration.
 * Uses layered perspective, translucent orbital paths, volumetric blood drop + cross emblem,
 * floating glassmorphic telemetry badges, and mobile-safe bounded sizing.
 */
export const Hero3DVisual = () => {
  return (
    <div
      aria-hidden="true"
      className="relative w-full max-w-[340px] sm:max-w-[400px] h-[270px] sm:h-[320px] mx-auto flex items-center justify-center select-none pointer-events-none overflow-hidden sm:overflow-visible"
    >
      {/* Soft Ambient Depth Halo */}
      <div className="absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full bg-gradient-to-tr from-red-500/20 via-red-400/10 to-blue-500/15 dark:from-red-500/25 dark:via-red-400/10 dark:to-blue-500/20 blur-3xl" />

      {/* Subtle Heartbeat Pulse Ring */}
      <div
        className="absolute w-40 h-40 sm:w-48 sm:h-48 rounded-full border border-red-400/30 dark:border-red-400/25"
        style={{ animation: 'heartbeatRing 3.4s cubic-bezier(0.16, 1, 0.3, 1) infinite' }}
      />

      {/* Primary 3D Tilted Orbital Ring */}
      <div
        className="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border border-red-300/60 dark:border-red-400/30"
        style={{
          transform: 'perspective(900px) rotateX(68deg) rotateY(-14deg)',
          boxShadow: '0 12px 30px -8px rgba(220, 38, 38, 0.18)'
        }}
      >
        <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white dark:bg-slate-900 border-2 border-red-500 shadow-md" />
        <div className="absolute -bottom-1.5 left-1/4 w-3 h-3 rounded-full bg-blue-500 border-2 border-white dark:border-slate-900 shadow-md" />
      </div>

      {/* Secondary Counter-Tilted Translucent Ring */}
      <div
        className="hidden sm:block absolute w-60 h-60 rounded-full border border-dashed border-slate-300/80 dark:border-slate-600/50"
        style={{
          transform: 'perspective(900px) rotateX(72deg) rotateY(22deg)'
        }}
      >
        <div className="absolute top-1/2 -right-1.5 w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm" />
      </div>

      {/* Soft Floating Medical Cross Symbols & Particles */}
      <div
        className="absolute top-7 left-7 sm:left-4 w-7 h-7 rounded-lg bg-white/90 dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700 shadow-md flex items-center justify-center text-red-600 dark:text-red-400"
        style={{ animation: 'floatOrb 5.2s ease-in-out infinite 0.3s' }}
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
      </div>

      <div
        className="hidden sm:flex absolute bottom-12 right-4 w-7 h-7 rounded-lg bg-white/90 dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700 shadow-md items-center justify-center text-blue-600 dark:text-blue-400"
        style={{ animation: 'floatOrb 4.8s ease-in-out infinite 1.1s' }}
      >
        <Activity className="w-3.5 h-3.5" />
      </div>

      <span
        className="absolute top-14 right-10 w-2 h-2 rounded-full bg-red-400/70"
        style={{ animation: 'subtleFloat 3.6s ease-in-out infinite 0.4s' }}
      />
      <span
        className="absolute bottom-16 left-10 w-2 h-2 rounded-full bg-blue-400/70"
        style={{ animation: 'subtleFloat 4.4s ease-in-out infinite 0.9s' }}
      />

      {/* Central Volumetric 3D Blood Drop */}
      <div
        className="relative z-10"
        style={{
          animation: 'subtleFloat 4.2s ease-in-out infinite',
          filter: 'drop-shadow(0 18px 26px rgba(220, 38, 38, 0.28)) drop-shadow(0 6px 10px rgba(15, 23, 42, 0.14))'
        }}
      >
        <svg
          viewBox="0 0 110 132"
          className="w-28 h-32 sm:w-32 sm:h-36 transform-gpu"
          style={{ transform: 'perspective(700px) rotateY(-10deg) rotateX(6deg)' }}
        >
          <defs>
            <linearGradient id="blood3dGrad" x1="18%" y1="4%" x2="82%" y2="96%">
              <stop offset="0%" stopColor="#F87171" />
              <stop offset="35%" stopColor="#DC2626" />
              <stop offset="85%" stopColor="#991B1B" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>

            <linearGradient id="specularGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            <radialGradient id="glassCore" cx="42%" cy="62%" r="48%">
              <stop offset="0%" stopColor="#FCA5A5" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#7F1D1D" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Outer Glass Rim Halo */}
          <path
            d="M55 7 C55 7 17 56 17 85 C17 106 34 123 55 123 C76 123 93 106 93 85 C93 56 55 7 55 7 Z"
            fill="url(#blood3dGrad)"
          />

          {/* Inner Translucent Core Glow */}
          <path
            d="M55 12 C55 12 22 57 22 85 C22 103 37 118 55 118 C73 118 88 103 88 85 C88 57 55 12 55 12 Z"
            fill="url(#glassCore)"
          />

          {/* Left Specular Light Rim */}
          <path
            d="M55 15 C55 15 25 58 25 84 C25 100 37 113 54 114"
            fill="none"
            stroke="url(#specularGlow)"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.72"
          />

          {/* Gloss Reflection */}
          <ellipse
            cx="39"
            cy="53"
            rx="5.5"
            ry="11"
            transform="rotate(-24 39 53)"
            fill="#FFFFFF"
            opacity="0.48"
          />

          {/* White Medical Cross Emblem */}
          <g transform="translate(55, 84) scale(0.95)">
            <rect
              x="-12"
              y="-3.8"
              width="24"
              height="7.6"
              rx="2.8"
              fill="#FFFFFF"
              filter="drop-shadow(0 2px 3px rgba(0,0,0,0.28))"
            />
            <rect
              x="-3.8"
              y="-12"
              width="7.6"
              height="24"
              rx="2.8"
              fill="#FFFFFF"
              filter="drop-shadow(0 2px 3px rgba(0,0,0,0.28))"
            />
          </g>
        </svg>
      </div>

      {/* Floating Glass Card 1: Form 28C Verified */}
      <div
        className="absolute top-4 right-2 sm:right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/90 px-3 py-1.5 rounded-xl shadow-lg flex items-center space-x-2"
        style={{
          animation: 'floatOrb 4.6s ease-in-out infinite 0.2s',
          transform: 'perspective(700px) rotateY(-6deg)'
        }}
      >
        <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" />
        </div>
        <div className="text-left leading-tight">
          <div className="text-[11px] font-semibold text-slate-900 dark:text-slate-100">Form 28C</div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">Licensed Centres</div>
        </div>
      </div>

      {/* Floating Glass Card 2: Live Coordination Grid */}
      <div
        className="absolute bottom-3 left-2 sm:left-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/90 px-3 py-1.5 rounded-xl shadow-lg flex items-center space-x-2"
        style={{
          animation: 'floatOrb 4.2s ease-in-out infinite 0.8s',
          transform: 'perspective(700px) rotateY(6deg)'
        }}
      >
        <span className="relative flex h-2.5 w-2.5 flex-shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
        </span>
        <span className="text-[11px] font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
          Parallel Coordination Grid
        </span>
      </div>
    </div>
  );
};

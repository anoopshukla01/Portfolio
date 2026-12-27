import React from 'react';

export const LuxuryFlowerSVG = ({ className = "w-64 h-64", opacity = 0.85, rotation = 0 }) => {
  return (
    <svg
      viewBox="0 0 400 400"
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: `rotate(${rotation}deg)` }}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id="flowerCenterGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#C75D74" stopOpacity="0.8" />
          <stop offset="45%" stopColor="#8A1F37" stopOpacity="0.6" />
          <stop offset="85%" stopColor="#3C0A15" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#1E040A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="petalGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A82B48" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#5E1122" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#25050C" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="petalGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#C75D74" stopOpacity="0.75" />
          <stop offset="50%" stopColor="#75152B" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#25050C" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="petalHighlight" x1="0%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#E2A6B3" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#75152B" stopOpacity="0" />
        </linearGradient>
        <filter id="bloomSoft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Atmospheric center glow */}
      <circle cx="200" cy="200" r="160" fill="url(#flowerCenterGlow)" filter="url(#bloomSoft)" />

      {/* Outer Petals Layer */}
      <g opacity={opacity} filter="drop-shadow(0 15px 30px rgba(15, 3, 7, 0.7))">
        {/* Petal 1 - Top */}
        <path
          d="M200 40 C240 70 280 130 260 190 C230 180 170 180 140 190 C120 130 160 70 200 40 Z"
          fill="url(#petalGrad1)"
          stroke="rgba(216, 185, 163, 0.15)"
          strokeWidth="1"
        />
        {/* Petal 2 - Top Right */}
        <path
          d="M320 90 C340 140 330 210 260 230 C240 200 200 170 190 150 C230 120 280 80 320 90 Z"
          fill="url(#petalGrad2)"
          stroke="rgba(216, 185, 163, 0.15)"
          strokeWidth="1"
        />
        {/* Petal 3 - Right Bottom */}
        <path
          d="M340 240 C330 290 270 340 210 320 C200 280 200 230 200 200 C250 200 300 200 340 240 Z"
          fill="url(#petalGrad1)"
          stroke="rgba(216, 185, 163, 0.15)"
          strokeWidth="1"
        />
        {/* Petal 4 - Bottom */}
        <path
          d="M200 360 C160 330 120 270 140 210 C170 220 230 220 260 210 C280 270 240 330 200 360 Z"
          fill="url(#petalGrad2)"
          stroke="rgba(216, 185, 163, 0.15)"
          strokeWidth="1"
        />
        {/* Petal 5 - Bottom Left */}
        <path
          d="M80 310 C60 260 70 190 140 170 C160 200 200 230 210 250 C170 280 120 320 80 310 Z"
          fill="url(#petalGrad1)"
          stroke="rgba(216, 185, 163, 0.15)"
          strokeWidth="1"
        />
        {/* Petal 6 - Top Left */}
        <path
          d="M60 160 C70 110 130 60 190 80 C200 120 200 170 200 200 C150 200 100 200 60 160 Z"
          fill="url(#petalGrad2)"
          stroke="rgba(216, 185, 163, 0.15)"
          strokeWidth="1"
        />

        {/* Inner Swirl Petals */}
        <path
          d="M170 130 C210 110 250 140 240 180 C220 210 180 210 160 190 C145 160 150 140 170 130 Z"
          fill="url(#petalGrad1)"
          stroke="rgba(226, 166, 179, 0.25)"
          strokeWidth="1"
        />
        <path
          d="M230 170 C250 210 220 250 180 240 C150 220 150 180 170 160 C200 145 220 150 230 170 Z"
          fill="url(#petalGrad2)"
          stroke="rgba(226, 166, 179, 0.25)"
          strokeWidth="1"
        />
        
        {/* Central Core & Stamen Dots */}
        <circle cx="200" cy="200" r="26" fill="#3D0813" stroke="#8A1F37" strokeWidth="2" />
        <circle cx="200" cy="200" r="14" fill="#6B1428" />
        <circle cx="195" cy="194" r="3" fill="#D8B9A3" opacity="0.8" />
        <circle cx="206" cy="196" r="2.5" fill="#D8B9A3" opacity="0.8" />
        <circle cx="202" cy="205" r="2" fill="#D8B9A3" opacity="0.7" />
        <circle cx="193" cy="204" r="2.5" fill="#D8B9A3" opacity="0.7" />
      </g>
    </svg>
  );
};

export const PetalDrop = ({ className = "w-16 h-16", rotation = 25 }) => (
  <svg
    viewBox="0 0 100 100"
    className={`pointer-events-none select-none ${className}`}
    style={{ transform: `rotate(${rotation}deg)` }}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M50 10 C70 35 85 65 65 85 C45 100 20 85 20 60 C20 40 40 20 50 10 Z"
      fill="url(#petalGradSingle)"
      stroke="rgba(216, 185, 163, 0.15)"
      strokeWidth="0.8"
    />
    <defs>
      <linearGradient id="petalGradSingle" x1="20%" y1="10%" x2="80%" y2="90%">
        <stop offset="0%" stopColor="#A82B48" stopOpacity="0.85" />
        <stop offset="60%" stopColor="#661324" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#25050C" stopOpacity="0.9" />
      </linearGradient>
    </defs>
  </svg>
);

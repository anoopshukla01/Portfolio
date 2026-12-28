import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Figma,
  Palette,
  Sparkles,
  Code2,
  Smartphone,
  Atom,
  Terminal,
  FileText,
  Cpu,
  Layers,
  Workflow,
  Plus
} from 'lucide-react';
import { portfolioData } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

const toolIconMap = {
  'Figma': Figma,
  'Canva': Palette,
  'Cursor': Sparkles,
  'VS Code': Code2,
  'Flutter': Smartphone,
  'React Native': Atom,
  'Android Studio': Terminal,
  'Notion': FileText,
  'Antigravity': Cpu,
  'Stitch': Layers,
  'Google Flow': Workflow,
};

export const ToolsIUse = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.tools-header',
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );

      gsap.fromTo(
        '.tool-tile',
        { scale: 0.85, opacity: 0, y: 30 },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.05,
          ease: 'back.out(1.4)',
          scrollTrigger: {
            trigger: '.tools-grid',
            start: 'top 85%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="tools"
      ref={sectionRef}
      className="relative w-full py-16 sm:py-24 md:py-28 px-4 sm:px-6 md:px-14 lg:px-20 max-w-[1720px] mx-auto z-20"
    >
      {/* Background Soft Glow */}
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[280px] h-[280px] md:w-[500px] md:h-[500px] bg-radial from-[#8A1F37]/15 to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="tools-header border-b border-[#D8B9A3]/15 pb-6 sm:pb-8 mb-10 sm:mb-14 md:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-super-wide text-[#C75D74] font-medium block mb-2">
            Tech Stack &amp; Software
          </span>
          <h2 className="font-display-hero text-4xl sm:text-5xl md:text-6xl text-[#FAF6F2]">
            TOOLS I USE
          </h2>
        </div>
        <p className="text-xs sm:text-sm uppercase tracking-extra-wide text-[#D8B9A3]/60 max-w-xs text-left md:text-right">
          Handpicked suite for maximum speed, precision &amp; creative freedom
        </p>
      </div>

      {/* 4x3 Grid (Desktop), 3x4 (Tablet), 2x6 (Mobile) - Perfectly Balanced 12 Tiles */}
      <div className="tools-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {portfolioData.tools.map((tool) => {
          const Icon = toolIconMap[tool.name] || Code2;
          return (
            <div
              key={tool.name}
              data-cursor="Tool"
              className="tool-tile editorial-panel rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center text-center group hover:scale-[1.03] hover:border-[#C75D74]/50 transition-all duration-300 relative overflow-hidden"
            >
              {/* Subtle top indicator */}
              <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-[#8A1F37] group-hover:bg-[#C75D74] transition-colors" />

              <div className="w-12 h-12 rounded-xl bg-[#1C0C12] border border-[#D8B9A3]/15 flex items-center justify-center text-[#D8B9A3] group-hover:bg-[#8A1F37] group-hover:text-white transition-all duration-300 mb-4 shadow-md group-hover:rotate-6">
                <Icon className="w-6 h-6 transition-transform duration-300 group-hover:scale-110" />
              </div>

              <h3 className="font-medium text-base sm:text-lg text-[#FAF6F2] group-hover:text-[#E8D0C0] transition-colors">
                {tool.name}
              </h3>

              <span className="text-[11px] uppercase tracking-widest text-[#D8B9A3]/50 mt-1">
                {tool.category}
              </span>
            </div>
          );
        })}

        {/* 12th Tile: Balanced final tile "& more great tools" */}
        <div
          data-cursor="Discover"
          className="tool-tile editorial-panel rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center text-center border-dashed border-[#8A1F37]/50 bg-[#160910]/40 group hover:border-[#C75D74] transition-all duration-300"
        >
          <div className="w-12 h-12 rounded-xl bg-[#250912] border border-[#8A1F37]/40 flex items-center justify-center text-[#C75D74] group-hover:bg-[#8A1F37] group-hover:text-white transition-all duration-300 mb-4 group-hover:scale-110">
            <Plus className="w-6 h-6" />
          </div>

          <h3 className="font-serif italic text-base sm:text-lg text-[#FAF6F2]">
            &amp; more great tools
          </h3>

          <span className="text-[11px] uppercase tracking-widest text-[#C75D74]/80 mt-1">
            Always evolving
          </span>
        </div>
      </div>
    </section>
  );
};

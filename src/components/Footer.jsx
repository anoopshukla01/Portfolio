import React from 'react';
import { Sparkles, ArrowUp } from 'lucide-react';
import { LuxuryFlowerSVG } from './FlowerDecor';
import { useLenis } from './SmoothScroll';

export const Footer = () => {
  const lenis = useLenis();

  const scrollToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.5 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="relative w-full overflow-hidden border-t border-[#D8B9A3]/15 bg-[#0B0709]/75 backdrop-blur-md py-12 sm:py-16 px-4 sm:px-6 md:px-14 lg:px-20 z-20">
      {/* Bleeding flower decoration in footer area */}
      <div className="absolute -bottom-28 -left-20 w-72 h-72 pointer-events-none opacity-40">
        <LuxuryFlowerSVG className="w-full h-full" rotation={65} opacity={0.6} />
      </div>

      <div className="relative z-10 max-w-[1720px] mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        {/* Left Side: Thank you for visiting with sparkle */}
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-[#C75D74] animate-pulse" />
          <span className="font-serif italic text-2xl sm:text-3xl text-[#FAF6F2]">
            Thank you for visiting
          </span>
        </div>

        {/* Center: Monogram & Copyright */}
        <div className="text-center text-xs tracking-super-wide uppercase text-[#D8B9A3]/65">
          <span>&copy; {new Date().getFullYear()} Anoop Shukla. All Rights Reserved.</span>
        </div>

        {/* Right Side: Back to Top */}
        <button
          onClick={scrollToTop}
          data-cursor="Top"
          className="group flex items-center gap-2 text-xs uppercase tracking-super-wide text-[#D8B9A3]/80 hover:text-[#FAF6F2] transition-colors"
        >
          <span>Back to Top</span>
          <div className="w-8 h-8 rounded-full border border-[#D8B9A3]/20 group-hover:border-[#C75D74] group-hover:bg-[#8A1F37] flex items-center justify-center transition-all">
            <ArrowUp className="w-3.5 h-3.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </button>
      </div>
    </footer>
  );
};

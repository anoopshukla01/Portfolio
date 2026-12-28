import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Sparkles, Globe, ArrowDown } from 'lucide-react';
import { LuxuryFlowerSVG, PetalDrop } from './FlowerDecor';
import { ForegroundSubjectCanvas } from './ForegroundSubjectCanvas';
import { portfolioData } from '../data/portfolioData';

export const HeroSection = () => {
  const heroRef = useRef(null);
  const titleRef = useRef(null);
  const flowerLeftRef = useRef(null);
  const flowerRightRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-reveal',
        { y: 25, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.1,
          stagger: 0.12,
          ease: 'power3.out',
          delay: 0.15,
        }
      );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  // Subtle desktop mouse parallax for floating title and corner flowers
  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    let curX = 0;
    let curY = 0;
    let targetX = 0;
    let targetY = 0;
    let animId;

    const onMouseMove = (e) => {
      const halfW = window.innerWidth / 2;
      const halfH = window.innerHeight / 2;
      targetX = (e.clientX - halfW) / halfW;
      targetY = (e.clientY - halfH) / halfH;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const tick = () => {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;

      if (titleRef.current) {
        titleRef.current.style.transform = `translate3d(${curX * -12}px, ${curY * -8}px, 0)`;
      }
      if (flowerLeftRef.current) {
        flowerLeftRef.current.style.transform = `translate3d(${curX * -18}px, ${curY * -14}px, 0) rotate(${curX * 5}deg)`;
      }
      if (flowerRightRef.current) {
        flowerRightRef.current.style.transform = `translate3d(${curX * 18}px, ${curY * 16}px, 0) rotate(${curX * -6}deg)`;
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative z-10 w-full min-h-[100dvh] md:h-screen md:max-h-screen overflow-x-hidden md:overflow-hidden flex flex-col justify-between gap-5 md:gap-0 px-4 sm:px-6 md:px-14 lg:px-20 py-4 md:py-6 max-w-[1720px] mx-auto select-none"
    >
      {/* 
        LAYER ORDER:
        z-5:  Corner floral decorations (dimmed and pushed to edge so text is never obscured)
        z-10: Giant "PORTFOLIO" title in pure brilliant WHITE
        z-15: Foreground Subject Canvas (keys out yellow background, rendering Anoop in front of text)
        z-20: Top bar, Headline, Buttons, Bio, Location, Bottom Cue (all pure WHITE, 100% visible)
      */}

      {/* Layer 5: Corner Flowers */}
      <div
        ref={flowerLeftRef}
        className="absolute -top-20 -left-28 w-64 h-64 md:w-[420px] md:h-[420px] pointer-events-none z-[5] opacity-40 will-change-transform"
      >
        <LuxuryFlowerSVG className="w-full h-full" rotation={-25} opacity={0.8} />
      </div>

      <div
        ref={flowerRightRef}
        className="absolute -bottom-28 -right-28 w-60 h-60 md:w-[400px] md:h-[400px] pointer-events-none z-[5] opacity-35 will-change-transform"
      >
        <LuxuryFlowerSVG className="w-full h-full" rotation={135} opacity={0.75} />
      </div>

      <div className="absolute top-1/4 right-8 pointer-events-none z-[5] hidden xl:block">
        <PetalDrop className="w-12 h-12 opacity-40 animate-float-slow" rotation={35} />
      </div>

      {/* Layer 15: Foreground Subject Canvas (Renders Anoop's head/body in FRONT of PORTFOLIO title) */}
      <ForegroundSubjectCanvas />

      {/* Layer 20: Top-Bar Labels (Pure White, high contrast) */}
      <header className="hero-reveal relative z-20 w-full flex items-center justify-between text-xs md:text-sm uppercase tracking-super-wide text-white font-medium border-b border-white/15 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF4A6E] animate-ping" />
          <span className="font-semibold text-white drop-shadow-sm">
            Developer &amp; Designer
          </span>
        </div>
        <div className="hidden sm:block text-white/70 font-normal">
          anoopshukla.design
        </div>
        <div className="tracking-super-wide text-right font-semibold text-white drop-shadow-sm">
          Creative Portfolio
        </div>
      </header>

      {/* Layer 10: Center Giant Hero Title "PORTFOLIO" (BEHIND Anoop's head) */}
      <div className="relative my-auto w-full flex flex-col items-center justify-center">
        <div
          ref={titleRef}
          className="hero-reveal relative z-10 w-full flex items-center justify-center will-change-transform pointer-events-none select-none text-center"
        >
          <h1
            className="font-display-hero text-[14.5vw] sm:text-[16.5vw] md:text-[18.2vw] font-black tracking-[-0.04em] text-white leading-[0.76] drop-shadow-[0_4px_35px_rgba(0,0,0,0.65)]"
            style={{
              textShadow: '0 8px 30px rgba(0,0,0,0.7), 0 2px 4px rgba(0,0,0,0.5)',
            }}
          >
            PORTFOLIO
          </h1>
        </div>

        {/* Subtitle tag below title */}
        <div className="hero-reveal relative z-20 text-center mt-2">
          <span className="inline-block px-3 py-1 rounded-full bg-black/40 border border-white/20 text-[11px] uppercase tracking-super-wide text-white font-medium backdrop-blur-sm drop-shadow-sm">
            Visual Director &amp; Software Architect
          </span>
        </div>
      </div>

      {/* Layer 20: Content Columns flanking the subject (Pure White, razor-sharp legibility) */}
      <div className="relative z-20 w-full grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-end pb-3">
        {/* Left Column: Headline, Button, Signature */}
        <div className="hero-reveal md:col-span-6 lg:col-span-6 space-y-4">
          <div className="space-y-2 max-w-lg">
            <p className="text-xs uppercase tracking-super-wide text-[#FF6584] font-semibold flex items-center gap-2">
              <span className="w-5 h-[1.5px] bg-[#FF4A6E]" />
              <span>Vision &amp; Craft</span>
            </p>
            <h2 className="text-xl sm:text-3xl md:text-4xl font-light text-white leading-snug tracking-wide drop-shadow-md">
              I BUILD &amp; DESIGN DIGITAL EXPERIENCES THAT INSPIRE &amp; CONNECT
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a
              href="#contact"
              data-cursor="Connect"
              className="pill-button group bg-[#8A1F37] border-[#C75D74] text-white shadow-lg shadow-[#8A1F37]/35 hover:bg-[#A82B48] hover:scale-105"
            >
              <Sparkles className="w-4 h-4 text-white group-hover:rotate-45 transition-transform duration-300" />
              <span className="font-semibold text-white tracking-wider">
                Available for projects
              </span>
            </a>

            {/* Signature */}
            <span className="font-script-luxury text-3xl sm:text-4xl text-[#FF4A6E] tracking-normal select-none pr-2 drop-shadow-md">
              Anoop Shukla
            </span>
          </div>
        </div>

        {/* Right Column: Bio Paragraph & Location (Pure White text with backdrop scrim) */}
        <div className="hero-reveal md:col-span-6 lg:col-span-6 md:text-right space-y-4 flex flex-col md:items-end justify-end">
          <div className="p-4 sm:p-5 rounded-2xl bg-black/55 border border-white/15 backdrop-blur-md max-w-md shadow-2xl">
            <p className="text-sm sm:text-base font-normal text-white leading-relaxed drop-shadow-sm">
              I&apos;m Anoop, a web and app developer, UI/UX and graphic designer, and the founder of{' '}
              <span className="font-semibold text-white underline decoration-[#FF4A6E] underline-offset-4">
                Campus Connect
              </span>{' '}
              and{' '}
              <span className="font-semibold text-white underline decoration-[#FF4A6E] underline-offset-4">
                Tecto Mark
              </span>
              , crafting elegant, functional and user-centered digital products.
            </p>
          </div>

          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-black/65 border border-white/20 text-xs text-white uppercase tracking-widest backdrop-blur-md shadow-lg font-medium">
            <Globe className="w-3.5 h-3.5 text-[#FF4A6E]" />
            <span>Based in Lucknow, India / Working worldwide</span>
          </div>
        </div>
      </div>

      {/* Layer 20: Bottom Scroll Cue (Pure White, perfectly visible within viewport) */}
      <footer className="hero-reveal relative z-20 w-full flex items-center justify-between gap-2 text-[10px] sm:text-[11px] uppercase tracking-wider sm:tracking-super-wide text-white/90 pt-3 border-t border-white/15">
        <div className="drop-shadow-sm font-medium">
          Scroll to explore portfolio
        </div>
        <div className="flex items-center gap-1.5 text-[#FF4A6E] font-semibold animate-bounce drop-shadow-sm">
          <span>Scroll</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </div>
      </footer>
    </section>
  );
};

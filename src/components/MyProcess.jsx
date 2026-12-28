import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LuxuryFlowerSVG, PetalDrop } from './FlowerDecor';
import { portfolioData } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

export const MyProcess = () => {
  const sectionRef = useRef(null);
  const lineRef = useRef(null);
  const circleRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Reveal header
      gsap.fromTo(
        '.process-header',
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

      // Animate the vertical connecting line drawing down
      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            transformOrigin: 'top center',
            ease: 'none',
            scrollTrigger: {
              trigger: '.process-steps-container',
              start: 'top 75%',
              end: 'bottom 85%',
              scrub: 0.8,
            },
          }
        );
      }

      // Staggered reveal of process steps
      gsap.fromTo(
        '.process-step-item',
        { x: -25, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.process-steps-container',
            start: 'top 75%',
          },
        }
      );

      // Rotating circular badge
      if (circleRef.current) {
        gsap.to(circleRef.current, {
          rotate: 360,
          duration: 35,
          repeat: -1,
          ease: 'none',
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="relative w-full py-16 sm:py-24 md:py-28 px-4 sm:px-6 md:px-14 lg:px-20 max-w-[1720px] mx-auto z-20"
    >
      {/* Background Flower Decoration Bleeding Off Side */}
      <div className="absolute -top-24 -left-36 w-64 h-64 sm:w-80 sm:h-80 pointer-events-none opacity-40">
        <LuxuryFlowerSVG className="w-full h-full" rotation={-50} opacity={0.6} />
      </div>

      {/* Section Header */}
      <div className="process-header border-b border-[#D8B9A3]/15 pb-6 sm:pb-8 mb-10 sm:mb-14 md:mb-16">
        <span className="text-xs uppercase tracking-super-wide text-[#C75D74] font-medium block mb-2">
          Methodology &amp; Workflow
        </span>
        <h2 className="font-display-hero text-4xl sm:text-5xl md:text-6xl text-[#FAF6F2]">
          MY PROCESS
        </h2>
      </div>

      {/* Grid: Circular Flower Emblem + Numbered Process Steps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Side: Circular Outline containing a flower & thoughtful process quote */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 sm:p-12 editorial-panel rounded-3xl relative overflow-hidden group">
          {/* Ambient center glow */}
          <div className="absolute inset-0 bg-radial from-[#6B1428]/25 via-transparent to-transparent pointer-events-none" />

          {/* Large Circular Outline */}
          <div className="relative w-56 h-56 sm:w-80 sm:h-80 flex items-center justify-center my-4 sm:my-6">
            {/* Outer dotted/fine ring */}
            <div className="absolute inset-0 rounded-full border border-dashed border-[#D8B9A3]/25 animate-spin-very-slow" />
            
            {/* Inner solid luxury ring */}
            <div className="absolute inset-4 rounded-full border border-[#8A1F37]/60" />

            {/* SVG Curved Text along circle */}
            <svg
              ref={circleRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 300 300"
            >
              <defs>
                <path
                  id="circlePath"
                  d="M 150, 150 m -115, 0 a 115,115 0 1,1 230,0 a 115,115 0 1,1 -230,0"
                />
              </defs>
              <text className="text-[10px] uppercase tracking-[0.24em] fill-[#D8B9A3]/65 font-medium">
                <textPath href="#circlePath" startOffset="0%">
                  • A thoughtful process for meaningful results • Crafted with intention •
                </textPath>
              </text>
            </svg>

            {/* Centered Luxury Flower */}
            <div className="relative z-10 w-28 h-28 sm:w-44 sm:h-44 transition-transform duration-700 group-hover:scale-110">
              <LuxuryFlowerSVG className="w-full h-full" rotation={15} opacity={0.95} />
            </div>
          </div>

          {/* Quote Under Circular Emblem */}
          <div className="text-center max-w-xs relative z-10 mt-2 space-y-2">
            <p className="font-serif italic text-lg sm:text-xl text-[#FAF6F2]">
              &ldquo;A thoughtful process for meaningful results.&rdquo;
            </p>
            <p className="text-xs uppercase tracking-extra-wide text-[#C75D74]">
              Clarity • Craft • Consistency
            </p>
          </div>
        </div>

        {/* Right Side: Five Numbered Steps with Connecting Drawing Line */}
        <div className="lg:col-span-7 relative process-steps-container">
          {/* Vertical Connecting Thin Line */}
          <div
            ref={lineRef}
            className="absolute left-6 top-6 bottom-6 w-[1px] bg-gradient-to-b from-[#C75D74] via-[#8A1F37] to-[#D8B9A3]/20 hidden sm:block will-change-transform"
          />

          <div className="space-y-6">
            {portfolioData.processSteps.map((step, idx) => (
              <div
                key={step.step}
                className="process-step-item editorial-panel rounded-2xl p-6 sm:p-7 relative sm:pl-16 group hover:translate-x-2 transition-all duration-300"
              >
                {/* Number node over vertical line */}
                <div className="hidden sm:flex absolute left-3 top-7 -translate-x-1/2 w-7 h-7 rounded-full bg-[#120B0E] border border-[#C75D74] items-center justify-center text-[11px] font-mono text-[#FAF6F2] z-10 group-hover:bg-[#8A1F37] transition-colors">
                  {idx + 1}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-2">
                  <div className="flex items-center gap-3">
                    <span className="sm:hidden font-mono text-sm text-[#C75D74] font-semibold">
                      {step.step}
                    </span>
                    <h3 className="font-serif text-2xl sm:text-3xl text-[#FAF6F2] group-hover:text-[#E8D0C0] transition-colors">
                      {step.title}
                    </h3>
                  </div>
                  <span className="text-[11px] uppercase tracking-super-wide text-[#C75D74]/80">
                    Phase {step.step}
                  </span>
                </div>

                <p className="text-sm font-light text-[#D8B9A3]/80 leading-relaxed max-w-xl">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

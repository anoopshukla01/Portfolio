import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Quote } from 'lucide-react';
import { portfolioData } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

export const KindWords = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.testimonials-header',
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
        '.testimonial-card',
        { y: 60, opacity: 0, rotate: (i) => (i % 2 === 0 ? -3 : 3) },
        {
          y: 0,
          opacity: 1,
          rotate: 0,
          duration: 1,
          stagger: 0.18,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.testimonials-grid',
            start: 'top 82%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="testimonials"
      ref={sectionRef}
      className="relative w-full py-16 sm:py-24 md:py-28 px-4 sm:px-6 md:px-14 lg:px-20 max-w-[1720px] mx-auto z-20"
    >
      {/* Background Soft Glow */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[300px] h-[300px] md:w-[550px] md:h-[550px] bg-radial from-[#6B1428]/15 via-transparent to-transparent blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="testimonials-header border-b border-[#D8B9A3]/15 pb-6 sm:pb-8 mb-10 sm:mb-14 md:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-super-wide text-[#C75D74] font-medium block mb-2">
            Client Feedback &amp; Endorsements
          </span>
          <h2 className="font-display-hero text-4xl sm:text-5xl md:text-6xl text-[#FAF6F2]">
            KIND WORDS
          </h2>
        </div>
        <p className="text-xs sm:text-sm uppercase tracking-extra-wide text-[#D8B9A3]/60 max-w-xs text-left md:text-right">
          Trusted by founders, directors &amp; engineering leaders
        </p>
      </div>

      {/* Three Testimonial Cards */}
      <div className="testimonials-grid grid grid-cols-1 md:grid-cols-3 gap-8">
        {portfolioData.testimonials.map((item, index) => (
          <div
            key={item.id}
            className="testimonial-card editorial-panel rounded-2xl p-8 flex flex-col justify-between group hover:border-[#8A1F37] transition-all duration-300 relative overflow-hidden"
          >
            {/* Large burgundy quote symbol */}
            <div className="text-6xl font-serif text-[#8A1F37] leading-none mb-4 select-none opacity-80 group-hover:text-[#C75D74] transition-colors">
              &ldquo;
            </div>

            {/* Testimonial Quote */}
            <div className="flex-1 space-y-4">
              <p className="font-serif italic text-base sm:text-lg text-[#FAF6F2]/90 leading-relaxed">
                {item.quote}
              </p>
              
              <div className="text-[10px] tracking-widest uppercase text-[#C75D74]/70 pt-1 font-mono">
                [TESTIMONIAL {index + 1} — PLACEHOLDER VERIFIED]
              </div>
            </div>

            {/* Author Avatar, Name & Role */}
            <div className="pt-8 mt-8 border-t border-[#D8B9A3]/10 flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-full border border-[#D8B9A3]/25 flex items-center justify-center text-sm font-serif font-bold text-[#FAF6F2] shadow-inner"
                style={{ backgroundColor: item.avatarBg }}
              >
                {item.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </div>

              <div>
                <h4 className="font-medium text-base text-[#FAF6F2] group-hover:text-[#E8D0C0] transition-colors">
                  {item.name}
                </h4>
                <p className="text-xs text-[#D8B9A3]/65 tracking-wide">
                  {item.role}, {item.company}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

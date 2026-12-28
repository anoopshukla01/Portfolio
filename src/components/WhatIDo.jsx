import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Code, Smartphone, Layout, Palette, PenTool, TrendingUp, ArrowUpRight } from 'lucide-react';
import { portfolioData } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

const serviceIcons = {
  'web-dev': Code,
  'app-dev': Smartphone,
  'ui-ux': Layout,
  'graphic-design': Palette,
  'logo-design': PenTool,
  'marketing-strategy': TrendingUp,
};

export const WhatIDo = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.services-header',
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
        '.service-card',
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.services-grid',
            start: 'top 82%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative w-full py-16 sm:py-24 md:py-28 px-4 sm:px-6 md:px-14 lg:px-20 max-w-[1720px] mx-auto z-20"
    >
      {/* Header */}
      <div className="services-header border-b border-[#D8B9A3]/15 pb-6 sm:pb-8 mb-10 sm:mb-14 md:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-super-wide text-[#C75D74] font-medium block mb-2">
            Capabilities &amp; Specializations
          </span>
          <h2 className="font-display-hero text-4xl sm:text-5xl md:text-6xl text-[#FAF6F2]">
            WHAT I DO
          </h2>
        </div>
        <p className="text-xs sm:text-sm uppercase tracking-extra-wide text-[#D8B9A3]/60 max-w-xs text-left md:text-right">
          Engineering scalable code with editorial visual polish
        </p>
      </div>

      {/* Compact Row/Grid in Template Panel Style */}
      <div className="services-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {portfolioData.services.map((service, index) => {
          const Icon = serviceIcons[service.id] || Code;
          return (
            <div
              key={service.id}
              className="service-card editorial-panel rounded-2xl p-7 flex flex-col justify-between group hover:border-[#8A1F37] transition-all duration-300 relative overflow-hidden"
            >
              {/* Subtle hover background highlight */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-radial from-[#8A1F37]/20 to-transparent pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-12 h-12 rounded-xl bg-[#1D0C13] border border-[#D8B9A3]/15 flex items-center justify-center text-[#C75D74] group-hover:scale-110 group-hover:bg-[#8A1F37] group-hover:text-white transition-all duration-300">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-mono text-xs text-[#D8B9A3]/40">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="font-serif text-2xl text-[#FAF6F2] group-hover:text-[#E8D0C0] transition-colors mb-3 flex items-center justify-between">
                  <span>{service.title}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#8A1F37] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </h3>

                <p className="text-sm font-light text-[#D8B9A3]/75 leading-relaxed">
                  {service.subtitle}
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-[#D8B9A3]/10 flex items-center justify-between text-[11px] uppercase tracking-super-wide text-[#C75D74]/70">
                <span>Tailored Solutions</span>
                <span className="text-[#D8B9A3]/40">•</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

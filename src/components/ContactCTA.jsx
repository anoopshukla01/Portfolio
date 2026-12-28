import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mail, Instagram, Github, Linkedin, MapPin, Send, Copy, Check, ArrowUpRight } from 'lucide-react';
import { LuxuryFlowerSVG, PetalDrop } from './FlowerDecor';
import { portfolioData } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

export const ContactCTA = () => {
  const sectionRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.contact-reveal',
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleCopyEmail = (e) => {
    e.preventDefault();
    navigator.clipboard.writeText(portfolioData.profile.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative w-full py-16 sm:py-24 md:py-28 px-4 sm:px-6 md:px-14 lg:px-20 max-w-[1720px] mx-auto z-20 overflow-x-hidden"
    >
      {/* Background Soft Glow */}
      <div className="absolute top-1/2 right-1/3 -translate-y-1/2 w-[320px] h-[320px] md:w-[650px] md:h-[650px] bg-radial from-[#6B1428]/25 via-transparent to-transparent blur-3xl pointer-events-none" />

      {/* Main Grid: Info & CTA on Left, B&W Portrait on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left Column (7 cols): Headline, Availability, Button, Social Links */}
        <div className="lg:col-span-7 space-y-8">
          <div className="contact-reveal space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1F0C14] border border-[#8A1F37]/50 text-xs tracking-super-wide uppercase text-[#D8B9A3]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Currently open for new projects</span>
            </div>

            <h2 className="font-display-hero text-3xl sm:text-6xl md:text-7xl text-[#FAF6F2] leading-tight">
              LET&apos;S CREATE SOMETHING{' '}
              <span className="font-script-luxury text-4xl sm:text-7xl md:text-8xl text-[#C75D74] lowercase tracking-normal block sm:inline">
                Amazing
              </span>
            </h2>

            <p className="text-base sm:text-lg text-[#D8B9A3]/80 font-light max-w-xl leading-relaxed pt-2">
              Have an ambitious vision or project in mind? Let&apos;s collaborate to design and engineer an unforgettable digital experience.
            </p>
          </div>

          {/* Action Button: Pill Button to mailto */}
          <div className="contact-reveal flex flex-wrap items-center gap-4 pt-2">
            <a
              href={`mailto:${portfolioData.profile.email}`}
              data-cursor="Email"
              className="pill-button text-sm py-3.5 px-8 group bg-[#8A1F37] border-[#C75D74]/60 text-white shadow-lg shadow-[#8A1F37]/30 hover:bg-[#A82B48]"
            >
              <Send className="w-4 h-4 text-[#FAF6F2] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              <span>Send me a message</span>
            </a>

            <button
              onClick={handleCopyEmail}
              data-cursor="Copy"
              className="inline-flex items-center gap-2 py-3 px-5 rounded-full border border-[#D8B9A3]/20 hover:border-[#D8B9A3]/50 text-xs tracking-extra-wide uppercase text-[#D8B9A3] hover:text-[#FAF6F2] transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Email Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#C75D74]" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>

          {/* Contact Details Rows */}
          <div className="contact-reveal pt-8 border-t border-[#D8B9A3]/15 space-y-4 max-w-lg">
            {/* Email */}
            <a
              href={`mailto:${portfolioData.profile.email}`}
              className="flex items-center justify-between p-3.5 rounded-xl hover:bg-[#1A0C13] border border-transparent hover:border-[#D8B9A3]/10 transition-all group"
            >
              <div className="flex items-center gap-3.5 text-sm text-[#FAF6F2]">
                <div className="w-9 h-9 rounded-lg bg-[#1E0B13] border border-[#D8B9A3]/15 flex items-center justify-center text-[#C75D74] group-hover:bg-[#8A1F37] group-hover:text-white transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <span className="break-all sm:break-normal">{portfolioData.profile.email}</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#D8B9A3]/40 group-hover:text-[#FAF6F2] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </a>

            {/* Instagram */}
            <a
              href={portfolioData.profile.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3.5 rounded-xl hover:bg-[#1A0C13] border border-transparent hover:border-[#D8B9A3]/10 transition-all group"
            >
              <div className="flex items-center gap-3.5 text-sm text-[#FAF6F2]">
                <div className="w-9 h-9 rounded-lg bg-[#1E0B13] border border-[#D8B9A3]/15 flex items-center justify-center text-[#C75D74] group-hover:bg-[#8A1F37] group-hover:text-white transition-colors">
                  <Instagram className="w-4 h-4" />
                </div>
                <span>{portfolioData.profile.instagramHandle}</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#D8B9A3]/40 group-hover:text-[#FAF6F2] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </a>

            {/* GitHub */}
            <a
              href={portfolioData.profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3.5 rounded-xl hover:bg-[#1A0C13] border border-transparent hover:border-[#D8B9A3]/10 transition-all group"
            >
              <div className="flex items-center gap-3.5 text-sm text-[#FAF6F2]">
                <div className="w-9 h-9 rounded-lg bg-[#1E0B13] border border-[#D8B9A3]/15 flex items-center justify-center text-[#C75D74] group-hover:bg-[#8A1F37] group-hover:text-white transition-colors">
                  <Github className="w-4 h-4" />
                </div>
                <span>{portfolioData.profile.githubUsername}</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#D8B9A3]/40 group-hover:text-[#FAF6F2] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </a>

            {/* LinkedIn */}
            <a
              href={portfolioData.profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3.5 rounded-xl hover:bg-[#1A0C13] border border-transparent hover:border-[#D8B9A3]/10 transition-all group"
            >
              <div className="flex items-center gap-3.5 text-sm text-[#FAF6F2]">
                <div className="w-9 h-9 rounded-lg bg-[#1E0B13] border border-[#D8B9A3]/15 flex items-center justify-center text-[#C75D74] group-hover:bg-[#8A1F37] group-hover:text-white transition-colors">
                  <Linkedin className="w-4 h-4" />
                </div>
                <span>{portfolioData.profile.linkedinName}</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#D8B9A3]/40 group-hover:text-[#FAF6F2] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </a>

            {/* Location */}
            <div className="flex items-center gap-3.5 p-3.5 text-sm text-[#D8B9A3]/80">
              <div className="w-9 h-9 rounded-lg bg-[#1E0B13] border border-[#D8B9A3]/15 flex items-center justify-center text-[#C75D74]">
                <MapPin className="w-4 h-4" />
              </div>
              <span>{portfolioData.profile.city}</span>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Black-and-White Portrait reusing frame_0001.jpg with overlapping flower */}
        <div className="lg:col-span-5 flex justify-center items-center relative">
          <div className="relative w-full max-w-sm sm:max-w-md aspect-[9/14] rounded-3xl overflow-visible group">
            {/* Dark editorial panel frame */}
            <div className="w-full h-full rounded-3xl overflow-hidden border border-[#D8B9A3]/20 shadow-2xl relative bg-[#140A0E]">
              <img
                src="/frames/mobile/frame_0001.jpg"
                alt="Anoop Shukla"
                loading="lazy"
                className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
                style={{
                  filter: 'grayscale(100%) contrast(1.22) brightness(0.9)',
                }}
              />

              {/* Atmospheric vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0709] via-transparent to-transparent opacity-60" />

              {/* Subtle signature watermark */}
              <div className="absolute bottom-6 left-6 z-10">
                <span className="font-script-luxury text-3xl text-[#FAF6F2]/80">
                  Anoop Shukla
                </span>
                <span className="block text-[10px] tracking-super-wide uppercase text-[#D8B9A3]/50">
                  Lucknow • 2026
                </span>
              </div>
            </div>

            {/* Overlapping Flower Decor on Corner */}
            <div className="absolute -bottom-6 -right-4 sm:-bottom-10 sm:-right-10 w-32 h-32 sm:w-56 sm:h-56 pointer-events-none z-20 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-105">
              <LuxuryFlowerSVG className="w-full h-full" rotation={45} opacity={0.95} />
            </div>

            {/* Small Floating Petal on Top-Left */}
            <div className="absolute -top-4 -left-3 sm:-top-6 sm:-left-6 pointer-events-none z-20">
              <PetalDrop className="w-10 h-10 sm:w-14 sm:h-14 opacity-75 animate-float-slow" rotation={-20} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { X, Github, ExternalLink, Sparkles, CheckCircle2, ArrowLeft } from 'lucide-react';
import { LuxuryFlowerSVG } from './FlowerDecor';

export const ProjectDetailModal = ({ project, onClose }) => {
  const modalRef = useRef(null);
  const curtainRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    if (!project) return;

    // Lock body scroll while modal is open
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Esc key listener
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    // Maroon Curtain Wipe Entrance Animation
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // 1. Curtain wipes from bottom to top
      tl.set(curtainRef.current, { yPercent: 100 });
      tl.set(contentRef.current, { opacity: 0, y: 30 });

      tl.to(curtainRef.current, {
        yPercent: 0,
        duration: 0.55,
        ease: 'power3.inOut',
      });

      // 2. Content reveals smoothly
      tl.to(
        contentRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: 'power2.out',
        },
        '-=0.1'
      );
    }, modalRef);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      ctx.revert();
    };
  }, [project]);

  const handleClose = () => {
    // Maroon Curtain Wipe Exit Animation
    const tl = gsap.timeline({
      onComplete: onClose,
    });

    tl.to(contentRef.current, {
      opacity: 0,
      y: 20,
      duration: 0.3,
      ease: 'power2.in',
    });

    tl.to(curtainRef.current, {
      yPercent: 100,
      duration: 0.45,
      ease: 'power3.inOut',
    });
  };

  if (!project) return null;

  return (
    <div
      ref={modalRef}
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain flex flex-col justify-start"
    >
      {/* Maroon Wipe Curtain */}
      <div
        ref={curtainRef}
        className="fixed inset-0 bg-gradient-to-b from-[#2B0810] via-[#1A070D] to-[#0B0709] z-10"
      >
        {/* Subtle decorative flower in background */}
        <div className="absolute -top-20 -right-20 w-[450px] h-[450px] opacity-25 pointer-events-none">
          <LuxuryFlowerSVG className="w-full h-full" rotation={45} />
        </div>
      </div>

      {/* Content Sheet */}
      <div
        ref={contentRef}
        className="relative z-20 w-full min-h-screen max-w-5xl mx-auto px-4 sm:px-6 md:px-12 py-6 sm:py-10 md:py-12 flex flex-col justify-between"
      >
        {/* Top Bar: Back Button & Close */}
        <div className="flex items-center justify-between pb-8 border-b border-[#D8B9A3]/15">
          <button
            onClick={handleClose}
            data-cursor="Back"
            className="flex items-center gap-2 text-xs md:text-sm uppercase tracking-super-wide text-[#D8B9A3]/80 hover:text-[#FAF6F2] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#C75D74]" />
            <span>Back to Portfolio</span>
          </button>

          <button
            onClick={handleClose}
            data-cursor="Close"
            className="p-2.5 rounded-full border border-[#D8B9A3]/20 hover:border-[#C75D74] hover:bg-[#8A1F37]/30 text-[#D8B9A3] hover:text-white transition-all"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Project Header Info */}
        <div className="py-10 space-y-6">
          <div className="flex items-center gap-4">
            <span className="font-mono text-lg text-[#C75D74] font-semibold">
              {project.number}
            </span>
            <span className="text-xs uppercase tracking-super-wide text-[#D8B9A3]/70">
              {project.category}
            </span>
          </div>

          <h2 className="font-display-hero text-4xl sm:text-6xl md:text-7xl text-[#FAF6F2] leading-none">
            {project.title}
          </h2>

          <p className="text-lg md:text-xl font-light text-[#D8B9A3]/90 max-w-3xl leading-relaxed">
            {project.description}
          </p>

          {/* Metric highlight chip */}
          {project.metrics && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#8A1F37]/25 border border-[#C75D74]/40 text-xs sm:text-sm text-[#E2C9B6]">
              <Sparkles className="w-4 h-4 text-[#C75D74]" />
              <span>{project.metrics}</span>
            </div>
          )}
        </div>

        {/* Large Screenshot Showcase */}
        <div className="relative rounded-2xl overflow-hidden border border-[#D8B9A3]/20 shadow-2xl my-4 sm:my-6 bg-[#160A0F]">
          <img
            src={project.imageMockup}
            alt={project.title}
            className="w-full max-h-[300px] sm:max-h-[460px] md:max-h-[580px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0709] via-transparent to-transparent opacity-40 pointer-events-none" />
        </div>

        {/* Deep Dive & Stack Details */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 py-10 border-t border-[#D8B9A3]/15">
          <div className="md:col-span-2 space-y-4">
            <h3 className="text-xs uppercase tracking-super-wide text-[#C75D74] font-semibold">
              Architecture &amp; Execution
            </h3>
            <p className="text-sm md:text-base font-light text-[#D8B9A3]/80 leading-relaxed">
              {project.longDescription}
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-xs uppercase tracking-super-wide text-[#C75D74] font-semibold mb-3">
                Technologies
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full text-xs uppercase tracking-wide bg-[#1E0B13] border border-[#D8B9A3]/20 text-[#D8B9A3]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-super-wide text-[#C75D74] font-semibold mb-3">
                Repository
              </h3>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="GitHub"
                className="pill-button w-full justify-center group"
              >
                <Github className="w-4 h-4 text-[#C75D74]" />
                <span>View on GitHub</span>
                <ExternalLink className="w-3.5 h-3.5 ml-1 opacity-70 group-hover:opacity-100" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="pt-8 border-t border-[#D8B9A3]/15 flex items-center justify-between text-xs uppercase tracking-widest text-[#D8B9A3]/50">
          <span>Anoop Shukla • Creative Portfolio</span>
          <button
            onClick={handleClose}
            className="hover:text-[#FAF6F2] transition-colors underline underline-offset-4"
          >
            Close Project
          </button>
        </div>
      </div>
    </div>
  );
};

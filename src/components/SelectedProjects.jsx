import React, { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Github, ExternalLink, Sparkles } from 'lucide-react';
import { portfolioData } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

export const SelectedProjects = ({ onOpenProject }) => {
  const sectionRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Header reveal
      gsap.fromTo(
        '.projects-header',
        { y: 40, opacity: 0 },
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

      // Staggered rise of project cards with image scale down from slight zoom
      cardsRef.current.forEach((card, index) => {
        if (!card) return;
        const img = card.querySelector('.project-img');

        gsap.fromTo(
          card,
          { y: 80, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.1,
            delay: index * 0.18,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
            },
          }
        );

        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.15 },
            {
              scale: 1,
              duration: 1.4,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 85%',
              },
            }
          );
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // 3D card tilt & spotlight effect on mouse move (desktop pointer only)
  const handleMouseMove = (e, index) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const card = cardsRef.current[index];
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -6; // max 6deg
    const rotateY = ((x - centerX) / centerX) * 6; // max 6deg

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  };

  const handleMouseLeave = (index) => {
    const card = cardsRef.current[index];
    if (!card) return;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative w-full py-16 sm:py-24 md:py-28 px-4 sm:px-6 md:px-14 lg:px-20 max-w-[1720px] mx-auto z-20"
    >
      {/* Background Soft Glow */}
      <div className="absolute top-1/2 left-1/3 -translate-y-1/2 w-[300px] h-[300px] md:w-[600px] md:h-[600px] bg-radial from-[#6B1428]/15 via-transparent to-transparent blur-3xl pointer-events-none" />

      {/* Section Header */}
      <div className="projects-header flex flex-col md:flex-row md:items-end justify-between border-b border-[#D8B9A3]/15 pb-6 sm:pb-8 mb-10 sm:mb-14 md:mb-16 gap-4 sm:gap-6">
        <div>
          <span className="text-xs uppercase tracking-super-wide text-[#C75D74] font-medium block mb-2">
            Selected Works (01 — 03)
          </span>
          <h2 className="font-display-hero text-4xl sm:text-5xl md:text-6xl text-[#FAF6F2]">
            FEATURED PROJECTS
          </h2>
        </div>

        <a
          href={portfolioData.profile.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="GitHub"
          className="group inline-flex items-center gap-2 text-sm uppercase tracking-extra-wide text-[#D8B9A3] hover:text-[#FAF6F2] transition-colors border-b border-[#C75D74]/40 hover:border-[#FAF6F2] pb-1"
        >
          <span>View all projects</span>
          <ArrowUpRight className="w-4 h-4 text-[#C75D74] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </a>
      </div>

      {/* Three Numbered Cards: 01 / 02 / 03 (Side-by-side on desktop, stacked on mobile) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
        {portfolioData.projects.map((project, index) => (
          <div
            key={project.id}
            ref={(el) => (cardsRef.current[index] = el)}
            onMouseMove={(e) => handleMouseMove(e, index)}
            onMouseLeave={() => handleMouseLeave(index)}
            onClick={() => onOpenProject(project)}
            data-cursor="View"
            className="editorial-panel rounded-2xl p-6 sm:p-7 flex flex-col justify-between group cursor-pointer relative overflow-hidden transition-all duration-300 will-change-transform"
            style={{
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Cursor spotlight layer */}
            <div
              className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"
              style={{
                background:
                  'radial-gradient(circle 280px at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(199, 93, 116, 0.18), transparent 75%)',
              }}
            />

            {/* Top Row: Number & Category */}
            <div className="flex items-center justify-between text-xs tracking-super-wide uppercase text-[#D8B9A3]/70 mb-5 pb-3 border-b border-[#D8B9A3]/10">
              <span className="font-mono text-base text-[#C75D74] font-semibold">
                {project.number}
              </span>
              <span className="text-right">{project.category}</span>
            </div>

            {/* Project Screenshot / Visual Mockup */}
            <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden mb-6 bg-gradient-to-br from-[#24080E] to-[#12070A] border border-[#D8B9A3]/10">
              <img
                src={project.imageMockup}
                alt={project.title}
                loading="lazy"
                className="project-img w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                style={{
                  filter: 'contrast(1.08) brightness(0.92)',
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E0608] via-transparent to-transparent opacity-60" />

              {/* Hover / Mobile Tap Badge */}
              <div className="absolute bottom-3 right-3 opacity-90 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300 md:transform md:translate-y-2 md:group-hover:translate-y-0">
                <span className="px-3 py-1 rounded-full bg-[#8A1F37] text-white text-[11px] uppercase tracking-wider font-medium flex items-center gap-1 shadow-lg">
                  <span>Explore Case</span>
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Project Title & Short Description */}
            <div className="flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-2xl font-serif text-[#FAF6F2] group-hover:text-[#E8D0C0] transition-colors flex items-center justify-between">
                  <span>{project.title}</span>
                  <ArrowUpRight className="w-5 h-5 text-[#8A1F37] group-hover:text-[#C75D74] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                </h3>
                <p className="text-xs sm:text-sm text-[#D8B9A3]/75 font-light leading-relaxed mt-2.5 line-clamp-3">
                  {project.description}
                </p>
              </div>

              {/* Three Tag Chips */}
              <div className="pt-2">
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tags.map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-2.5 py-1 rounded-full text-[11px] tracking-wide uppercase bg-[#1F0C13] border border-[#D8B9A3]/15 text-[#D8B9A3]/80 group-hover:border-[#C75D74]/40 transition-colors"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Direct GitHub Link */}
                <div className="flex items-center justify-between text-xs tracking-wider uppercase pt-3 border-t border-[#D8B9A3]/10">
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    data-cursor="Code"
                    className="inline-flex items-center gap-1.5 text-[#C75D74] hover:text-[#FAF6F2] transition-colors"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub Repo</span>
                  </a>
                  <span className="text-[11px] text-[#D8B9A3]/45 tracking-widest">
                    [PROJ {project.number}]
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

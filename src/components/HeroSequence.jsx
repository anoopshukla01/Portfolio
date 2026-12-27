import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles, Globe, ArrowDown } from 'lucide-react';
import { LuxuryFlowerSVG, PetalDrop } from './FlowerDecor';
import { portfolioData } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 239;

export const HeroSequence = () => {
  const containerRef = useRef(null);
  const heroContentRef = useRef(null);
  const canvasRef = useRef(null);
  const progressBarRef = useRef(null);
  
  // Parallax elements
  const titleRef = useRef(null);
  const canvasWrapperRef = useRef(null);
  const flowerLeftRef = useRef(null);
  const flowerRightRef = useRef(null);

  const [isMobile, setIsMobile] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  // Cached frame images / ImageBitmaps
  const framesCache = useRef(new Map());
  const activeSetRef = useRef('desktop');
  const currentFrameIndex = useRef(0);
  const targetFrameIndex = useRef(0);
  const lastDrawnIndex = useRef(-1);
  const isPlayingIntro = useRef(true);

  // Detect Mobile / Portrait mode
  const checkMode = useCallback(() => {
    const isPortraitOrNarrow = window.matchMedia('(max-width: 768px), (orientation: portrait) and (max-width: 1024px)').matches;
    return isPortraitOrNarrow ? 'mobile' : 'desktop';
  }, []);

  // Frame URL builder
  const getFrameUrl = (set, index) => {
    const frameNum = String(index + 1).padStart(4, '0');
    // Prefer WebP, fall back to JPG if browser doesn't support
    return `/frames/${set}/frame_${frameNum}.webp`;
  };

  // Canvas drawing with aspect-ratio cover logic
  const drawFrame = useCallback((frameObj) => {
    const canvas = canvasRef.current;
    if (!canvas || !frameObj) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const imgWidth = frameObj.width;
    const imgHeight = frameObj.height;
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    // Cover math: preserve aspect ratio, fill canvas, center crop
    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let renderWidth, renderHeight, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
      renderWidth = canvasWidth;
      renderHeight = canvasWidth / imgRatio;
      offsetX = 0;
      offsetY = (canvasHeight - renderHeight) / 2;
    } else {
      renderWidth = canvasHeight * imgRatio;
      renderHeight = canvasHeight;
      offsetX = (canvasWidth - renderWidth) / 2;
      offsetY = 0;
    }

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(frameObj, offsetX, offsetY, renderWidth, renderHeight);
  }, []);

  // Load a single frame with createImageBitmap for performance
  const loadSingleFrame = useCallback(async (set, index) => {
    const cacheKey = `${set}_${index}`;
    if (framesCache.current.has(cacheKey)) {
      return framesCache.current.get(cacheKey);
    }

    const url = getFrameUrl(set, index);

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      
      let imageSource;
      if ('createImageBitmap' in window) {
        imageSource = await createImageBitmap(blob);
      } else {
        imageSource = await new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = URL.createObjectURL(blob);
        });
      }

      framesCache.current.set(cacheKey, imageSource);
      return imageSource;
    } catch (err) {
      // Fallback to JPG if webp failed
      try {
        const frameNum = String(index + 1).padStart(4, '0');
        const fallbackUrl = `/frames/${set}/frame_${frameNum}.jpg`;
        const response = await fetch(fallbackUrl);
        const blob = await response.blob();
        const imageSource = 'createImageBitmap' in window
          ? await createImageBitmap(blob)
          : await new Promise((res, rej) => {
              const img = new Image();
              img.onload = () => res(img);
              img.onerror = rej;
              img.src = URL.createObjectURL(blob);
            });
        framesCache.current.set(cacheKey, imageSource);
        return imageSource;
      } catch (e) {
        return null;
      }
    }
  }, []);

  // Resize canvas according to device pixel ratio
  const handleResizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();

    if (rect.width > 0 && rect.height > 0) {
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      // Redraw current frame immediately
      const set = activeSetRef.current;
      const key = `${set}_${currentFrameIndex.current}`;
      if (framesCache.current.has(key)) {
        drawFrame(framesCache.current.get(key));
      }
    }
  }, [drawFrame]);

  // Main preload logic with priority queue: First 20 frames, then remaining
  useEffect(() => {
    let isCancelled = false;
    const mode = checkMode();
    setIsMobile(mode === 'mobile');
    activeSetRef.current = mode;

    const loadSequence = async () => {
      // 1. Immediately load frame 0
      const firstFrame = await loadSingleFrame(mode, 0);
      if (isCancelled) return;

      if (firstFrame) {
        drawFrame(firstFrame);
        lastDrawnIndex.current = 0;
      }

      // 2. High priority: First 20 frames
      const PRIORITY_COUNT = 20;
      let loadedCount = 1;

      const priorityPromises = [];
      for (let i = 1; i < PRIORITY_COUNT; i++) {
        // On mobile, step by 2 to save bandwidth
        if (mode === 'mobile' && i % 2 !== 0) continue;
        priorityPromises.push(
          loadSingleFrame(mode, i).then(() => {
            if (!isCancelled) {
              loadedCount++;
              setLoadProgress(Math.round((loadedCount / TOTAL_FRAMES) * 100));
            }
          })
        );
      }
      await Promise.all(priorityPromises);
      if (isCancelled) return;

      setIsLoaded(true);

      // 3. Play Intro Animation: forward once over ~2s
      if (isPlayingIntro.current) {
        const introTimeline = { progress: 0 };
        gsap.to(introTimeline, {
          progress: 1,
          duration: 2.2,
          ease: 'power2.out',
          onUpdate: () => {
            const frame = Math.floor(introTimeline.progress * (PRIORITY_COUNT - 1));
            targetFrameIndex.current = frame;
          },
          onComplete: () => {
            isPlayingIntro.current = false;
            setIntroDone(true);
          }
        });
      }

      // 4. Background queue: Remaining frames (chunks of 15)
      const remainingIndices = [];
      for (let i = PRIORITY_COUNT; i < TOTAL_FRAMES; i++) {
        if (mode === 'mobile' && i % 2 !== 0) continue;
        remainingIndices.push(i);
      }

      const CHUNK_SIZE = 12;
      for (let i = 0; i < remainingIndices.length; i += CHUNK_SIZE) {
        if (isCancelled) break;
        const chunk = remainingIndices.slice(i, i + CHUNK_SIZE);
        await Promise.all(chunk.map((idx) => loadSingleFrame(mode, idx)));
        loadedCount += chunk.length;
        setLoadProgress(Math.min(100, Math.round((loadedCount / (mode === 'mobile' ? 120 : TOTAL_FRAMES)) * 100)));
      }
    };

    loadSequence();

    return () => {
      isCancelled = true;
    };
  }, [checkMode, loadSingleFrame, drawFrame]);

  // Handle Resize and Orientation Change to swap sets seamlessly
  useEffect(() => {
    let resizeTimer;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const newMode = checkMode();
        if (newMode !== activeSetRef.current) {
          activeSetRef.current = newMode;
          setIsMobile(newMode === 'mobile');
          // Preload current frame in new set immediately
          loadSingleFrame(newMode, currentFrameIndex.current).then((frame) => {
            if (frame) drawFrame(frame);
          });
        }
        handleResizeCanvas();
        ScrollTrigger.refresh();
      }, 150);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [checkMode, handleResizeCanvas, loadSingleFrame, drawFrame]);

  // Initial canvas sizing
  useEffect(() => {
    handleResizeCanvas();
    const t = setTimeout(handleResizeCanvas, 300);
    return () => clearTimeout(t);
  }, [handleResizeCanvas]);

  // Smooth Render Loop (Lerp between target and current frame index)
  useEffect(() => {
    let rafId;

    const renderLoop = () => {
      // Smooth lerp easing towards target frame
      const diff = targetFrameIndex.current - currentFrameIndex.current;
      if (Math.abs(diff) > 0.05) {
        currentFrameIndex.current += diff * 0.18;
      } else {
        currentFrameIndex.current = targetFrameIndex.current;
      }

      const activeIndex = Math.round(currentFrameIndex.current);
      const clampedIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, activeIndex));

      // Check if we need to draw
      if (clampedIndex !== lastDrawnIndex.current) {
        const set = activeSetRef.current;
        let frameObj = framesCache.current.get(`${set}_${clampedIndex}`);
        
        // On mobile, if odd frame wasn't loaded, fallback to nearest even frame
        if (!frameObj && set === 'mobile') {
          const nearestEven = clampedIndex % 2 === 0 ? clampedIndex : clampedIndex - 1;
          frameObj = framesCache.current.get(`${set}_${nearestEven}`);
        }

        if (frameObj) {
          drawFrame(frameObj);
          lastDrawnIndex.current = clampedIndex;
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [drawFrame]);

  // GSAP ScrollTrigger: Pin Hero for ~250vh & Scrub Frame Index
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: '+=250%',
        pin: true,
        pinSpacing: true,
        scrub: 0.6,
        onUpdate: (self) => {
          if (!isPlayingIntro.current) {
            const frame = Math.floor(self.progress * (TOTAL_FRAMES - 1));
            targetFrameIndex.current = frame;
          }
        },
      });

      // Intro title and labels reveal animation
      gsap.fromTo(
        '.hero-reveal',
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, stagger: 0.15, ease: 'power3.out', delay: 0.2 }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Desktop Mouse Parallax (shifts canvas, title, and flowers at different depths)
  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let animId;

    const onMouseMove = (e) => {
      const halfW = window.innerWidth / 2;
      const halfH = window.innerHeight / 2;
      targetX = (e.clientX - halfW) / halfW; // -1 to 1
      targetY = (e.clientY - halfH) / halfH; // -1 to 1
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const tick = () => {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;

      if (titleRef.current) {
        titleRef.current.style.transform = `translate3d(${curX * -18}px, ${curY * -12}px, 0)`;
      }
      if (canvasWrapperRef.current) {
        canvasWrapperRef.current.style.transform = `translate3d(${curX * 12}px, ${curY * 10}px, 0)`;
      }
      if (flowerLeftRef.current) {
        flowerLeftRef.current.style.transform = `translate3d(${curX * -25}px, ${curY * -20}px, 0) rotate(${curX * 6}deg)`;
      }
      if (flowerRightRef.current) {
        flowerRightRef.current.style.transform = `translate3d(${curX * 28}px, ${curY * 22}px, 0) rotate(${curX * -8}deg)`;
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
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden bg-[#0B0709] select-none"
    >
      {/* Top Preload Progress Line */}
      {loadProgress < 100 && (
        <div className="absolute top-0 left-0 w-full h-[2px] bg-[#1F080E] z-50">
          <div
            ref={progressBarRef}
            className="h-full bg-gradient-to-r from-[#8A1F37] via-[#C75D74] to-[#D8B9A3] transition-all duration-200"
            style={{ width: `${loadProgress}%` }}
          />
        </div>
      )}

      {/* Layer 1: Background Atmospheric Burgundy Glows */}
      <div className="absolute inset-0 pointer-events-none burgundy-glow-hero z-0" />
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-radial from-[#6B1428]/35 via-[#3B0814]/15 to-transparent blur-3xl pointer-events-none z-0" />

      {/* Large Floral Petals Bleeding off page edges */}
      <div
        ref={flowerLeftRef}
        className="absolute -top-16 -left-28 w-80 h-80 md:w-[480px] md:h-[480px] pointer-events-none z-20 opacity-80 transition-transform will-change-transform"
      >
        <LuxuryFlowerSVG className="w-full h-full" rotation={-25} opacity={0.9} />
      </div>

      <div
        ref={flowerRightRef}
        className="absolute -bottom-24 -right-28 w-72 h-72 md:w-[460px] md:h-[460px] pointer-events-none z-20 opacity-75 transition-transform will-change-transform"
      >
        <LuxuryFlowerSVG className="w-full h-full" rotation={135} opacity={0.85} />
      </div>

      <div className="absolute top-1/4 right-8 pointer-events-none z-20 hidden md:block">
        <PetalDrop className="w-16 h-16 opacity-60 animate-float-slow" rotation={40} />
      </div>

      {/* Hero Content Container */}
      <div
        ref={heroContentRef}
        className="relative z-10 w-full h-full flex flex-col justify-between px-6 md:px-14 lg:px-20 py-8 md:py-10 max-w-[1720px] mx-auto"
      >
        {/* Top-Bar Labels */}
        <header className="hero-reveal w-full flex items-center justify-between text-xs md:text-sm uppercase tracking-super-wide text-[#D8B9A3]/75 font-medium border-b border-[#D8B9A3]/10 pb-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#8A1F37] animate-pulse" />
            <span>Developer &amp; Designer</span>
          </div>
          <div className="hidden sm:block text-[#D8B9A3]/50">
            anoopshukla.design
          </div>
          <div className="tracking-super-wide text-right">
            Creative Portfolio
          </div>
        </header>

        {/* Desktop Layout: Giant "PORTFOLIO" Title behind / layered with canvas */}
        {!isMobile ? (
          <div className="relative flex-1 flex flex-col justify-center my-auto w-full">
            {/* Giant Title Spanning Full Width */}
            <div
              ref={titleRef}
              className="hero-reveal absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none z-10 will-change-transform"
            >
              <h1 className="font-display-hero text-[18vw] font-black tracking-[-0.04em] text-transparent bg-clip-text bg-gradient-to-b from-[#E8D0C0] via-[#D8B9A3]/85 to-[#8A1F37]/30 select-none text-center leading-[0.78]">
                PORTFOLIO
              </h1>
            </div>

            {/* Central Canvas Stage: 16:9 Cinema with edge fade mask */}
            <div
              ref={canvasWrapperRef}
              className="relative z-20 w-full h-[58vh] md:h-[68vh] max-h-[720px] mx-auto flex items-center justify-center pointer-events-none will-change-transform"
            >
              <canvas
                ref={canvasRef}
                className="w-full h-full object-cover canvas-mask-desktop"
                style={{
                  filter: 'contrast(1.05) saturate(1.08)',
                }}
              />
            </div>

            {/* Content Overlay Grid: Left and Right Columns */}
            <div className="absolute inset-0 pointer-events-none z-30 flex items-end justify-between pb-6">
              {/* Left Column: Headline, Pill Button, Script Signature */}
              <div className="hero-reveal max-w-md pointer-events-auto space-y-6">
                <div className="space-y-3">
                  <p className="text-xs uppercase tracking-super-wide text-[#C75D74] font-semibold">
                    Vision &amp; Craft
                  </p>
                  <h2 className="text-xl md:text-2xl lg:text-3xl font-light text-[#FAF6F2] leading-snug tracking-wide">
                    I BUILD &amp; DESIGN DIGITAL EXPERIENCES THAT INSPIRE &amp; CONNECT
                  </h2>
                </div>

                <div className="flex items-center gap-5 pt-2">
                  <a
                    href="#contact"
                    data-cursor="Connect"
                    className="pill-button group"
                  >
                    <Sparkles className="w-4 h-4 text-[#C75D74] group-hover:rotate-45 transition-transform duration-300" />
                    <span>Available for projects</span>
                  </a>

                  {/* Elegant Signature */}
                  <span className="font-script-luxury text-3xl md:text-4xl text-[#C75D74]/90 tracking-normal select-none pr-2">
                    Anoop Shukla
                  </span>
                </div>
              </div>

              {/* Right Column: Bio Paragraph & Location */}
              <div className="hero-reveal max-w-sm pointer-events-auto text-right space-y-5">
                <p className="text-sm md:text-base font-light text-[#D8B9A3]/80 leading-relaxed">
                  I&apos;m Anoop, a web and app developer, UI/UX and graphic designer, and the founder of <span className="text-[#FAF6F2] font-normal underline decoration-[#8A1F37] underline-offset-4">Campus Connect</span> and <span className="text-[#FAF6F2] font-normal underline decoration-[#8A1F37] underline-offset-4">Tecto Mark</span>, crafting elegant, functional and user-centered digital products.
                </p>

                <div className="flex items-center justify-end gap-2 text-xs md:text-sm text-[#D8B9A3]/65 uppercase tracking-widest">
                  <Globe className="w-4 h-4 text-[#8A1F37]" />
                  <span>Based in Lucknow, India / Working worldwide</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Mobile Layout: Stacked Portrait Layout matching template */
          <div className="relative flex-1 flex flex-col justify-between py-4 w-full">
            {/* Title */}
            <div className="hero-reveal text-center pt-2">
              <h1 className="font-display-hero text-[22vw] font-black text-transparent bg-clip-text bg-gradient-to-b from-[#E8D0C0] via-[#D8B9A3] to-[#8A1F37]/40 leading-none">
                PORTFOLIO
              </h1>
            </div>

            {/* Centered 9:16 Canvas */}
            <div className="relative z-10 w-full h-[46vh] flex items-center justify-center my-auto">
              <canvas
                ref={canvasRef}
                className="w-full h-full max-w-[340px] object-contain canvas-mask-mobile"
              />
            </div>

            {/* Mobile Stacked Info */}
            <div className="hero-reveal space-y-4 pt-2">
              <h2 className="text-base sm:text-lg font-light text-[#FAF6F2] leading-snug">
                I BUILD &amp; DESIGN DIGITAL EXPERIENCES THAT INSPIRE &amp; CONNECT
              </h2>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#contact"
                  className="pill-button text-xs py-2 px-4"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#C75D74]" />
                  <span>Available for projects</span>
                </a>
                <span className="font-script-luxury text-2xl text-[#C75D74]">
                  Anoop Shukla
                </span>
              </div>

              <p className="text-xs text-[#D8B9A3]/80 leading-relaxed">
                I&apos;m Anoop, a web and app developer, UI/UX and graphic designer, and founder of Campus Connect and Tecto Mark.
              </p>

              <div className="flex items-center gap-2 text-[11px] text-[#D8B9A3]/60 tracking-wider uppercase">
                <Globe className="w-3.5 h-3.5 text-[#8A1F37]" />
                <span>Lucknow, India / Working worldwide</span>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Scroll Cue */}
        <footer className="hero-reveal w-full flex items-center justify-between text-[11px] uppercase tracking-super-wide text-[#D8B9A3]/40 pt-4 border-t border-[#D8B9A3]/10">
          <div>Scroll to scrub visual sequence</div>
          <div className="flex items-center gap-1 text-[#C75D74] animate-bounce">
            <span>Scroll</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </div>
        </footer>
      </div>
    </div>
  );
};

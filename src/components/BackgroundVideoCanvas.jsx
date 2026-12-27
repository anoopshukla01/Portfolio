import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { frameStore } from '../utils/frameStore';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 239;

export const BackgroundVideoCanvas = () => {
  const canvasRef = useRef(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Cached frame images / ImageBitmaps
  const framesCache = useRef(new Map());
  const activeSetRef = useRef('desktop');
  const currentFrameIndex = useRef(0);
  const targetFrameIndex = useRef(0);
  const lastDrawnIndex = useRef(-1);

  // Detect Mobile / Portrait mode
  const checkMode = useCallback(() => {
    const isPortraitOrNarrow = window.matchMedia(
      '(max-width: 768px), (orientation: portrait) and (max-width: 1024px)'
    ).matches;
    return isPortraitOrNarrow ? 'mobile' : 'desktop';
  }, []);

  const getFrameUrl = (set, index) => {
    const frameNum = String(index + 1).padStart(4, '0');
    return `/frames/${set}/frame_${frameNum}.webp`;
  };

  // Canvas drawing with aspect-ratio cover logic
  const drawFrame = useCallback((frameObj) => {
    const canvas = canvasRef.current;
    if (!canvas || !frameObj) return;

    const ctx = canvas.getContext('2d', { alpha: false });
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

    ctx.drawImage(frameObj, offsetX, offsetY, renderWidth, renderHeight);
  }, []);

  // Load a single frame with createImageBitmap for 60fps performance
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
      // Fallback to JPG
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

  // Resize canvas strictly to viewport pixel dimensions
  const handleResizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;

    canvas.width = w * dpr;
    canvas.height = h * dpr;

    const set = activeSetRef.current;
    const key = `${set}_${currentFrameIndex.current}`;
    if (framesCache.current.has(key)) {
      const f = framesCache.current.get(key);
      drawFrame(f);
      frameStore.setFrame(f, currentFrameIndex.current, set);
    }
  }, [drawFrame]);

  // Main preload logic
  useEffect(() => {
    let isCancelled = false;
    const mode = checkMode();
    activeSetRef.current = mode;

    const loadSequence = async () => {
      // 1. Immediately load frame 0
      const firstFrame = await loadSingleFrame(mode, 0);
      if (isCancelled) return;

      if (firstFrame) {
        drawFrame(firstFrame);
        lastDrawnIndex.current = 0;
        frameStore.setFrame(firstFrame, 0, mode);
      }

      // 2. High priority: First 25 frames
      const PRIORITY_COUNT = 25;
      let loadedCount = 1;

      const priorityPromises = [];
      for (let i = 1; i < PRIORITY_COUNT; i++) {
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

      // 3. Background queue: Remaining frames in chunks of 15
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
        setLoadProgress(
          Math.min(100, Math.round((loadedCount / (mode === 'mobile' ? 120 : TOTAL_FRAMES)) * 100))
        );
      }
    };

    loadSequence();

    return () => {
      isCancelled = true;
    };
  }, [checkMode, loadSingleFrame, drawFrame]);

  // Handle Resize and Orientation Change
  useEffect(() => {
    let resizeTimer;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const newMode = checkMode();
        if (newMode !== activeSetRef.current) {
          activeSetRef.current = newMode;
          loadSingleFrame(newMode, currentFrameIndex.current).then((frame) => {
            if (frame) {
              drawFrame(frame);
              frameStore.setFrame(frame, currentFrameIndex.current, newMode);
            }
          });
        }
        handleResizeCanvas();
        ScrollTrigger.refresh();
      }, 100);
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
    const t = setTimeout(handleResizeCanvas, 150);
    return () => clearTimeout(t);
  }, [handleResizeCanvas]);

  // Smooth Render Loop (Lerp between target and current frame index)
  useEffect(() => {
    let rafId;

    const renderLoop = () => {
      const diff = targetFrameIndex.current - currentFrameIndex.current;
      if (Math.abs(diff) > 0.05) {
        // Fast, stable lerp response
        currentFrameIndex.current += diff * 0.24;
      } else {
        currentFrameIndex.current = targetFrameIndex.current;
      }

      const activeIndex = Math.round(currentFrameIndex.current);
      const clampedIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, activeIndex));

      if (clampedIndex !== lastDrawnIndex.current) {
        const set = activeSetRef.current;
        let frameObj = framesCache.current.get(`${set}_${clampedIndex}`);

        if (!frameObj && set === 'mobile') {
          const nearestEven = clampedIndex % 2 === 0 ? clampedIndex : clampedIndex - 1;
          frameObj = framesCache.current.get(`${set}_${nearestEven}`);
        }

        if (frameObj) {
          drawFrame(frameObj);
          lastDrawnIndex.current = clampedIndex;
          frameStore.setFrame(frameObj, clampedIndex, set);
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [drawFrame]);

  // Global Scroll Scrubbing: Whole page scroll drives frames 0 to 238
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const timer = setTimeout(() => {
      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.25,
        onUpdate: (self) => {
          const frame = Math.floor(self.progress * (TOTAL_FRAMES - 1));
          targetFrameIndex.current = frame;
        },
      });
      ScrollTrigger.refresh();
    }, 300);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none">
      {/* Top Preload Progress Line */}
      {loadProgress < 100 && (
        <div className="fixed top-0 left-0 w-full h-[2.5px] bg-[#1F080E] z-50">
          <div
            className="h-full bg-gradient-to-r from-[#8A1F37] via-[#C75D74] to-[#D8B9A3] transition-all duration-200"
            style={{ width: `${loadProgress}%` }}
          />
        </div>
      )}

      {/* 
        Rock-solid 1:1 Background Canvas:
        No artificial scale, no mouse transform offset.
        Guarantees 100% pixel-perfect alignment with foreground canvas.
      */}
      <div className="absolute inset-0 w-full h-full">
        <canvas
          ref={canvasRef}
          className="w-full h-full object-cover block"
          style={{
            filter: 'contrast(1.06) saturate(1.08) brightness(0.94)',
          }}
        />
      </div>

      {/* Cinematic Editorial Scrim: Preserves subject while keeping text razor-sharp */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B0709]/75 via-[#0B0709]/25 to-[#0B0709]/85 pointer-events-none" />
      <div className="absolute inset-0 bg-radial from-transparent via-[#0B0709]/35 to-[#0B0709]/80 pointer-events-none" />

      {/* Deep Burgundy Atmospheric Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[850px] h-[550px] bg-radial from-[#8A1F37]/20 via-[#520D1D]/8 to-transparent blur-3xl pointer-events-none" />
    </div>
  );
};

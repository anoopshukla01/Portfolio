import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { frameStore } from '../utils/frameStore';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 239;

export const BackgroundVideoCanvas = () => {
  const canvasRef = useRef(null);
  const [loadProgress, setLoadProgress] = useState(0);

  // Bounded decoded ImageBitmap cache + compressed Blob cache to prevent mobile OOM crashes
  const blobsCache = useRef(new Map());
  const framesCache = useRef(new Map());
  const pendingDecodes = useRef(new Set());

  const [mode, setMode] = useState(() => {
    if (typeof window === 'undefined') return 'desktop';
    return window.matchMedia(
      '(max-width: 768px), (orientation: portrait) and (max-width: 1024px)'
    ).matches
      ? 'mobile'
      : 'desktop';
  });

  const activeSetRef = useRef(mode);
  const currentFrameIndex = useRef(0);
  const targetFrameIndex = useRef(0);
  const lastDrawnIndex = useRef(-1);

  const checkMode = useCallback(() => {
    const isPortraitOrNarrow = window.matchMedia(
      '(max-width: 768px), (orientation: portrait) and (max-width: 1024px)'
    ).matches;
    return isPortraitOrNarrow ? 'mobile' : 'desktop';
  }, []);

  const getFrameUrl = (set, index, ext = 'webp') => {
    const frameNum = String(index + 1).padStart(4, '0');
    return `/frames/${set}/frame_${frameNum}.${ext}`;
  };

  // Decode a Blob into an ImageBitmap (or HTMLImageElement fallback)
  const decodeBlob = useCallback(async (blob) => {
    if ('createImageBitmap' in window) {
      return createImageBitmap(blob);
    }
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }, []);

  // Evict farthest decoded ImageBitmap when cache exceeds limit
  const setDecodedFrame = useCallback((cacheKey, imageSource, set) => {
    const maxBitmaps = set === 'mobile' ? 24 : 60;
    const cache = framesCache.current;

    if (cache.has(cacheKey)) {
      cache.delete(cacheKey);
    }
    cache.set(cacheKey, imageSource);

    if (cache.size > maxBitmaps) {
      // Evict oldest / farthest entry
      const firstKey = cache.keys().next().value;
      const evicted = cache.get(firstKey);
      cache.delete(firstKey);
      if (evicted && typeof evicted.close === 'function') {
        try {
          evicted.close();
        } catch {
          // ignore if already closed
        }
      }
    }
  }, []);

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

    if (!imgWidth || !imgHeight || !canvasWidth || !canvasHeight) return;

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

  // Fetch + cache Blob, and decode into bounded ImageBitmap cache
  const loadSingleFrame = useCallback(
    async (set, index, decodeImmediately = true) => {
      const cacheKey = `${set}_${index}`;
      if (framesCache.current.has(cacheKey)) {
        return framesCache.current.get(cacheKey);
      }

      let blob = blobsCache.current.get(cacheKey);
      if (!blob) {
        try {
          const response = await fetch(getFrameUrl(set, index, 'webp'));
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          blob = await response.blob();
          blobsCache.current.set(cacheKey, blob);
        } catch {
          try {
            const response = await fetch(getFrameUrl(set, index, 'jpg'));
            if (!response.ok) return null;
            blob = await response.blob();
            blobsCache.current.set(cacheKey, blob);
          } catch {
            return null;
          }
        }
      }

      if (!decodeImmediately) return null;

      try {
        const imageSource = await decodeBlob(blob);
        setDecodedFrame(cacheKey, imageSource, set);
        return imageSource;
      } catch {
        return null;
      }
    },
    [decodeBlob, setDecodedFrame]
  );

  // Decode a cached Blob on demand without blocking the render loop
  const ensureDecoded = useCallback(
    (set, index) => {
      const cacheKey = `${set}_${index}`;
      if (framesCache.current.has(cacheKey) || pendingDecodes.current.has(cacheKey)) {
        return;
      }
      const blob = blobsCache.current.get(cacheKey);
      if (!blob) return;

      pendingDecodes.current.add(cacheKey);
      decodeBlob(blob)
        .then((imageSource) => {
          setDecodedFrame(cacheKey, imageSource, set);
        })
        .catch(() => {})
        .finally(() => {
          pendingDecodes.current.delete(cacheKey);
        });
    },
    [decodeBlob, setDecodedFrame]
  );

  // Resize canvas strictly to viewport pixel dimensions
  const handleResizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    const w = window.innerWidth;
    const h = window.innerHeight;

    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));

    const set = activeSetRef.current;
    const key = `${set}_${currentFrameIndex.current}`;
    if (framesCache.current.has(key)) {
      const f = framesCache.current.get(key);
      drawFrame(f);
      frameStore.setFrame(f, currentFrameIndex.current, set);
    }
  }, [drawFrame]);

  // Main preload logic (re-runs cleanly if viewport switches between mobile & desktop)
  useEffect(() => {
    let isCancelled = false;
    activeSetRef.current = mode;

    const stride = mode === 'mobile' ? 3 : 1;
    const indices = [];
    for (let i = 0; i < TOTAL_FRAMES; i += stride) {
      indices.push(i);
    }

    const loadSequence = async () => {
      // 1. Immediately load & decode frame 0
      const firstFrame = await loadSingleFrame(mode, 0, true);
      if (isCancelled) return;

      if (firstFrame) {
        drawFrame(firstFrame);
        lastDrawnIndex.current = 0;
        frameStore.setFrame(firstFrame, 0, mode);
      }

      // 2. High priority: first ~15 frames decoded immediately
      const priorityIndices = indices.slice(1, 16);
      let loadedCount = 1;

      await Promise.all(
        priorityIndices.map((idx) =>
          loadSingleFrame(mode, idx, true).then(() => {
            if (!isCancelled) {
              loadedCount++;
              setLoadProgress(Math.round((loadedCount / indices.length) * 100));
            }
          })
        )
      );
      if (isCancelled) return;

      // 3. Background queue: fetch remaining frames as compressed Blobs (decoded on demand)
      const remainingIndices = indices.slice(16);
      const CHUNK_SIZE = mode === 'mobile' ? 8 : 12;

      for (let i = 0; i < remainingIndices.length; i += CHUNK_SIZE) {
        if (isCancelled) break;
        const chunk = remainingIndices.slice(i, i + CHUNK_SIZE);
        await Promise.all(chunk.map((idx) => loadSingleFrame(mode, idx, false)));
        if (!isCancelled) {
          loadedCount += chunk.length;
          setLoadProgress(Math.min(100, Math.round((loadedCount / indices.length) * 100)));
        }
      }
    };

    loadSequence();

    return () => {
      isCancelled = true;
    };
  }, [mode, loadSingleFrame, drawFrame]);

  // Handle Resize and Orientation Change
  useEffect(() => {
    let resizeTimer;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const newMode = checkMode();
        if (newMode !== activeSetRef.current) {
          setMode(newMode);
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
  }, [checkMode, handleResizeCanvas]);

  // Initial canvas sizing
  useEffect(() => {
    handleResizeCanvas();
    const t = setTimeout(handleResizeCanvas, 150);
    return () => clearTimeout(t);
  }, [handleResizeCanvas]);

  // Smooth Render Loop (Lerp + on-demand decode from Blob cache)
  useEffect(() => {
    let rafId;

    const findNearestDecoded = (set, targetIdx, stride) => {
      const snapped = Math.round(targetIdx / stride) * stride;
      if (framesCache.current.has(`${set}_${snapped}`)) {
        return { idx: snapped, frame: framesCache.current.get(`${set}_${snapped}`) };
      }
      // Search outward for nearest already-decoded frame so scrolling never stalls
      for (let offset = stride; offset <= 30; offset += stride) {
        const prev = snapped - offset;
        if (prev >= 0 && framesCache.current.has(`${set}_${prev}`)) {
          return { idx: prev, frame: framesCache.current.get(`${set}_${prev}`) };
        }
        const next = snapped + offset;
        if (next < TOTAL_FRAMES && framesCache.current.has(`${set}_${next}`)) {
          return { idx: next, frame: framesCache.current.get(`${set}_${next}`) };
        }
      }
      return null;
    };

    const renderLoop = () => {
      const diff = targetFrameIndex.current - currentFrameIndex.current;
      if (Math.abs(diff) > 0.05) {
        currentFrameIndex.current += diff * 0.24;
      } else {
        currentFrameIndex.current = targetFrameIndex.current;
      }

      const activeIndex = Math.round(currentFrameIndex.current);
      const clampedIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, activeIndex));
      const set = activeSetRef.current;
      const stride = set === 'mobile' ? 3 : 1;
      const snappedIndex = Math.min(TOTAL_FRAMES - 1, Math.round(clampedIndex / stride) * stride);

      // Pre-decode a small sliding window ahead/behind current scroll position
      for (let o = -3; o <= 6; o++) {
        const preIdx = snappedIndex + o * stride;
        if (preIdx >= 0 && preIdx < TOTAL_FRAMES) {
          ensureDecoded(set, preIdx);
        }
      }

      if (snappedIndex !== lastDrawnIndex.current) {
        const direct = framesCache.current.get(`${set}_${snappedIndex}`);
        if (direct) {
          drawFrame(direct);
          lastDrawnIndex.current = snappedIndex;
          frameStore.setFrame(direct, snappedIndex, set);
        } else {
          const nearest = findNearestDecoded(set, clampedIndex, stride);
          if (nearest && nearest.idx !== lastDrawnIndex.current) {
            drawFrame(nearest.frame);
            lastDrawnIndex.current = nearest.idx;
            frameStore.setFrame(nearest.frame, nearest.idx, set);
          }
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [drawFrame, ensureDecoded]);

  // Global Scroll Scrubbing: Whole page scroll drives frames 0 to 238
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let st;
    const onLoadRefresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoadRefresh);

    const timer = setTimeout(() => {
      st = ScrollTrigger.create({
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
      window.removeEventListener('load', onLoadRefresh);
      if (st) st.kill();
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

      <div className="absolute inset-0 w-full h-full">
        <canvas
          ref={canvasRef}
          className="w-full h-full object-cover block"
          style={{
            filter: 'contrast(1.06) saturate(1.08) brightness(0.94)',
          }}
        />
      </div>

      {/* Cinematic Editorial Scrim */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B0709]/75 via-[#0B0709]/25 to-[#0B0709]/85 pointer-events-none" />
      <div className="absolute inset-0 bg-radial from-transparent via-[#0B0709]/35 to-[#0B0709]/80 pointer-events-none" />

      {/* Deep Burgundy Atmospheric Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[380px] h-[280px] md:w-[850px] md:h-[550px] bg-radial from-[#8A1F37]/20 via-[#520D1D]/8 to-transparent blur-3xl pointer-events-none" />
    </div>
  );
};

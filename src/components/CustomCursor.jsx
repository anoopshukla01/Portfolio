import React, { useEffect, useState, useRef } from 'react';

export const CustomCursor = () => {
  const [mounted, setMounted] = useState(false);
  const [hoverText, setHoverText] = useState('');
  const [isHovered, setIsHovered] = useState(false);
  const [isClicking, setIsClicking] = useState(false);

  const dotRef = useRef(null);
  const ringRef = useRef(null);

  // Coordinates
  const pos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });

  useEffect(() => {
    // Only enable on desktop pointer devices
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;

    setMounted(true);

    const onMouseMove = (e) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
      }

      if (e.target && e.target instanceof Element) {
        const target = e.target.closest('[data-cursor]');
        const isAction = e.target.closest('a, button, [role="button"]');

        if (target) {
          setHoverText(target.getAttribute('data-cursor') || '');
          setIsHovered(true);
        } else if (isAction) {
          setHoverText('');
          setIsHovered(true);
        } else {
          setHoverText('');
          setIsHovered(false);
        }
      }
    };

    const onMouseDown = () => setIsClicking(true);
    const onMouseUp = () => setIsClicking(false);

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    let rafId;
    const render = () => {
      ringPos.current.x += (pos.current.x - ringPos.current.x) * 0.18;
      ringPos.current.y += (pos.current.y - ringPos.current.y) * 0.18;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0)`;
      }

      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 pointer-events-none z-50 overflow-hidden transition-opacity duration-300 ${
        mounted ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden="true"
    >
      {/* Inner precise dot */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 w-2 h-2 -ml-1 -mt-1 rounded-full bg-[#E2C9B6] transition-opacity duration-200 pointer-events-none ${
          isHovered ? 'opacity-0' : 'opacity-90'
        }`}
      />

      {/* Trailing luxury ring / pill badge */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center pointer-events-none transition-all duration-300 ease-out -ml-5 -mt-5 ${
          hoverText
            ? 'w-20 h-10 -ml-10 -mt-5 rounded-full bg-[#8A1F37] border border-[#D8B9A3]/50 text-[#FAF6F2] shadow-lg shadow-[#8A1F37]/40 backdrop-blur-sm'
            : isHovered
            ? 'w-14 h-14 -ml-7 -mt-7 rounded-full border border-[#D8B9A3]/60 bg-[#8A1F37]/20 backdrop-blur-[2px]'
            : isClicking
            ? 'w-8 h-8 -ml-4 -mt-4 rounded-full border border-[#C75D74]/90 bg-[#8A1F37]/30 scale-90'
            : 'w-10 h-10 -ml-5 -mt-5 rounded-full border border-[#D8B9A3]/30 bg-[#8A1F37]/5'
        }`}
      >
        {hoverText && (
          <span className="text-[10px] tracking-widest uppercase font-semibold text-[#FAF6F2]">
            {hoverText}
          </span>
        )}
      </div>
    </div>
  );
};

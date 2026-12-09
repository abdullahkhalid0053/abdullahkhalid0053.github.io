import { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';

/**
 * React Bits CountUp: supports both viewport-triggered animation and direct GSAP-scrubbed progress (0..1).
 */
export function CountUp({
  to,
  from = 0,
  pad = 0,
  prefix = '',
  suffix = '',
  duration = 1.4,
  progress = null,
  className,
}) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(
    progress !== null ? from + (to - from) * progress : from
  );

  // Mode 1: Direct scrubbed progress from GSAP ScrollTrigger
  useEffect(() => {
    if (progress === null) return;
    const clamped = Math.max(0, Math.min(1, progress));
    const eased = 1 - Math.pow(1 - clamped, 3);
    setDisplay(Math.round(from + (to - from) * eased));
  }, [progress, from, to]);

  // Mode 2: Viewport-triggered animation when progress === null
  useEffect(() => {
    if (progress !== null) return undefined;
    const el = ref.current;
    if (!el) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(to);
      return undefined;
    }

    let rafId = null;
    let started = false;

    const io = new IntersectionObserver(
      (entries) => {
        if (!started && entries[0]?.isIntersecting) {
          started = true;
          const start = performance.now();
          const tick = (now) => {
            const p = Math.min(1, (now - start) / (duration * 1000));
            const eased = 1 - Math.pow(1 - p, 3);
            setDisplay(Math.round(from + (to - from) * eased));
            if (p < 1) {
              rafId = requestAnimationFrame(tick);
            }
          };
          rafId = requestAnimationFrame(tick);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    io.observe(el);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [duration, from, progress, to]);

  const rawText = String(Math.round(display));
  const formatted = pad > 0 ? rawText.padStart(pad, '0') : rawText;

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

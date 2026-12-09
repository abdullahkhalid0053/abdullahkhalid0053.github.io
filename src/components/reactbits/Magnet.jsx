import { useRef, useState } from 'react';
import { cn } from '../../lib/utils';

/**
 * React Bits Magnet: smooth cursor-attracted magnetic wrapper.
 */
export function Magnet({
  children,
  padding = 48,
  magnetStrength = 3.2,
  disabled = false,
  className,
}) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const handleMouseMove = (e) => {
    if (disabled || !ref.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const maxPull = Math.min(22, padding / 2.2);
    setActive(true);
    setOffset({
      x: Math.max(-maxPull, Math.min(maxPull, dx / magnetStrength)),
      y: Math.max(-maxPull, Math.min(maxPull, dy / magnetStrength)),
    });
  };

  const handleMouseLeave = () => {
    setActive(false);
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn('inline-block', className)}
    >
      <div
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
          transition: active
            ? 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {children}
      </div>
    </div>
  );
}

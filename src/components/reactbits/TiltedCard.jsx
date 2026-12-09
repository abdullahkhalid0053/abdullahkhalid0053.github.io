import { useRef, useState } from 'react';
import { cn } from '../../lib/utils';

/**
 * React Bits TiltedCard: perspective tilt showcase frame with blazer-blue specular glaze.
 */
export function TiltedCard({ children, className, rotateAmplitude = 10, scaleOnHover = 1.02 }) {
  const ref = useRef(null);
  const [transform, setTransform] = useState(
    'perspective(1100px) rotateX(0deg) rotateY(0deg) scale(1)'
  );
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * rotateAmplitude * 2;
    const rotX = (0.5 - py) * rotateAmplitude * 2;
    setTransform(
      `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(
        2
      )}deg) scale(${scaleOnHover})`
    );
    setGlare({ x: px * 100, y: py * 100, opacity: 0.16 });
  };

  const handleLeave = () => {
    setTransform('perspective(1100px) rotateX(0deg) rotateY(0deg) scale(1)');
    setGlare({ x: 50, y: 50, opacity: 0 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ transform }}
      className={cn(
        'relative transition-transform duration-200 ease-out will-change-transform',
        className
      )}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(163, 196, 241, 0.55), transparent 55%)`,
        }}
      />
    </div>
  );
}

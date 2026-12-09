import { useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useTransform,
} from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * Aceternity UI MovingBorder button pill with blazer-blue (#8fbaf0) orbital highlight.
 */
export function MovingBorderButton({
  borderRadius = '9999px',
  children,
  as: Component = 'button',
  containerClassName,
  borderClassName,
  duration = 3200,
  className,
  ...otherProps
}) {
  const pathRef = useRef(null);
  const progress = useMotionValue(0);

  useAnimationFrame((time) => {
    const length = pathRef.current?.getTotalLength?.();
    if (length) {
      const pxPerMs = length / duration;
      progress.set((time * pxPerMs) % length);
    }
  });

  const x = useTransform(progress, (val) => pathRef.current?.getPointAtLength?.(val)?.x ?? 0);
  const y = useTransform(progress, (val) => pathRef.current?.getPointAtLength?.(val)?.y ?? 0);
  const transform = useMotionTemplate`translateX(${x}px) translateY(${y}px) translateX(-50%) translateY(-50%)`;

  return (
    <Component
      className={cn(
        'relative inline-flex overflow-hidden p-[1.5px] bg-transparent',
        containerClassName
      )}
      style={{ borderRadius }}
      {...otherProps}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{ borderRadius: `calc(${borderRadius} * 0.96)` }}
        aria-hidden="true"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="absolute h-full w-full"
          width="100%"
          height="100%"
        >
          <rect fill="none" width="100%" height="100%" rx="48" ry="48" ref={pathRef} />
        </svg>
        <motion.div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            display: 'inline-block',
            transform,
          }}
        >
          <div
            className={cn(
              'h-24 w-24 opacity-90 bg-[radial-gradient(#8fbaf0_40%,transparent_68%)]',
              borderClassName
            )}
          />
        </motion.div>
      </div>

      <div
        className={cn(
          'relative flex h-full w-full items-center justify-center rounded-full border border-blazer/25 bg-white text-ink antialiased transition-colors',
          className
        )}
        style={{ borderRadius: `calc(${borderRadius} * 0.96)` }}
      >
        {children}
      </div>
    </Component>
  );
}

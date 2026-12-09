import { cn } from '../../lib/utils';

/**
 * 21st.dev ShineBorder: subtle monochrome & blazer-blue specular rim container.
 */
export function ShineBorder({
  borderRadius = 18,
  borderWidth = 1.5,
  duration = 12,
  colors = ['#84afe5', '#ffffff', '#4f88d8'],
  className,
  children,
}) {
  return (
    <div
      style={{
        '--border-radius': `${borderRadius}px`,
        '--border-width': `${borderWidth}px`,
        '--duration': `${duration}s`,
        '--shine-bg': `radial-gradient(transparent, transparent, ${colors.join(', ')}, transparent, transparent)`,
        borderRadius: `${borderRadius}px`,
      }}
      className={cn(
        'relative overflow-hidden p-[var(--border-width)]',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[100%] animate-shine-spin opacity-60"
        style={{
          backgroundImage: 'var(--shine-bg)',
          backgroundSize: '200% 200%',
        }}
      />
      <div
        className="relative h-full w-full"
        style={{ borderRadius: `${Math.max(2, borderRadius - 1)}px` }}
      >
        {children}
      </div>
    </div>
  );
}

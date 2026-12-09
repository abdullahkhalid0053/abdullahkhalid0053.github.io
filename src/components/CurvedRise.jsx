import { cn } from '../lib/utils';

/**
 * Normal-flow SVG Curved Page-Rise Divider transitioning cleanly from `from` -> `to`.
 * Placed between sections so margins never collapse or clip adjacent cards.
 */
export function CurvedRise({
  from = '#07080c',
  to = '#07080c',
  stroke = null,
  className,
  id,
}) {
  return (
    <div
      id={id}
      aria-hidden="true"
      style={{ backgroundColor: from }}
      className={cn(
        'pointer-events-none relative z-10 h-[8vh] sm:h-[11vh] md:h-[15vh] w-full overflow-hidden leading-none',
        className
      )}
    >
      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="block h-full w-full"
      >
        <path
          d="M0,260 L0,160 Q720,-20 1440,160 L1440,260 Z"
          fill={to}
        />
        {stroke && (
          <path
            d="M0,160 Q720,-20 1440,160"
            fill="none"
            stroke={stroke}
            strokeWidth="2"
          />
        )}
      </svg>
    </div>
  );
}

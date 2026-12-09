import { cn } from '../../lib/utils';

/**
 * Aceternity UI Spotlight SVG cone rendered strictly in blazer-blue (#84afe5 / #8fbaf0).
 */
export function Spotlight({ className, fill = '#84afe5', opacity = 0.22 }) {
  return (
    <svg
      className={cn(
        'pointer-events-none absolute z-[1] h-[155%] w-[138%] lg:w-[88%] opacity-90',
        className
      )}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 3787 2842"
      fill="none"
      aria-hidden="true"
    >
      <g filter="url(#aceternity-spotlight-blur)">
        <ellipse
          cx="1924.71"
          cy="273.501"
          rx="1924.71"
          ry="273.501"
          transform="matrix(-0.822377 -0.568943 -0.568943 0.822377 3631.88 2291.09)"
          fill={fill}
          fillOpacity={opacity}
        />
      </g>
      <defs>
        <filter
          id="aceternity-spotlight-blur"
          x="0.860352"
          y="0.838989"
          width="3785.16"
          height="2840.26"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix" />
          <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
          <feGaussianBlur stdDeviation="151" result="effect1_foregroundBlur" />
        </filter>
      </defs>
    </svg>
  );
}

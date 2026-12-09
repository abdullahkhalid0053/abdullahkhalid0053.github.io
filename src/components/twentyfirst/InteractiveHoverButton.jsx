import { ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * 21st.dev InteractiveHoverButton: dot-to-fill sweeping interactive CTA pill.
 */
export function InteractiveHoverButton({
  text = 'See my work',
  className,
  variant = 'light',
  href,
  onClick,
  target,
  rel,
  ...rest
}) {
  const isLight = variant === 'light';
  const Tag = href ? 'a' : 'button';

  return (
    <Tag
      href={href}
      target={target}
      rel={rel}
      onClick={onClick}
      className={cn(
        'group relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full border px-6 py-3 font-sans text-sm font-medium tracking-tight transition-colors duration-300',
        isLight
          ? 'border-white/25 bg-white text-ink hover:border-blazer'
          : 'border-blazer/35 bg-panel text-paper hover:border-blazer',
        className
      )}
      {...(!href ? { type: 'button' } : {})}
      {...rest}
    >
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            'h-2 w-2 rounded-full transition-all duration-300 group-hover:scale-[105]',
            isLight ? 'bg-blazer-deep' : 'bg-blazer'
          )}
          aria-hidden="true"
        />
        <span className="inline-block transition-all duration-300 group-hover:translate-x-10 group-hover:opacity-0">
          {text}
        </span>
      </div>

      <div
        className={cn(
          'absolute inset-0 z-10 flex -translate-x-10 items-center justify-center gap-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100',
          isLight ? 'text-white' : 'text-ink'
        )}
      >
        <span>{text}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </div>
    </Tag>
  );
}

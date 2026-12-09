import { useEffect, useState, useCallback } from 'react';
import { cn } from '../../lib/utils';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_';

/**
 * React Bits DecryptedText: mono character decode on mount/hover/text-change.
 */
export function DecryptedText({
  text,
  speed = 28,
  animateOn = 'mount',
  className,
}) {
  const [output, setOutput] = useState(text);

  const runDecode = useCallback(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setOutput(text);
      return undefined;
    }

    let iteration = 0;
    const target = String(text);
    const id = window.setInterval(() => {
      setOutput(
        target
          .split('')
          .map((ch, idx) => {
            if (ch === ' ' || ch === '/' || ch === '.' || ch === ',') return ch;
            if (idx < iteration) return target[idx];
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join('')
      );
      iteration += 0.65;
      if (iteration >= target.length) {
        window.clearInterval(id);
        setOutput(target);
      }
    }, speed);

    return () => window.clearInterval(id);
  }, [text, speed]);

  useEffect(() => {
    setOutput(text);
    // Only scramble on initial mount so tab/scroll updates stay crisp and readable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  useEffect(() => {
    const cleanup = runDecode();
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <span
      onMouseEnter={animateOn === 'hover' ? runDecode : undefined}
      className={cn('inline-block', className)}
    >
      {output}
    </span>
  );
}

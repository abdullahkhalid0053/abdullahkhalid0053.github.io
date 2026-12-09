import { useEffect } from 'react';
import { motion, stagger, useAnimate, useInView } from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * Aceternity UI TextGenerateEffect for editorial word-by-word reveal.
 */
export function TextGenerateEffect({
  words,
  className,
  highlightWords = [],
  highlightClassName = 'text-blazer-deep italic',
  immediate = false,
  duration = 0.45,
}) {
  const [scope, animate] = useAnimate();
  const inView = useInView(scope, { once: true, amount: 0.25 });
  const wordList = words.split(' ');

  useEffect(() => {
    if (!immediate && !inView) return;
    animate(
      'span[data-word]',
      { opacity: 1, filter: 'blur(0px)' },
      { duration, delay: stagger(0.045) }
    );
  }, [animate, duration, immediate, inView]);

  return (
    <div ref={scope} className={cn('leading-snug tracking-tight', className)}>
      {wordList.map((word, idx) => {
        const clean = word.replace(/[.,—]/g, '').toLowerCase();
        const isHighlighted = highlightWords.some((h) => h.toLowerCase() === clean);
        return (
          <motion.span
            key={`${word}-${idx}`}
            data-word="true"
            className={cn(
              'inline-block opacity-0 [filter:blur(6px)]',
              isHighlighted && highlightClassName
            )}
          >
            {word}
            {idx < wordList.length - 1 ? '\u00A0' : ''}
          </motion.span>
        );
      })}
    </div>
  );
}

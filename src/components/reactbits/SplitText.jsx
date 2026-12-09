import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * React Bits SplitText: masked upward reveal line-by-line or word-by-word.
 */
export function SplitText({
  text,
  lines,
  className,
  lineClassName,
  delay = 0.08,
  staggerDelay = 0.08,
}) {
  const rows = lines && lines.length ? lines : [text];

  return (
    <span className={cn('inline-block', className)}>
      {rows.map((line, lineIdx) => (
        <span key={`${line}-${lineIdx}`} className={cn('block overflow-hidden', lineClassName)}>
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: '108%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.85,
              delay: delay + lineIdx * staggerDelay,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CountUp } from '../reactbits/CountUp';
import { DecryptedText } from '../reactbits/DecryptedText';
import { GlowingEffect } from '../twentyfirst/GlowingEffect';
import { CREDENTIALS_REGISTER, RECOGNITION_STATS } from '../../data/portfolio';
import { cn } from '../../lib/utils';

gsap.registerPlugin(ScrollTrigger);

/**
 * Section 7: Recognition ("The numbers, and the paper", black #07080c)
 * Left: Huge ~26-30vh white-to-light-blue rolling numeric metrics + blue progress bar
 * Right: 6-row verified credentials/builds register with line-by-line drawing hairlines & newest row highlighted in blue
 */
export function RecognitionSection() {
  const wrapRef = useRef(null);
  const [progress, setProgress] = useState(0);

  const statCount = RECOGNITION_STATS.length;
  const activeIdx = Math.max(0, Math.min(statCount - 1, Math.round(progress * (statCount - 1))));
  const activeStat = RECOGNITION_STATS[activeIdx];
  const revealedRows = Math.min(
    CREDENTIALS_REGISTER.length,
    Math.max(1, Math.ceil((progress + 0.08) * CREDENTIALS_REGISTER.length))
  );

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.innerWidth >= 1024;
    if (prefersReduced || !isDesktop) {
      setProgress(1);
      return undefined;
    }

    const st = ScrollTrigger.create({
      trigger: wrap,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.65,
      onUpdate: (self) => setProgress(self.progress),
    });

    return () => st.kill();
  }, []);

  return (
    <section
      id="recognition"
      ref={wrapRef}
      data-scene-section="true"
      className="relative bg-obsidian text-paper lg:h-[300vh]"
    >
      <div className="relative lg:sticky lg:top-0 lg:h-screen lg:w-full overflow-hidden py-16 lg:py-0">
        <div className="mx-auto flex h-full max-w-[1440px] flex-col justify-between px-6 pb-10 pt-20 md:px-14 md:pt-28 md:pb-12">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-blazer">
                <span className="h-2 w-2 rounded-full bg-blazer" aria-hidden="true" />
                <DecryptedText text="07 / RECOGNITION & LEDGER" />
              </div>
              <h2 className="font-serif text-[clamp(2.2rem,4.4vw,3.8rem)] font-normal leading-tight text-paper">
                The numbers, <em className="italic text-blazer">and the paper</em>.
              </h2>
            </div>

            <span className="font-mono text-xs uppercase tracking-[0.2em] text-dim tabular-nums">
              {revealedRows} / {CREDENTIALS_REGISTER.length} Logged
            </span>
          </div>

          {/* Main Split */}
          <div className="my-auto grid grid-cols-1 items-center gap-12 lg:grid-cols-12 pt-8 lg:pt-0">
            {/* Left Huge Gradient Number */}
            <div className="lg:col-span-5">
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-blazer-light">
                {activeStat.index} &middot; {activeStat.category}
              </div>

              <div className="recognition-num-gradient mt-2 font-serif text-[clamp(5.2rem,22vh,13.5rem)] font-normal leading-[0.88] tracking-tight tabular-nums select-none">
                <CountUp
                  to={activeStat.value}
                  pad={activeStat.pad}
                  suffix={activeStat.suffix}
                  duration={0.55}
                />
              </div>

              {/* Blazer-Blue Progress Bar */}
              <div className="mt-5 h-1 w-full max-w-[340px] overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-blazer transition-all duration-300"
                  style={{ width: `${Math.max(18, ((activeIdx + 1) / statCount) * 100)}%` }}
                />
              </div>

              <h3 className="mt-5 font-serif text-2xl text-white">{activeStat.headline}</h3>
              <p className="mt-1.5 max-w-[400px] font-sans text-sm leading-relaxed text-dim">
                {activeStat.detail}
              </p>
            </div>

            {/* Right 6-Row Credentials & Verified Builds Register */}
            <div className="lg:col-span-7 space-y-2.5">
              {CREDENTIALS_REGISTER.map((row, idx) => {
                const visibleRow = idx < revealedRows;
                return (
                  <GlowingEffect
                    key={row.id}
                    className={cn(
                      'rounded-2xl border transition-all duration-500',
                      row.isNewest
                        ? 'border-blazer/50 bg-blazer/10'
                        : 'border-white/10 bg-panel/75',
                      visibleRow ? 'opacity-100 translate-y-0' : 'opacity-25 translate-y-2'
                    )}
                    glowColor="rgba(132, 175, 229, 0.2)"
                    borderColor="rgba(143, 186, 240, 0.55)"
                  >
                    <div className="relative px-5 py-4">
                      {/* Drawing top hairline */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[1px] origin-left bg-gradient-to-r from-blazer/70 to-transparent transition-transform duration-700"
                        style={{ transform: `scaleX(${visibleRow ? 1 : 0})` }}
                      />

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-baseline gap-4">
                          <span
                            className={cn(
                              'font-mono text-xs tabular-nums',
                              row.isNewest ? 'text-blazer-bright font-bold' : 'text-dim'
                            )}
                          >
                            {row.num}
                          </span>
                          <div>
                            <div
                              className={cn(
                                'font-sans text-sm sm:text-base font-medium',
                                row.isNewest ? 'text-blazer-light' : 'text-paper'
                              )}
                            >
                              {row.title}
                            </div>
                            <div className="font-mono text-[11px] text-dim">{row.issuer}</div>
                          </div>
                        </div>

                        <div className="text-right">
                          <span
                            className={cn(
                              'inline-block rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em]',
                              row.isNewest
                                ? 'bg-blazer text-ink font-bold'
                                : 'border border-white/10 bg-obsidian/70 text-dim'
                            )}
                          >
                            {row.note}
                          </span>
                        </div>
                      </div>
                    </div>
                  </GlowingEffect>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-dim">
            <span>Verified Metrics Only &mdash; Zero Inflated Claims</span>
            <span className="text-blazer">FAST-NUCES &bull; Fall 2026</span>
          </div>
        </div>
      </div>
    </section>
  );
}

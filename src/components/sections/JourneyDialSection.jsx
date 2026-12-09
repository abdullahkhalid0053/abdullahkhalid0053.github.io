import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DecryptedText } from '../reactbits/DecryptedText';
import { JOURNEY_MILESTONES } from '../../data/portfolio';
import { cn } from '../../lib/utils';

gsap.registerPlugin(ScrollTrigger);

/**
 * Section 6: Journey (pinned blazer blue #84afe5, 2026-2030 architectural dial + milestone readout)
 */
export function JourneyDialSection() {
  const wrapRef = useRef(null);
  const [progress, setProgress] = useState(0);

  const count = JOURNEY_MILESTONES.length;
  const activeIdx = Math.max(0, Math.min(count - 1, Math.round(progress * (count - 1))));
  const activeMilestone = JOURNEY_MILESTONES[activeIdx];

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.innerWidth >= 1024;
    if (prefersReduced || !isDesktop) return undefined;

    const st = ScrollTrigger.create({
      trigger: wrap,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.65,
      onUpdate: (self) => setProgress(self.progress),
    });

    return () => st.kill();
  }, []);

  // SVG Ring Geometry (Radius 160 in 400x400 box)
  const r = 158;
  const circ = 2 * Math.PI * r;
  const sweepDeg = progress * 360;
  const dashOffset = circ * (1 - progress);

  // Quarter tick marks
  const ticks = Array.from({ length: 16 }, (_, idx) => {
    const deg = (idx / 16) * 360 - 90;
    const rad = (deg * Math.PI) / 180;
    const isMajor = idx % 4 === 0;
    const r1 = r - (isMajor ? 14 : 7);
    const r2 = r + (isMajor ? 6 : 2);
    return {
      x1: 200 + Math.cos(rad) * r1,
      y1: 200 + Math.sin(rad) * r1,
      x2: 200 + Math.cos(rad) * r2,
      y2: 200 + Math.sin(rad) * r2,
      isMajor,
    };
  });

  return (
    <section
      id="journey"
      ref={wrapRef}
      data-scene-section="true"
      className="relative bg-blazer text-ink lg:h-[340vh]"
    >
      <div className="relative lg:sticky lg:top-0 lg:h-screen lg:w-full overflow-hidden py-16 pb-20 lg:py-0">
        <div className="mx-auto flex h-full max-w-[1440px] flex-col justify-between px-6 pb-10 pt-20 md:px-14 md:pt-28 md:pb-12">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-ink">
                <span className="h-2 w-2 rounded-full bg-ink" aria-hidden="true" />
                <DecryptedText text="06 / TIMELINE 2026–2030" />
              </div>
              <h2 className="font-serif text-[clamp(2.2rem,4.4vw,3.8rem)] font-normal leading-tight text-ink">
                One degree, <em className="italic text-white">five markers</em>.
              </h2>
            </div>

            <span className="font-mono text-xs uppercase tracking-[0.2em] text-ink/75">
              FAST-NUCES &bull; B.S. AI Track
            </span>
          </div>

          {/* Desktop Dial + Milestone Split */}
          <div className="hidden lg:grid my-auto grid-cols-12 items-center gap-12">
            {/* Left Large Dial */}
            <div className="col-span-5 flex items-center justify-center">
              <div className="relative h-[370px] w-[370px]">
                <svg viewBox="0 0 400 400" className="h-full w-full">
                  {/* Subtle inner circle track */}
                  <circle
                    cx="200"
                    cy="200"
                    r={r}
                    fill="none"
                    stroke="rgba(10, 11, 15, 0.2)"
                    strokeWidth="2"
                  />

                  {/* Pure White Filling Progress Arc */}
                  <circle
                    cx="200"
                    cy="200"
                    r={r}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90 200 200)"
                  />

                  {/* Quarter & Sub Ticks */}
                  {ticks.map((t, i) => (
                    <line
                      key={i}
                      x1={t.x1}
                      y1={t.y1}
                      x2={t.x2}
                      y2={t.y2}
                      stroke={t.isMajor ? '#0a0b0f' : 'rgba(10, 11, 15, 0.35)'}
                      strokeWidth={t.isMajor ? '2.5' : '1.2'}
                    />
                  ))}

                  {/* Rotating Scrubbed Outer Track Hand (keeps center year label 100% clear) */}
                  <circle
                    cx="200"
                    cy="200"
                    r="66"
                    fill="none"
                    stroke="rgba(10, 11, 15, 0.22)"
                    strokeWidth="1.5"
                  />
                  <g transform={`rotate(${sweepDeg} 200 200)`}>
                    <line
                      x1="200"
                      y1="134"
                      x2="200"
                      y2="46"
                      stroke="#0a0b0f"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="200" cy="46" r="6" fill="#ffffff" stroke="#0a0b0f" strokeWidth="2.5" />
                  </g>
                </svg>

                {/* Changing Center Serif Year */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/70">
                    Year
                  </span>
                  <span className="mt-0.5 font-serif text-5xl font-medium leading-none text-ink">
                    {activeMilestone.year}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Milestone Readout */}
            <div className="col-span-7">
              <div className="rounded-3xl border border-ink/15 bg-paper/90 p-9 shadow-[0_24px_70px_rgba(10,11,15,0.14)] backdrop-blur-md">
                <div className="font-mono text-xs uppercase tracking-[0.2em] text-blazer-deep">
                  {activeMilestone.date} &bull; {String(activeIdx + 1).padStart(2, '0')} /{' '}
                  {String(count).padStart(2, '0')}
                </div>
                <h3 className="mt-2 font-serif text-[clamp(1.85rem,3vw,2.8rem)] leading-[1.1] text-ink">
                  {activeMilestone.title}
                </h3>
                <p className="mt-4 max-w-[580px] font-sans text-base leading-relaxed text-ink/75">
                  {activeMilestone.summary}
                </p>

                {/* Milestone Step Indicator Dots */}
                <div className="mt-7 flex items-center gap-2">
                  {JOURNEY_MILESTONES.map((m, i) => (
                    <div
                      key={m.id}
                      className={cn(
                        'h-2 rounded-full transition-all duration-300',
                        i === activeIdx ? 'w-9 bg-ink' : 'w-2 bg-ink/25'
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Stacked Milestones */}
          <div className="flex flex-col gap-4 lg:hidden mt-6">
            {JOURNEY_MILESTONES.map((m, idx) => (
              <div
                key={m.id}
                className="rounded-2xl border border-ink/15 bg-paper/90 p-5"
              >
                <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-blazer-deep">
                  0{idx + 1} &bull; {m.date}
                </div>
                <h3 className="mt-1 font-serif text-2xl text-ink">{m.title}</h3>
                <p className="mt-2 font-sans text-sm text-ink/75">{m.summary}</p>
              </div>
            ))}
          </div>

          <div className="hidden lg:flex items-center justify-between border-t border-ink/15 pt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-ink/75">
            <span>Sep 2026 &mdash; Intake</span>
            <span>Degree Horizon &mdash; 2030</span>
          </div>
        </div>
      </div>
    </section>
  );
}

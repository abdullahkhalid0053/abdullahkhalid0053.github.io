import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ShieldCheck, Terminal, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { CardContainer, CardBody, CardItem } from '../aceternity/Card3D';
import { DecryptedText } from '../reactbits/DecryptedText';
import { Magnet } from '../reactbits/Magnet';
import { BorderBeam } from '../twentyfirst/BorderBeam';
import { InteractiveHoverButton } from '../twentyfirst/InteractiveHoverButton';
import { CORE_PROJECTS } from '../../data/portfolio';
import { cn } from '../../lib/utils';

gsap.registerPlugin(ScrollTrigger);

/**
 * Section 4: Core Projects (pinned ~4.5 screens, black #07080c)
 * Shows top 3 projects ONE AT A TIME across 3 narrative beats each (9 total steps):
 *   1. Veritas v7.0
 *   2. NUVOS
 *   3. Cookie Crush
 */
export function CoreProjectsSection({ onSelectProjectTab }) {
  const wrapRef = useRef(null);
  const [projectIdx, setProjectIdx] = useState(0);
  const [beatIdx, setBeatIdx] = useState(0);

  const projectCount = CORE_PROJECTS.length;

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.innerWidth >= 1024;
    if (prefersReduced || !isDesktop) return undefined;

    const totalSegments = projectCount * 3; // 9 segments
    const st = ScrollTrigger.create({
      trigger: wrap,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.4,
      onUpdate: (self) => {
        const clamped = Math.min(0.9999, Math.max(0, self.progress));
        const globalSeg = Math.floor(clamped * totalSegments);
        const pIdx = Math.min(projectCount - 1, Math.floor(globalSeg / 3));
        const bIdx = globalSeg % 3;
        setProjectIdx(pIdx);
        setBeatIdx(bIdx);
      },
    });

    return () => st.kill();
  }, [projectCount]);

  const active = CORE_PROJECTS[projectIdx];
  const activeBeat = active.beats[beatIdx];

  return (
    <section
      id="projects"
      ref={wrapRef}
      data-scene-section="true"
      className="relative bg-obsidian text-paper lg:h-[450vh]"
    >
      <div className="relative lg:sticky lg:top-0 lg:h-screen lg:w-full overflow-hidden py-20 lg:py-0">
        {/* Soft Blazer Blue ambient backdrop glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[8%] top-1/2 h-[540px] w-[540px] -translate-y-1/2 rounded-full bg-blazer-mid/20 blur-[140px]"
        />

        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-6 pb-10 pt-20 md:px-14 md:pt-28 md:pb-12">
          {/* Desktop Split View */}
          <div className="hidden lg:grid my-auto grid-cols-12 items-center gap-12">
            {/* Left Story Column */}
            <div className="col-span-5">
              <div className="mb-3 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-blazer">
                <span className="h-2 w-2 rounded-full bg-blazer" aria-hidden="true" />
                <DecryptedText text={`${active.index} / ${active.kind}`} speed={22} />
              </div>

              <h2 className="project-title-gradient font-serif text-[clamp(2.8rem,5.4vw,5.4rem)] font-normal leading-[0.98] tracking-[-0.025em]">
                {active.name}
              </h2>

              {/* Expanding Blazer-Blue Pill Beat Dots */}
              <div className="mt-6 flex items-center gap-2" aria-label="Story beat progress">
                {active.beats.map((b, idx) => (
                  <button
                    key={b.label}
                    type="button"
                    onClick={() => onSelectProjectTab?.(projectIdx, idx)}
                    aria-label={`View ${b.label}`}
                    className={cn(
                      'h-2 rounded-full transition-all duration-300',
                      idx === beatIdx
                        ? 'w-10 bg-blazer'
                        : 'w-2 bg-white/25 hover:bg-blazer/60'
                    )}
                  />
                ))}
                <span className="ml-2 font-mono text-[11px] uppercase tracking-[0.18em] text-blazer-light">
                  {activeBeat.label}
                </span>
              </div>

              {/* Crossfading Narrative Beat */}
              <div className="mt-4 min-h-[145px]">
                <h3 className="font-serif text-2xl text-white">{activeBeat.title}</h3>
                <p className="mt-2 font-sans text-base leading-relaxed text-dim">
                  {activeBeat.text}
                </p>
              </div>

              <div className="mt-4 border-t border-white/10 pt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                {active.stack}
              </div>

              <div className="mt-6">
                <Magnet padding={36} magnetStrength={3.2}>
                  <InteractiveHoverButton
                    text="View on GitHub"
                    variant="light"
                    href={active.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                </Magnet>
              </div>
            </div>

            {/* Right Interactive White Browser Showcase with Blue Underglow */}
            <div className="col-span-7">
              <CardContainer containerClassName="w-full">
                <CardBody className="relative w-full rounded-[22px] shadow-[0_32px_96px_rgba(132,175,229,0.22)]">
                  <div className="relative overflow-hidden rounded-[22px] border border-blazer/30 bg-white text-ink">
                    <BorderBeam size={260} duration={8} colorFrom="#8fbaf0" colorTo="#2f66b8" />

                    {/* Monochrome + Blazer Blue Browser Chrome */}
                    <div className="flex items-center justify-between border-b border-ink/10 bg-paper px-5 py-3.5">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-ink/80" />
                        <span className="h-2.5 w-2.5 rounded-full bg-blazer-mid" />
                        <span className="h-2.5 w-2.5 rounded-full bg-ink/20" />
                      </div>
                      <div className="rounded-full border border-ink/10 bg-white px-4 py-1 font-mono text-[11px] text-ink/70">
                        {active.previewUrl}
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-blazer-deep">
                        Beat {beatIdx + 1}/3
                      </span>
                    </div>

                    {/* Animated Self-Building Project Mock Viewport */}
                    <CardItem translateZ={24} className="w-full">
                      <div className="h-[395px] p-6 bg-white">
                        <ProjectLiveMock projectId={active.id} beatIdx={beatIdx} />
                      </div>
                    </CardItem>
                  </div>
                </CardBody>
              </CardContainer>
            </div>
          </div>

          {/* Mobile Stacked Cards (All 3 Visible Cleanly) */}
          <div className="flex flex-col gap-10 lg:hidden">
            <div>
              <div className="mb-2 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-blazer">
                <span className="h-2 w-2 rounded-full bg-blazer" />
                <span>04 / SELECTED ENGINEERING</span>
              </div>
              <h2 className="font-serif text-4xl text-paper">Core Projects</h2>
            </div>

            {CORE_PROJECTS.map((proj) => (
              <div
                key={proj.id}
                className="rounded-2xl border border-blazer/25 bg-panel p-5 shadow-[0_16px_48px_rgba(7,8,12,0.7)]"
              >
                <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-blazer">
                  {proj.index} &bull; {proj.kind}
                </div>
                <h3 className="mt-1 font-serif text-3xl text-white">{proj.name}</h3>

                <div className="mt-4 space-y-3">
                  {proj.beats.map((b) => (
                    <div key={b.label} className="rounded-xl bg-obsidian/70 p-3 border border-white/5">
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-blazer-light">
                        {b.label} &mdash; {b.title}
                      </div>
                      <p className="mt-1 font-sans text-xs leading-relaxed text-dim">{b.text}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-xl border border-ink/10 bg-white p-4 text-ink">
                  <ProjectLiveMock projectId={proj.id} beatIdx={2} />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim">
                    {proj.stack}
                  </span>
                  <InteractiveHoverButton
                    text="View on GitHub"
                    variant="light"
                    href={proj.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Clickable Bottom Tabs on Desktop */}
          <div className="hidden lg:flex items-center justify-between border-t border-white/10 pt-4">
            <div className="flex items-center gap-3">
              {CORE_PROJECTS.map((proj, idx) => {
                const current = idx === projectIdx;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => onSelectProjectTab?.(idx, 0)}
                    className={cn(
                      'rounded-full px-4 py-1.5 font-mono text-xs uppercase tracking-[0.14em] transition-all',
                      current
                        ? 'bg-blazer text-ink font-bold'
                        : 'border border-white/15 bg-panel/70 text-dim hover:border-blazer/45 hover:text-paper'
                    )}
                  >
                    {proj.index} &middot; {proj.name}
                  </button>
                );
              })}
            </div>

            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-dim">
              Scroll through each build &darr;
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Self-building 3-beat mock UI rendered strictly in Ink (#0a0b0f), White (#ffffff / #f4f4f2), and Blazer Blue (#84afe5 / #2f66b8).
 */
function ProjectLiveMock({ projectId, beatIdx }) {
  if (projectId === 'veritas') {
    const stages = [
      { stage: 'Stage 01–02', name: 'Telemetry Ingestion & Clock Sync', metric: '8-dim Ledger' },
      { stage: 'Stage 03–04', name: '4-Grade Hypothesis Elimination', metric: 'SHA-256 Locked' },
      { stage: 'Stage 05', name: 'Offline Unit & Safety Audit', metric: '64 / 64 Pass' },
    ];
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-blazer-deep" />
            <span className="font-sans text-base font-bold text-ink">
              Veritas Diagnostic Pipeline v7.0
            </span>
          </div>
          <span className="rounded-full bg-paper px-3 py-1 font-mono text-[11px] font-bold text-blazer-deep">
            {beatIdx === 0 ? 'RAW EVENTS' : beatIdx === 1 ? '5-STAGE ACTIVE' : 'VERDICT VERIFIED'}
          </span>
        </div>

        <div className="my-4 space-y-2.5">
          {stages.map((s, idx) => {
            const active = idx <= beatIdx;
            return (
              <div
                key={s.stage}
                className={cn(
                  'flex items-center justify-between rounded-xl border px-4 py-3 transition-all duration-300',
                  active
                    ? 'border-blazer-mid bg-blazer-light/20 text-ink'
                    : 'border-ink/10 bg-paper/60 text-ink/45'
                )}
              >
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-blazer-deep">
                    {s.stage}
                  </div>
                  <div className="font-sans text-sm font-semibold">{s.name}</div>
                </div>
                <span
                  className={cn(
                    'rounded-full px-3 py-1 font-mono text-[11px]',
                    active ? 'bg-ink text-white' : 'bg-ink/10 text-ink/50'
                  )}
                >
                  {s.metric}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-ink px-4 py-3 text-white">
          <span className="font-mono text-xs text-blazer-light">
            repair_loop_round: {beatIdx + 1} / 3
          </span>
          <span className="font-mono text-xs font-bold tracking-[0.06em]">
            {beatIdx < 2 ? 'CALIBRATING HASHES...' : '64 CHECKS GREEN'}
          </span>
        </div>
      </div>
    );
  }

  if (projectId === 'nuvos') {
    return (
      <div className="flex h-full flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Terminal className="h-5 w-5 text-blazer-deep" />
            <span className="font-sans text-base font-bold text-ink">
              NUVOS Command Center Pro
            </span>
          </div>
          <span className="rounded-full bg-ink px-3 py-1 font-mono text-[11px] text-blazer-light">
            71 TOOLS &bull; EN/UR
          </span>
        </div>

        <div className="my-4 grid grid-cols-3 gap-3">
          {[
            { label: 'Windows-MCP', val: '21 OS Tools', minBeat: 0 },
            { label: 'Custom Agent', val: '50 Python Tools', minBeat: 1 },
            { label: 'Safety Gate', val: 'Two-Tier Confirm', minBeat: 2 },
          ].map((box) => {
            const on = beatIdx >= box.minBeat;
            return (
              <div
                key={box.label}
                className={cn(
                  'rounded-xl border p-3.5 transition-all duration-300',
                  on ? 'border-blazer-mid bg-blazer-light/20' : 'border-ink/10 bg-paper/50 opacity-50'
                )}
              >
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-blazer-deep">
                  {box.label}
                </div>
                <div className="mt-1 font-sans text-sm font-bold text-ink">{box.val}</div>
              </div>
            );
          })}
        </div>

        <div className="rounded-xl border border-ink/12 bg-paper p-4 font-mono text-xs text-ink">
          <div className="text-ink/55">&gt; whisper_stt.capture(lang=&quot;auto&quot;, vad=&quot;silero&quot;)</div>
          <div className="mt-1.5 font-bold text-blazer-deep">
            {beatIdx === 0 && 'Initializing dual brain: Gemini Flash + Ollama qwen2.5:7b...'}
            {beatIdx === 1 && 'Dispatching pruned tool set [3/71] -> vision + network + sqlite'}
            {beatIdx === 2 && 'Execution confirmed & stored in persistent SQLite memory.'}
          </div>
        </div>
      </div>
    );
  }

  // Cookie Crush mock
  const cookies = [
    { name: 'Belgian Choco Chunk', price: 'Rs. 320', selected: beatIdx >= 1 },
    { name: 'Velvet Caramel Melt', price: 'Rs. 350', selected: beatIdx >= 2 },
    { name: 'Espresso Sea Salt', price: 'Rs. 290', selected: false },
  ];

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <ShoppingBag className="h-5 w-5 text-blazer-deep" />
          <span className="font-sans text-base font-bold text-ink">
            Cookie Crush &mdash; Pure CSS Cart
          </span>
        </div>
        <span className="rounded-full border border-blazer-deep/30 bg-blazer-light/25 px-3 py-1 font-mono text-[11px] font-bold text-ink">
          0 LINES JS
        </span>
      </div>

      <div className="my-4 grid grid-cols-3 gap-3">
        {cookies.map((c) => (
          <div
            key={c.name}
            className={cn(
              'rounded-xl border p-3.5 transition-all duration-300',
              c.selected ? 'border-ink bg-ink text-white' : 'border-ink/15 bg-paper text-ink'
            )}
          >
            <div className="font-serif text-base leading-tight">{c.name}</div>
            <div
              className={cn(
                'mt-2 font-mono text-xs',
                c.selected ? 'text-blazer-light' : 'text-ink/60'
              )}
            >
              {c.price}
            </div>
            <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em]">
              <CheckCircle2 className="h-3.5 w-3.5 text-blazer" />
              <span>{c.selected ? ':checked' : 'input'}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-xl border border-ink/15 bg-paper px-4 py-3">
        <span className="font-mono text-xs text-ink">
          CSS Drawer Cart Count:{' '}
          <strong className="text-blazer-deep">{beatIdx === 0 ? 0 : beatIdx === 1 ? 1 : 2} items</strong>
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/70">
          Live @ GitHub Pages
        </span>
      </div>
    </div>
  );
}

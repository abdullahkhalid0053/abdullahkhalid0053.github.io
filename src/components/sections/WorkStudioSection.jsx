import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { Spotlight } from '../aceternity/Spotlight';
import { DecryptedText } from '../reactbits/DecryptedText';
import { Magnet } from '../reactbits/Magnet';
import { TiltedCard } from '../reactbits/TiltedCard';
import { ShineBorder } from '../twentyfirst/ShineBorder';
import { STUDIO_SCREENS } from '../../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

/**
 * Section 3: Work, The Studio (pinned dark studio, curved 3D horizontal reel of 8 screens + reflections + Lightbox)
 */
export function WorkStudioSection() {
  const wrapRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const count = STUDIO_SCREENS.length;
  const activeIdx = Math.max(0, Math.min(count - 1, Math.round(progress * (count - 1))));
  const activeScreen = STUDIO_SCREENS[activeIdx];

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

  // Keyboard ESC / arrows for lightbox
  useEffect(() => {
    if (lightboxIdx === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i + 1) % count);
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i - 1 + count) % count);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, count]);

  return (
    <section
      id="work"
      ref={wrapRef}
      data-scene-section="true"
      className="relative bg-obsidian text-paper lg:h-[310vh]"
    >
      <div className="relative lg:sticky lg:top-0 lg:h-screen lg:w-full overflow-hidden py-16 lg:py-0">
        {/* Overhead Studio Light */}
        <Spotlight className="-top-44 left-1/3" fill="#84afe5" opacity={0.18} />

        {/* Glossy Studio Reflective Floor Horizon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[34vh] bg-[radial-gradient(ellipse_at_50%_0%,rgba(132,175,229,0.14),rgba(7,8,12,0.98)_65%)] border-t border-blazer/15"
        />

        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-6 pb-10 pt-20 md:px-14 md:pt-24 md:pb-12">
          {/* Header Row */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-blazer">
                <span className="h-2 w-2 rounded-full bg-blazer" aria-hidden="true" />
                <DecryptedText text="03 / THE STUDIO" />
              </div>
              <h2 className="font-serif text-[clamp(2rem,3.8vw,3.3rem)] font-normal leading-tight text-paper">
                Eight screens, <em className="italic text-blazer">in flight</em>.
              </h2>
            </div>

            <div className="font-mono text-xs uppercase tracking-[0.22em] text-dim">
              Curved Studio Reel
            </div>
          </div>

          {/* Desktop 3D Curved Reel */}
          <div
            className="hidden lg:flex relative my-auto h-[44vh] w-full items-center justify-center"
            style={{ perspective: '1300px' }}
          >
            <div className="relative flex h-full w-full items-center justify-center [transform-style:preserve-3d]">
              {STUDIO_SCREENS.map((item, i) => {
                const targetCursor = progress * (count - 1);
                const d = i - targetCursor;
                const absD = Math.abs(d);
                if (absD > 2.6) return null;

                const tx = d * 455;
                const tz = -absD * absD * 145;
                const ry = -d * 22;
                const scale = Math.max(0.64, 1 - absD * 0.12);
                const opacity = Math.max(0.14, 1 - absD * 0.36);

                return (
                  <div
                    key={item.id}
                    onClick={() => setLightboxIdx(i)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setLightboxIdx(i);
                    }}
                    aria-label={`Inspect ${item.title}`}
                    className="group absolute w-[min(35vw,470px)] cursor-pointer transition-shadow"
                    style={{
                      transform: `translate3d(${tx}px, 12px, ${tz}px) rotateY(${ry}deg) scale(${scale})`,
                      opacity,
                      zIndex: Math.round(50 - absD * 10),
                    }}
                  >
                    {/* Main Framed Screen */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-blazer/30 bg-panel shadow-[0_28px_72px_rgba(7,8,12,0.85)]">
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-obsidian/95 via-obsidian/70 to-transparent px-4 py-3">
                        <span className="truncate font-sans text-sm font-medium text-white">
                          {item.title}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-blazer-light">
                          {item.category}
                        </span>
                      </div>
                    </div>

                    {/* Glossy Mirror Reflection on Studio Floor */}
                    {absD < 1.5 && (
                      <div
                        aria-hidden="true"
                        className="studio-reflection mt-3 aspect-[16/10] w-full overflow-hidden rounded-2xl opacity-45"
                      >
                        <img
                          src={item.image}
                          alt=""
                          className="h-full w-full object-cover object-bottom"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile Horizontal Snap Reel */}
          <div className="flex lg:hidden gap-4 overflow-x-auto snap-x snap-mandatory py-6 -mx-6 px-6">
            {STUDIO_SCREENS.map((item, i) => (
              <div
                key={item.id}
                onClick={() => setLightboxIdx(i)}
                className="snap-center shrink-0 w-[84vw] max-w-[420px] rounded-2xl border border-blazer/25 bg-panel overflow-hidden"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={item.mobileImage}
                    alt={item.title}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="p-4">
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-blazer">
                    {item.index} &bull; {item.category}
                  </div>
                  <div className="mt-1 font-serif text-xl text-paper">{item.title}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Studio HUD Bar */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
            <div className="flex items-center gap-4">
              <span className="font-mono text-sm tracking-[0.16em] text-blazer tabular-nums">
                {String(activeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
              <span className="hidden sm:inline text-white/25">|</span>
              <span className="font-sans text-sm font-medium text-paper">
                {activeScreen.title}
              </span>
              <span className="hidden md:inline font-mono text-[11px] uppercase tracking-[0.16em] text-dim">
                {activeScreen.category}
              </span>
            </div>

            <Magnet padding={36} magnetStrength={3.5}>
              <button
                type="button"
                onClick={() => setLightboxIdx(activeIdx)}
                className="inline-flex items-center gap-2 rounded-full border border-blazer/40 bg-panel/90 px-4 py-2 font-mono text-xs uppercase tracking-[0.14em] text-paper transition-colors hover:bg-blazer hover:text-ink"
              >
                <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Watch full screen</span>
              </button>
            </Magnet>
          </div>
        </div>
      </div>

      {/* Studio Full-Screen Lightbox Viewer */}
      {lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={STUDIO_SCREENS[lightboxIdx].title}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-obsidian/92 p-4 sm:p-8 backdrop-blur-xl"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[980px]">
            <TiltedCard rotateAmplitude={4} scaleOnHover={1.005}>
              <ShineBorder borderRadius={22} className="bg-panel shadow-[0_32px_100px_rgba(7,8,12,0.95)]">
                <div className="overflow-hidden rounded-[20px] bg-panel p-5 sm:p-7">
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-blazer">
                        {STUDIO_SCREENS[lightboxIdx].index} / 08 &bull;{' '}
                        {STUDIO_SCREENS[lightboxIdx].category}
                      </div>
                      <h3 className="mt-1 font-serif text-2xl sm:text-3xl text-paper">
                        {STUDIO_SCREENS[lightboxIdx].title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setLightboxIdx(null)}
                      aria-label="Close full-screen preview"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-obsidian text-paper hover:border-blazer hover:text-blazer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-obsidian">
                    <img
                      src={STUDIO_SCREENS[lightboxIdx].image}
                      alt={STUDIO_SCREENS[lightboxIdx].title}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                    <p className="max-w-[600px] font-sans text-sm text-dim">
                      {STUDIO_SCREENS[lightboxIdx].summary}
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setLightboxIdx((i) => (i - 1 + count) % count)}
                        aria-label="Previous project screen"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-obsidian text-paper hover:border-blazer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setLightboxIdx((i) => (i + 1) % count)}
                        aria-label="Next project screen"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-obsidian text-paper hover:border-blazer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <a
                        href={STUDIO_SCREENS[lightboxIdx].url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-blazer px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.14em] text-ink hover:bg-blazer-bright"
                      >
                        <span>Open Link</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </ShineBorder>
            </TiltedCard>
          </div>
        </div>
      )}
    </section>
  );
}

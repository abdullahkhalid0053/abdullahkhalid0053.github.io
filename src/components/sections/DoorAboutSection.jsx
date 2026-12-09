import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CardContainer, CardBody, CardItem } from '../aceternity/Card3D';
import { TextGenerateEffect } from '../aceternity/TextGenerateEffect';
import { CountUp } from '../reactbits/CountUp';
import { DecryptedText } from '../reactbits/DecryptedText';
import { BorderBeam } from '../twentyfirst/BorderBeam';
import { GlowingEffect } from '../twentyfirst/GlowingEffect';
import { ABOUT_FACTS, PROFILE, WHY_COUNTERS } from '../../data/portfolio';

gsap.registerPlugin(ScrollTrigger);

/**
 * Section 2: Why Me -> The Door -> About -> Exit
 * Pinned ~4.6 screens scrubbed via GSAP ScrollTrigger on desktop; clean stacked panels on mobile/reduced-motion.
 */
export function DoorAboutSection() {
  const wrapRef = useRef(null);
  const archFrameRef = useRef(null);
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const aboutLayerRef = useRef(null);
  const exitCurtainRef = useRef(null);
  const [counterProgress, setCounterProgress] = useState(0);
  const [doorOpened, setDoorOpened] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.innerWidth >= 1024;

    if (prefersReduced || !isDesktop) {
      setCounterProgress(1);
      setDoorOpened(true);
      return undefined;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.7,
          onUpdate: (self) => {
            const p = self.progress;
            // Counter rolls 0..1 across first 28%
            setCounterProgress(Math.min(1, p / 0.28));
            if (p >= 0.42) setDoorOpened(true);
          },
        },
      });

      // Phase 1 (0 -> 0.25): Full blue curtain settles inward into rounded Arch
      tl.fromTo(
        archFrameRef.current,
        {
          scale: 1.38,
          borderRadius: '0px',
        },
        {
          scale: 1,
          borderRadius: '999px 999px 0 0',
          duration: 0.25,
          ease: 'none',
        },
        0
      );

      // Phase 2 (0.28 -> 0.52): 3D Blazer-Blue Door leaves swing open to reveal light About interior
      tl.to(
        leftDoorRef.current,
        {
          rotateY: -102,
          brightness: 0.55,
          duration: 0.24,
          ease: 'power2.inOut',
        },
        0.28
      );
      tl.to(
        rightDoorRef.current,
        {
          rotateY: 102,
          brightness: 0.55,
          duration: 0.24,
          ease: 'power2.inOut',
        },
        0.28
      );

      // Phase 3 (0.34 -> 0.56): Arch expands to full viewport unveiling clean paper #f4f4f2 About stage
      tl.to(
        archFrameRef.current,
        {
          width: '100vw',
          height: '100vh',
          borderRadius: '0px',
          duration: 0.22,
          ease: 'power2.out',
        },
        0.34
      );

      tl.fromTo(
        aboutLayerRef.current,
        { opacity: 0.25, scale: 0.96 },
        { opacity: 1, scale: 1, duration: 0.2, ease: 'power1.out' },
        0.36
      );

      // Hold About fully readable (0.56 -> 0.84)

      // Phase 4 (0.84 -> 1.0): Darken smoothly into Work Studio
      tl.to(
        exitCurtainRef.current,
        {
          opacity: 1,
          duration: 0.16,
          ease: 'power1.in',
        },
        0.84
      );
    }, wrapRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={wrapRef}
      data-scene-section="true"
      className="relative bg-blazer text-ink lg:h-[460vh]"
    >
      {/* Desktop Sticky Pinned Stage / Mobile Stacked Layout */}
      <div className="relative lg:sticky lg:top-0 lg:h-screen lg:w-full lg:overflow-hidden">
        {/* Layer A: Blazer Blue Backdrop with faint 4-col grid & Giant Outlined WHY */}
        <div className="relative min-h-[72vh] lg:absolute lg:inset-0 flex flex-col justify-between bg-blazer px-6 py-20 lg:px-14 overflow-hidden">
          {/* 4-column hairline grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-4 opacity-25"
          >
            <div className="border-r border-ink/25" />
            <div className="border-r border-ink/25" />
            <div className="border-r border-ink/25" />
            <div />
          </div>

          {/* Huge outlined WHY watermark */}
          <div
            aria-hidden="true"
            className="why-outline-text pointer-events-none absolute inset-0 flex items-center justify-center font-serif text-[32vw] font-medium tracking-tighter select-none"
          >
            WHY
          </div>

          {/* 4 Corner SVG-Connected Counters visible around Arch */}
          <div className="relative z-10 my-auto grid grid-cols-2 gap-6 lg:hidden">
            {WHY_COUNTERS.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-ink/20 bg-paper/75 p-4 backdrop-blur-sm"
              >
                <div className="font-serif text-4xl font-medium text-ink">
                  <CountUp to={item.value} pad={item.pad} progress={counterProgress} />
                </div>
                <div className="mt-1 font-sans text-xs font-medium text-ink">{item.label}</div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink/70">
                  {item.source}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop 4 SVG Connector Nodes & Counters */}
          <svg
            aria-hidden="true"
            className="pointer-events-none hidden lg:block absolute inset-0 h-full w-full z-10"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            {WHY_COUNTERS.map((c) => (
              <line
                key={c.label}
                x1={c.x}
                y1={c.y}
                x2={50}
                y2={50}
                stroke="rgba(10, 11, 15, 0.25)"
                strokeWidth="0.16"
                strokeDasharray="0.8 0.8"
              />
            ))}
          </svg>

          <div className="pointer-events-none hidden lg:block absolute inset-0 z-10">
            {WHY_COUNTERS.map((c) => (
              <div
                key={c.label}
                style={{ left: `${c.x}%`, top: `${c.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-ink/20 bg-paper/85 px-5 py-4 backdrop-blur-md shadow-[0_12px_32px_rgba(10,11,15,0.1)]"
              >
                <div className="font-serif text-[44px] leading-none text-ink">
                  <CountUp to={c.value} pad={c.pad} progress={counterProgress} />
                </div>
                <div className="mt-1.5 font-sans text-xs font-semibold text-ink">{c.label}</div>
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/70">
                  {c.source}
                </div>
              </div>
            ))}
          </div>

          {/* Center Arch + 3D Split Door + About Interior (Desktop Scrubbed / Mobile Below) */}
          <div className="hidden lg:flex pointer-events-none absolute inset-0 z-20 items-center justify-center">
            <div
              ref={archFrameRef}
              className="door-stage relative h-[76vh] w-[min(42vw,520px)] overflow-hidden bg-paper shadow-[0_32px_90px_rgba(10,11,15,0.28)]"
              style={{ borderRadius: '999px 999px 0 0' }}
            >
              <BorderBeam size={280} duration={9} colorFrom="#4f88d8" colorTo="#0a0b0f" />

              {/* Inside: Light About Section */}
              <div
                ref={aboutLayerRef}
                className="pointer-events-auto relative flex h-full w-full items-center justify-center bg-paper text-ink px-10 py-14"
              >
                <AboutContent opened={doorOpened} />
              </div>

              {/* Front 3D Split Blazer-Blue Door Leaves */}
              <div
                ref={leftDoorRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 origin-left border-r border-ink/20 bg-gradient-to-br from-blazer-bright via-blazer to-blazer-mid shadow-inner"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <div className="flex h-full flex-col justify-between p-8 text-right">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/70">
                    02 / DOOR
                  </span>
                  <div className="ml-auto h-14 w-1.5 rounded-full bg-ink/35" />
                  <span className="font-serif italic text-xl text-ink/80">Enter</span>
                </div>
              </div>

              <div
                ref={rightDoorRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-1/2 origin-right border-l border-ink/20 bg-gradient-to-bl from-blazer-bright via-blazer to-blazer-mid shadow-inner"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <div className="flex h-full flex-col justify-between p-8 text-left">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink/70">
                    WHY ME
                  </span>
                  <div className="mr-auto h-14 w-1.5 rounded-full bg-ink/35" />
                  <span className="font-serif italic text-xl text-ink/80">About</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Static About Sheet */}
        <div className="block lg:hidden bg-paper px-6 py-16 text-ink">
          <AboutContent opened />
        </div>

        {/* Exit curtain fading cleanly into dark Work Studio */}
        <div
          ref={exitCurtainRef}
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-0 z-30 bg-obsidian opacity-0"
        />
      </div>
    </section>
  );
}

function AboutContent({ opened }) {
  return (
    <div className="mx-auto grid w-full max-w-[1260px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
      {/* Left Arch-Framed Portrait with Aceternity Card3D */}
      <div className="lg:col-span-5 flex justify-center">
        <CardContainer containerClassName="w-full max-w-[360px]">
          <CardBody className="relative overflow-hidden rounded-t-[999px] rounded-b-3xl border border-ink/10 bg-gradient-to-b from-blazer-light/45 via-blazer/20 to-paper p-3 pb-0 shadow-[0_24px_64px_rgba(47,102,184,0.18)]">
            <BorderBeam size={200} duration={10} colorFrom="#4f88d8" colorTo="#84afe5" />
            <CardItem translateZ={30} className="w-full">
              <img
                src="./portrait.png"
                alt={PROFILE.name}
                className="mx-auto h-[340px] md:h-[430px] w-auto object-contain object-bottom"
              />
            </CardItem>
          </CardBody>
        </CardContainer>
      </div>

      {/* Right Statement + 6 Verified Facts */}
      <div className="lg:col-span-7">
        <div className="mb-3 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-blazer-deep">
          <span className="h-2 w-2 rounded-full bg-blazer-deep" aria-hidden="true" />
          <DecryptedText text="About Abdullah" />
        </div>

        <h2 className="font-serif text-[clamp(2rem,3.8vw,3.3rem)] font-normal leading-[1.08] tracking-tight text-ink">
          <TextGenerateEffect
            words="A first-semester AI builder who treats software as quiet engineering."
            highlightWords={['AI', 'quiet', 'engineering.']}
            highlightClassName="text-blazer-deep italic font-normal"
            immediate={opened}
          />
        </h2>

        <p className="mt-4 max-w-[600px] font-sans text-base leading-relaxed text-ink/75">
          I study Artificial Intelligence at {PROFILE.university}. Alongside foundational coursework,
          I design deterministic diagnostics pipelines, multi-tool desktop voice agents, and crisp
          client storefronts engineered without visual noise.
        </p>

        {/* 6 Real Facts wrapped with 21st.dev GlowingEffect */}
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ABOUT_FACTS.map((fact) => (
            <GlowingEffect
              key={fact.kicker}
              className="rounded-2xl border border-ink/12 bg-white/80"
              glowColor="rgba(79, 136, 216, 0.16)"
              borderColor="rgba(47, 102, 184, 0.45)"
            >
              <div className="p-4">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-blazer-deep">
                  {fact.kicker}
                </div>
                <div className="mt-1 font-sans text-sm font-semibold text-ink">{fact.value}</div>
                <div className="mt-0.5 font-sans text-xs text-ink/65">{fact.detail}</div>
              </div>
            </GlowingEffect>
          ))}
        </div>
      </div>
    </div>
  );
}

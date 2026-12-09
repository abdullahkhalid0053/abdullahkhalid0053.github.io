import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CurvedRise } from './components/CurvedRise';
import { FloatingNavbar } from './components/aceternity/FloatingNavbar';
import { HeroSection } from './components/sections/HeroSection';
import { DoorAboutSection } from './components/sections/DoorAboutSection';
import { WorkStudioSection } from './components/sections/WorkStudioSection';
import { CoreProjectsSection } from './components/sections/CoreProjectsSection';
import { SkillsPhysicsSection } from './components/sections/SkillsPhysicsSection';
import { JourneyDialSection } from './components/sections/JourneyDialSection';
import { RecognitionSection } from './components/sections/RecognitionSection';
import { ContactSection } from './components/sections/ContactSection';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = ['hero', 'about', 'work', 'projects', 'skills', 'journey', 'recognition', 'contact'];

export default function App() {
  const lenisRef = useRef(null);
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Track active section in FloatingNavbar + subtle depth scale-back on transitions
    const triggers = SECTION_IDS.map((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setActiveSection(id),
        onEnterBack: () => setActiveSection(id),
      });
    }).filter(Boolean);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      triggers.forEach((st) => st.kill());
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const navigateTo = useCallback((id) => {
    const el = document.getElementById(id);
    if (!el) return;

    const isDesktop = window.innerWidth >= 1024;
    let targetTop = el.getBoundingClientRect().top + window.scrollY;

    // For DoorAboutSection, jump slightly inside where About opens so nav "About" lands on readable bio
    if (id === 'about' && isDesktop) {
      targetTop += el.offsetHeight * 0.56;
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetTop, { duration: 1.1 });
    } else {
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  }, []);

  const jumpToProjectBeat = useCallback((projectIdx, beatIdx = 0) => {
    const el = document.getElementById('projects');
    if (!el) return;
    const isDesktop = window.innerWidth >= 1024;
    if (!isDesktop) {
      el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const maxScrollSpan = Math.max(0, el.offsetHeight - window.innerHeight);
    const totalSegs = 9;
    const seg = projectIdx * 3 + beatIdx + 0.35;
    const targetTop = el.getBoundingClientRect().top + window.scrollY + (seg / totalSegs) * maxScrollSpan;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetTop, { duration: 0.9 });
    } else {
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  }, []);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-obsidian text-paper selection:bg-blazer selection:text-ink">
      <FloatingNavbar activeSection={activeSection} onNavigate={navigateTo} />

      <main>
        <HeroSection onExploreWork={navigateTo} />
        <CurvedRise from="#07080c" to="#84afe5" />
        <DoorAboutSection />
        <CurvedRise from="#f4f4f2" to="#07080c" className="lg:hidden" />
        <WorkStudioSection />
        <CoreProjectsSection onSelectProjectTab={jumpToProjectBeat} />
        <CurvedRise from="#07080c" to="#ffffff" />
        <SkillsPhysicsSection />
        <CurvedRise from="#ffffff" to="#84afe5" />
        <JourneyDialSection />
        <CurvedRise from="#84afe5" to="#07080c" />
        <RecognitionSection />
        <CurvedRise from="#07080c" to="#07080c" stroke="rgba(132,175,229,0.28)" />
        <ContactSection onBackToTop={scrollToTop} />
      </main>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { UnicornScene } from '../unicorn/UnicornScene';
import { Spotlight } from '../aceternity/Spotlight';
import { SplitText } from '../reactbits/SplitText';
import { Magnet } from '../reactbits/Magnet';
import { DecryptedText } from '../reactbits/DecryptedText';
import { InteractiveHoverButton } from '../twentyfirst/InteractiveHoverButton';
import { PROFILE, STUDIO_SCREENS } from '../../data/portfolio';

/**
 * Section 1: Hero (100vh, black #07080c)
 * Combines:
 * - Unicorn Studio volumetric obsidian + blazer-blue WebGL shader backdrop
 * - Aceternity Spotlight
 * - Three.js 3D rotating horizontal cylinder ring of 8 real project WebP screens behind portrait
 * - Transparent cutout blazer portrait bottom-center (slightly right of center)
 * - React Bits DecryptedText + SplitText + Magnet + 21st.dev InteractiveHoverButton
 */
export function HeroSection({ onExploreWork }) {
  const threeMountRef = useRef(null);
  const sectionRef = useRef(null);

  useEffect(() => {
    const mount = threeMountRef.current;
    const section = sectionRef.current;
    if (!mount || !section) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      isMobile ? 48 : 38,
      Math.max(1, mount.clientWidth) / Math.max(1, mount.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 0.25, isMobile ? 10.5 : 8.6);
    camera.lookAt(0, -0.1, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const ringGroup = new THREE.Group();
    ringGroup.position.set(0.08, isMobile ? 0.55 : 0.24, -0.35);
    ringGroup.rotation.x = 0.08;
    scene.add(ringGroup);

    const loader = new THREE.TextureLoader();
    const count = STUDIO_SCREENS.length;
    const radius = isMobile ? 3.7 : 4.45;
    const panelW = isMobile ? 1.85 : 2.2;
    const panelH = panelW * 0.6;
    const geometries = [];
    const materials = [];
    const textures = [];

    STUDIO_SCREENS.forEach((screen, i) => {
      const geo = new THREE.PlaneGeometry(panelW, panelH, 12, 1);
      // Subtle horizontal cylindrical curve on each panel
      const pos = geo.attributes.position;
      for (let v = 0; v < pos.count; v++) {
        const x = pos.getX(v);
        const curve = -(x * x) * 0.06;
        pos.setZ(v, curve);
      }
      geo.computeVertexNormals();
      geometries.push(geo);

      const tex = loader.load(isMobile ? screen.mobileImage : screen.image);
      tex.colorSpace = THREE.SRGBColorSpace;
      textures.push(tex);

      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: isMobile ? 0.26 : 0.44,
        side: THREE.DoubleSide,
      });
      materials.push(mat);

      const mesh = new THREE.Mesh(geo, mat);
      const angle = (i / count) * Math.PI * 2;
      mesh.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius - radius * 0.28);
      mesh.rotation.y = angle;
      ringGroup.add(mesh);
    });

    let pointerYaw = 0;
    let pointerPitch = 0.08;
    const onPointerMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      pointerYaw = nx * 0.28;
      pointerPitch = 0.08 + ny * 0.08;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(section);

    const onResize = () => {
      if (!mount) return;
      const w = Math.max(1, mount.clientWidth);
      const h = Math.max(1, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = null;
    let rotOffset = 0;
    let last = performance.now();

    const animate = (now) => {
      const dt = Math.min(0.05, (now - last) * 0.001);
      last = now;

      if (isVisible) {
        if (!prefersReduced) {
          rotOffset += dt * 0.14;
        }
        ringGroup.rotation.y += (rotOffset + pointerYaw - ringGroup.rotation.y) * 0.08;
        ringGroup.rotation.x += (pointerPitch - ringGroup.rotation.x) * 0.06;
        renderer.render(scene, camera);
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      renderer.domElement?.remove();
    };
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      data-scene-section="true"
      className="relative min-h-[100svh] h-[100svh] w-full overflow-hidden bg-obsidian text-paper"
    >
      {/* Layer 1: Unicorn Studio WebGL2 Atmospheric Shader */}
      <UnicornScene id="unicorn-hero-scene" intensity={0.9} />

      {/* Layer 2: Aceternity UI Radial Studio Spotlight */}
      <Spotlight className="-top-28 left-1/4 md:-top-20 md:left-1/3" fill="#84afe5" opacity={0.22} />

      {/* Layer 3: Three.js 3D Horizontal Rotating Ring of Project Screens */}
      <div
        ref={threeMountRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] opacity-85"
      />

      {/* Subtle studio depth vignette so text on left/right always stays high contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] bg-[radial-gradient(ellipse_at_20%_76%,rgba(7,8,12,0.88)_0%,transparent_54%),radial-gradient(ellipse_at_84%_80%,rgba(7,8,12,0.86)_0%,transparent_52%),linear-gradient(to_bottom,rgba(7,8,12,0.65)_0%,transparent_34%,rgba(7,8,12,0.82)_100%)]"
      />

      {/* Layer 4: Transparent Blazer Studio Portrait (center-bottom, slightly right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 z-[4] flex h-[50vh] sm:h-[62vh] md:h-[88vh] w-full max-w-[900px] -translate-x-1/2 md:-translate-x-[44%] items-end justify-center"
      >
        <img
          src="./portrait.png"
          alt="Portrait of Abdullah Khalid"
          className="portrait-hero-mask h-full w-auto object-contain object-bottom drop-shadow-[0_24px_60px_rgba(7,8,12,0.85)] select-none"
        />
      </div>

      {/* Layer 5: Editorial Foreground Overlay */}
      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-between px-6 pb-8 pt-24 md:px-14 md:pb-12 md:pt-28">
        {/* Top spacer for navbar breathing */}
        <div className="hidden md:flex items-center justify-end">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-dim">
            FAST-NUCES &bull; B.S. ARTIFICIAL INTELLIGENCE
          </span>
        </div>

        {/* Middle & Bottom Editorial Split */}
        <div className="grid grid-cols-1 items-end gap-8 md:grid-cols-12">
          {/* Left Identity Block (clean dark backing on mobile for guaranteed legibility) */}
          <div className="md:col-span-6 md:pb-4 rounded-2xl bg-obsidian/70 md:bg-transparent p-4 md:p-0 backdrop-blur-sm md:backdrop-blur-none border border-white/10 md:border-none">
            <div className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-blazer">
              <span className="h-2 w-2 rounded-full bg-blazer" aria-hidden="true" />
              <DecryptedText text={`Hi, I'm ${PROFILE.wordmark}`} speed={26} />
            </div>

            <h1 className="font-serif text-[clamp(3.15rem,7vw,6.1rem)] font-normal leading-[0.96] tracking-[-0.028em] text-paper">
              <SplitText lines={PROFILE.roleLines} delay={0.1} staggerDelay={0.11} />
            </h1>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Magnet padding={40} magnetStrength={3.2}>
                <InteractiveHoverButton
                  text="See my work"
                  variant="light"
                  onClick={() => onExploreWork?.('work')}
                />
              </Magnet>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onExploreWork?.('contact');
                }}
                className="font-mono text-xs uppercase tracking-[0.18em] text-dim underline decoration-blazer/40 underline-offset-4 transition-colors hover:text-paper hover:decoration-blazer"
              >
                Get in touch
              </a>
            </div>
          </div>

          {/* Bottom-Right Quote & Script Signature */}
          <div className="hidden md:flex md:col-span-6 flex-col items-end text-right pb-3">
            <p className="max-w-[390px] font-serif text-[clamp(1.25rem,1.9vw,1.68rem)] leading-[1.35] text-dim">
              Engineering <span className="text-white">calm AI systems</span> and{' '}
              <span className="text-white">cinematic interfaces</span> from first-semester code.
            </p>
            <div className="mt-3 font-script text-[44px] leading-none text-blazer-light select-none">
              {PROFILE.name}
            </div>
          </div>
        </div>

        {/* Bottom Scroll Prompt */}
        <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] uppercase tracking-[0.24em] text-dim">
          <span>Scroll to enter studio</span>
          <span className="text-blazer">01 / 08</span>
        </div>
      </div>
    </section>
  );
}

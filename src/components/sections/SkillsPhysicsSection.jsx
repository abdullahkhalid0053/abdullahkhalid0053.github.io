import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { DecryptedText } from '../reactbits/DecryptedText';
import { ShineBorder } from '../twentyfirst/ShineBorder';
import { SKILLS } from '../../data/portfolio';

const TONE_STYLES = {
  black: { fill: '#0a0b0f', text: '#ffffff', stroke: '#0a0b0f' },
  blue: { fill: '#84afe5', text: '#0a0b0f', stroke: '#4f88d8' },
  white: { fill: '#ffffff', text: '#0a0b0f', stroke: '#c7ccd6' },
};

/**
 * Section 5: Skills ("The stack, in your hands", white #ffffff)
 * Fixed-60Hz 2D circle physics with gravity, bounce, 6-iter collision resolution,
 * cursor repulsion, drag & throw, paused when off-screen.
 */
export function SkillsPhysicsSection() {
  const sectionRef = useRef(null);
  const arenaRef = useRef(null);
  const canvasRef = useRef(null);
  const resetTriggerRef = useRef(0);
  const [prefersReduced, setPrefersReduced] = useState(false);

  const handleReset = () => {
    resetTriggerRef.current += 1;
    window.dispatchEvent(new CustomEvent('skills-physics-reset'));
  };

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setPrefersReduced(reduced);
    if (reduced) return undefined;

    const section = sectionRef.current;
    const arena = arenaRef.current;
    const canvas = canvasRef.current;
    if (!section || !arena || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = Math.max(320, arena.clientWidth);
    let height = Math.max(420, arena.clientHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const setCanvasSize = () => {
      width = Math.max(320, arena.clientWidth);
      height = Math.max(420, arena.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    setCanvasSize();

    const makeBalls = () => {
      const compact = width < 700;
      const baseR = compact ? 38 : 50;
      const cols = Math.max(3, Math.floor(width / (baseR * 2.25)));
      return SKILLS.map((sk, idx) => {
        const lenScale = Math.min(1.22, Math.max(0.86, sk.label.length / 8.5));
        const r = Math.round(baseR * lenScale);
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const spacingX = width / (cols + 0.6);
        return {
          ...sk,
          r,
          x: spacingX * (col + 0.8) + ((idx % 3) - 1) * 8,
          y: -80 - row * (r * 2.2) - (idx % 4) * 14,
          vx: ((idx % 5) - 2) * 32,
          vy: 20 + (idx % 3) * 18,
        };
      });
    };

    let balls = makeBalls();
    let pointer = { x: -9999, y: -9999, active: false };
    let dragged = null;
    let dragOffset = { x: 0, y: 0 };
    let lastDragPos = { x: 0, y: 0, t: performance.now() };
    let visible = false;

    const getLocalPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onPointerDown = (e) => {
      const p = getLocalPos(e);
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        const dx = p.x - b.x;
        const dy = p.y - b.y;
        if (dx * dx + dy * dy <= b.r * b.r) {
          dragged = b;
          dragOffset = { x: dx, y: dy };
          lastDragPos = { x: b.x, y: b.y, t: performance.now() };
          canvas.setPointerCapture?.(e.pointerId);
          break;
        }
      }
    };

    const onPointerMove = (e) => {
      const p = getLocalPos(e);
      pointer = { x: p.x, y: p.y, active: true };
      if (dragged) {
        const now = performance.now();
        const dt = Math.max(0.008, (now - lastDragPos.t) / 1000);
        const nx = Math.max(dragged.r, Math.min(width - dragged.r, p.x - dragOffset.x));
        const ny = Math.max(dragged.r, Math.min(height - dragged.r, p.y - dragOffset.y));
        dragged.vx = Math.max(-1400, Math.min(1400, (nx - dragged.x) / dt));
        dragged.vy = Math.max(-1400, Math.min(1400, (ny - dragged.y) / dt));
        dragged.x = nx;
        dragged.y = ny;
        lastDragPos = { x: nx, y: ny, t: now };
      }
    };

    const onPointerUp = (e) => {
      if (dragged) {
        canvas.releasePointerCapture?.(e.pointerId);
        dragged = null;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
      dragged = null;
    };

    const onReset = () => {
      balls = makeBalls();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('skills-physics-reset', onReset);

    const ro = new ResizeObserver(() => {
      setCanvasSize();
      for (const b of balls) {
        b.x = Math.max(b.r, Math.min(width - b.r, b.x));
        b.y = Math.min(height - b.r, b.y);
      }
    });
    ro.observe(arena);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.05 }
    );
    io.observe(section);

    // Fixed-60Hz accumulator + 6-iteration circle-circle collision solver
    const FIXED_DT = 1 / 60;
    const GRAVITY = 860;
    const RESTITUTION = 0.66;
    const DAMPING = 0.996;
    let accum = 0;
    let lastTime = performance.now();
    let rafId = null;

    const stepPhysics = () => {
      for (const b of balls) {
        if (b === dragged) continue;
        b.vy += GRAVITY * FIXED_DT;
        b.vx *= DAMPING;
        b.vy *= DAMPING;

        // Cursor repulsion field
        if (pointer.active) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          const repulseR = b.r + 74;
          if (distSq > 0.1 && distSq < repulseR * repulseR) {
            const dist = Math.sqrt(distSq);
            const force = ((repulseR - dist) / repulseR) * 42;
            b.vx += (dx / dist) * force;
            b.vy += (dy / dist) * force;
          }
        }

        b.x += b.vx * FIXED_DT;
        b.y += b.vy * FIXED_DT;

        // Walls & Floor
        if (b.x - b.r < 4) {
          b.x = b.r + 4;
          b.vx = Math.abs(b.vx) * RESTITUTION;
        } else if (b.x + b.r > width - 4) {
          b.x = width - b.r - 4;
          b.vx = -Math.abs(b.vx) * RESTITUTION;
        }
        if (b.y + b.r > height - 6) {
          b.y = height - b.r - 6;
          b.vy = -Math.abs(b.vy) * RESTITUTION;
          b.vx *= 0.96;
        }
        if (b.y - b.r < -height * 0.4) {
          b.y = -height * 0.4 + b.r;
        }
      }

      // 6-iteration circle-circle impulse solver
      for (let iter = 0; iter < 6; iter++) {
        for (let i = 0; i < balls.length; i++) {
          for (let j = i + 1; j < balls.length; j++) {
            const a = balls[i];
            const b = balls[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minDist = a.r + b.r + 4;
            const distSq = dx * dx + dy * dy;
            if (distSq < minDist * minDist) {
              const dist = Math.max(0.01, Math.sqrt(distSq));
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = minDist - dist;

              if (a === dragged) {
                b.x += nx * overlap;
                b.y += ny * overlap;
              } else if (b === dragged) {
                a.x -= nx * overlap;
                a.y -= ny * overlap;
              } else {
                a.x -= nx * overlap * 0.5;
                a.y -= ny * overlap * 0.5;
                b.x += nx * overlap * 0.5;
                b.y += ny * overlap * 0.5;
              }

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongNormal = rvx * nx + rvy * ny;
              if (velAlongNormal < 0) {
                const jImpulse = -(1 + RESTITUTION) * velAlongNormal * 0.5;
                if (a !== dragged) {
                  a.vx -= jImpulse * nx;
                  a.vy -= jImpulse * ny;
                }
                if (b !== dragged) {
                  b.vx += jImpulse * nx;
                  b.vy += jImpulse * ny;
                }
              }
            }
          }
        }
      }
    };

    const draw = () => {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      for (const b of balls) {
        const tone = TONE_STYLES[b.tone] || TONE_STYLES.white;
        ctx.save();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);

        // Glossy sphere gradient inside strict palette
        const grad = ctx.createRadialGradient(
          b.x - b.r * 0.3,
          b.y - b.r * 0.35,
          b.r * 0.1,
          b.x,
          b.y,
          b.r
        );
        if (b.tone === 'black') {
          grad.addColorStop(0, '#272a36');
          grad.addColorStop(0.65, '#0a0b0f');
          grad.addColorStop(1, '#07080c');
        } else if (b.tone === 'blue') {
          grad.addColorStop(0, '#a3c4f1');
          grad.addColorStop(0.6, '#84afe5');
          grad.addColorStop(1, '#4f88d8');
        } else {
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(1, '#f4f4f2');
        }

        ctx.fillStyle = grad;
        ctx.shadowColor = 'rgba(10, 11, 15, 0.12)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
        ctx.fill();

        ctx.shadowColor = 'transparent';
        ctx.lineWidth = b.tone === 'white' ? 1.25 : 1;
        ctx.strokeStyle = tone.stroke;
        ctx.stroke();

        // Skill Label in Inter Tight 500
        ctx.fillStyle = tone.text;
        const fontSize = Math.max(11, Math.min(15, Math.round(b.r * 0.27)));
        ctx.font = `500 ${fontSize}px "Inter Tight Variable", "Inter Tight", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.label, b.x, b.y);
        ctx.restore();
      }
      ctx.restore();
    };

    const tick = (now) => {
      const elapsed = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (visible) {
        accum += elapsed;
        while (accum >= FIXED_DT) {
          stepPhysics();
          accum -= FIXED_DT;
        }
        draw();
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('skills-physics-reset', onReset);
    };
  }, []);

  return (
    <section
      id="skills"
      ref={sectionRef}
      data-scene-section="true"
      className="relative bg-white text-ink pt-16 pb-16 md:pt-24 md:pb-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-14">
        {/* Top Editorial Bar */}
        <div className="flex flex-wrap items-end justify-between gap-5 pb-8 border-b border-ink/10">
          <div>
            <div className="mb-2 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-blazer-deep">
              <span className="h-2 w-2 rounded-full bg-blazer-deep" aria-hidden="true" />
              <DecryptedText text="05 / CAPABILITIES" />
            </div>
            <h2 className="font-serif text-[clamp(2.3rem,4.6vw,4.1rem)] font-normal leading-[1.04] tracking-tight text-ink">
              The stack, <em className="italic text-blazer-deep">in your hands</em>.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ShineBorder borderRadius={999} colors={['#2f66b8', '#84afe5', '#0a0b0f']}>
              <div className="whitespace-nowrap rounded-full bg-paper px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink">
                Drag, throw, or sweep
              </div>
            </ShineBorder>
            {!prefersReduced && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset skill physics balls"
                className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full border border-ink/20 bg-white px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-blazer-deep hover:text-blazer-deep"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Drop again</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive Canvas Physics Arena */}
        {!prefersReduced ? (
          <div
            ref={arenaRef}
            className="relative mt-6 h-[56vh] min-h-[430px] max-h-[620px] w-full overflow-hidden rounded-3xl border border-ink/10 bg-gradient-to-b from-paper to-white cursor-grab active:cursor-grabbing"
          >
            <canvas ref={canvasRef} className="block h-full w-full touch-none" />
          </div>
        ) : (
          /* Reduced Motion Fallback: Clean 3-Tone Static Badge Grid */
          <div className="mt-8 flex flex-wrap gap-3">
            {SKILLS.map((sk) => {
              const cls =
                sk.tone === 'black'
                  ? 'bg-ink text-white border-ink'
                  : sk.tone === 'blue'
                  ? 'bg-blazer text-ink border-blazer-mid'
                  : 'bg-white text-ink border-ink/20';
              return (
                <span
                  key={sk.label}
                  className={`rounded-full border px-5 py-2.5 font-sans text-sm font-medium ${cls}`}
                >
                  {sk.label}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

import { useEffect, useRef } from 'react';
import { cn } from '../../lib/utils';

const UNICORN_SDK_URL =
  'https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v2.6.1/dist/unicornStudio.umd.js';

const VERT_SHADER = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAG_SHADER = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_intensity;
out vec4 outColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(1.0, u_resolution.y);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0);

  float t = u_time * 0.14;
  float q = fbm(p * 1.45 + vec2(t, -t * 0.6));
  float r = fbm(p * 1.85 + q + vec2(-t * 0.4, t * 0.5));

  // Strictly obsidian base + blazer-blue chromatic layers
  vec3 baseObsidian = vec3(0.027, 0.031, 0.047); // #07080c
  vec3 deepBlazer   = vec3(0.184, 0.400, 0.722); // #2f66b8
  vec3 midBlazer    = vec3(0.310, 0.533, 0.847); // #4f88d8
  vec3 mainBlazer   = vec3(0.518, 0.686, 0.898); // #84afe5

  float aura = smoothstep(1.25, 0.05, length(p - vec2(0.16, 0.08)));
  float flow = smoothstep(0.28, 0.85, r);
  float pointerGlow = exp(-length(p - m) * 2.8) * 0.35;

  vec3 col = baseObsidian;
  col += deepBlazer * aura * (0.28 + 0.35 * flow) * u_intensity;
  col += midBlazer * smoothstep(0.52, 0.92, r) * aura * 0.24 * u_intensity;
  col += mainBlazer * pointerGlow * u_intensity;

  // Subtle film grain without leaving palette
  float grain = (hash(uv * u_resolution + fract(u_time) * 19.3) - 0.5) * 0.018;
  col += grain;

  outColor = vec4(col, 1.0);
}`;

let sdkLoadPromise = null;
function loadUnicornSdk() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.UnicornStudio) return Promise.resolve(window.UnicornStudio);
  if (!sdkLoadPromise) {
    sdkLoadPromise = new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = UNICORN_SDK_URL;
      script.async = true;
      script.onload = () => resolve(window.UnicornStudio || null);
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    });
  }
  return sdkLoadPromise;
}

/**
 * UnicornStudio Scene component:
 * - Uses official UnicornStudio.addScene() when a Unicorn projectId or jsonFilePath is supplied.
 * - Defaults to a zero-network-latency WebGL2 GLSL shader canvas strictly locked to the obsidian + blazer-blue palette.
 * - Pauses rendering automatically when off-screen via IntersectionObserver.
 */
export function UnicornScene({
  projectId,
  filePath,
  intensity = 0.85,
  className,
  id = 'unicorn-ambient-stage',
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let destroyed = false;
    let usScene = null;
    let rafId = null;
    let glCanvas = null;

    if (projectId || filePath) {
      loadUnicornSdk().then((US) => {
        if (destroyed || !US || typeof US.addScene !== 'function') return;
        US.addScene({
          element: el,
          ...(projectId ? { projectId } : { filePath }),
          scale: 1,
          dpi: 1.5,
          fps: prefersReduced ? 10 : 60,
          lazyLoad: true,
        })
          .then((scene) => {
            if (destroyed) {
              scene?.destroy?.();
              return;
            }
            usScene = scene;
          })
          .catch(() => {});
      });

      return () => {
        destroyed = true;
        usScene?.destroy?.();
      };
    }

    // Native WebGL2 ambient shader stage styled in strict #07080c + #84afe5 palette
    glCanvas = document.createElement('canvas');
    glCanvas.style.width = '100%';
    glCanvas.style.height = '100%';
    glCanvas.style.display = 'block';
    glCanvas.setAttribute('aria-hidden', 'true');
    el.appendChild(glCanvas);

    const gl = glCanvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'low-power',
    });

    if (!gl) {
      return () => {
        glCanvas?.remove();
      };
    }

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SHADER);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uRes = gl.getUniformLocation(prog, 'u_resolution');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');
    const uInt = gl.getUniformLocation(prog, 'u_intensity');

    let width = 1;
    let height = 1;
    const mouse = { x: 0.56, y: 0.45, tx: 0.56, ty: 0.45 };
    let visible = true;

    const resize = () => {
      if (!el || destroyed) return;
      const rect = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width * dpr));
      height = Math.max(1, Math.floor(rect.height * dpr));
      glCanvas.width = width;
      glCanvas.height = height;
      gl.viewport(0, 0, width, height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const onPointer = (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouse.tx = (e.clientX - rect.left) / rect.width;
      mouse.ty = 1.0 - (e.clientY - rect.top) / rect.height;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(el);

    const start = performance.now();
    const renderFrame = (now) => {
      if (destroyed) return;
      if (visible) {
        mouse.x += (mouse.tx - mouse.x) * 0.04;
        mouse.y += (mouse.ty - mouse.y) * 0.04;
        const elapsed = prefersReduced ? 4.0 : (now - start) * 0.001;
        gl.useProgram(prog);
        gl.uniform1f(uTime, elapsed);
        gl.uniform2f(uRes, width, height);
        gl.uniform2f(uMouse, mouse.x, mouse.y);
        gl.uniform1f(uInt, intensity);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      glCanvas.remove();
    };
  }, [projectId, filePath, intensity]);

  return (
    <div
      ref={containerRef}
      id={id}
      data-unicorn-studio="true"
      className={cn('pointer-events-none absolute inset-0 h-full w-full overflow-hidden', className)}
      aria-hidden="true"
    />
  );
}

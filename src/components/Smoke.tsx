"use client";

import { useEffect, useRef } from "react";

/**
 * Cursor smoke: a small GPU fluid simulation (WebGL2). Moving the pointer over the hero pushes the air
 * and lets out pale, airy colour that curls into soft swirls behind the cursor and thins away.
 * Runs only while there is smoke on screen; does nothing without WebGL2, on touch or with reduced motion.
 */

const SIM = 96; // velocity grid (short side)
const DYE = 448; // colour grid (short side)
const PRESSURE_STEPS = 12;
const CURL = 28; // how strongly it swirls
const VEL_FADE = 0.35;
const DYE_FADE = 0.55;
const RADIUS = 0.0024;
const FORCE = 3200;

// steel and sand tints from the Nordic Calm palette: deeper on white so the swirls have shape
const PALETTE: [number, number, number][] = [
  [0.25, 0.47, 0.63], // steel
  [0.76, 0.6, 0.38], // sand
  [0.37, 0.6, 0.74], // sky steel
  [0.66, 0.49, 0.3], // deep sand
];

const VERT = `#version 300 es
in vec2 aPos;
uniform vec2 texel;
out vec2 vUv, vL, vR, vT, vB;
void main() {
  vUv = aPos * .5 + .5;
  vL = vUv - vec2(texel.x, 0.); vR = vUv + vec2(texel.x, 0.);
  vT = vUv + vec2(0., texel.y); vB = vUv - vec2(0., texel.y);
  gl_Position = vec4(aPos, 0., 1.);
}`;

const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUv, vL, vR, vT, vB;
out vec4 o;
`;

const FRAG = {
  splat: `${HEAD}
uniform sampler2D uTarget; uniform float aspect, radius; uniform vec3 color; uniform vec2 point;
void main() {
  vec2 p = vUv - point; p.x *= aspect;
  o = vec4(texture(uTarget, vUv).xyz + exp(-dot(p, p) / radius) * color, 1.);
}`,
  advect: `${HEAD}
uniform sampler2D uVelocity, uSource; uniform vec2 simTexel; uniform float dt, fade;
void main() {
  vec2 c = vUv - dt * texture(uVelocity, vUv).xy * simTexel;
  o = texture(uSource, c) / (1. + fade * dt);
}`,
  divergence: `${HEAD}
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).x, R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y, B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.) L = -C.x; if (vR.x > 1.) R = -C.x;
  if (vT.y > 1.) T = -C.y; if (vB.y < 0.) B = -C.y;
  o = vec4(.5 * (R - L + T - B), 0., 0., 1.);
}`,
  curl: `${HEAD}
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).y, R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x, B = texture(uVelocity, vB).x;
  o = vec4(.5 * (R - L - T + B), 0., 0., 1.);
}`,
  vorticity: `${HEAD}
uniform sampler2D uVelocity, uCurl; uniform float curl, dt;
void main() {
  float L = texture(uCurl, vL).x, R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x, B = texture(uCurl, vB).x, C = texture(uCurl, vUv).x;
  vec2 f = .5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  f = f / (length(f) + 1e-4) * curl * C; f.y *= -1.;
  o = vec4(clamp(texture(uVelocity, vUv).xy + f * dt, -1000., 1000.), 0., 1.);
}`,
  pressure: `${HEAD}
uniform sampler2D uPressure, uDivergence;
void main() {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  o = vec4((L + R + B + T - texture(uDivergence, vUv).x) * .25, 0., 0., 1.);
}`,
  gradient: `${HEAD}
uniform sampler2D uPressure, uVelocity;
void main() {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  o = vec4(texture(uVelocity, vUv).xy - vec2(R - L, T - B), 0., 1.);
}`,
  scale: `${HEAD}
uniform sampler2D uTexture; uniform float value;
void main() { o = value * texture(uTexture, vUv); }`,
  // dye → translucent mist: hue from the dye, opacity from its density (premultiplied)
  display: `${HEAD}
uniform sampler2D uTexture; uniform float strength, maxAlpha;
void main() {
  vec3 c = texture(uTexture, vUv).rgb;
  float m = max(c.r, max(c.g, c.b));
  float a = smoothstep(0., 1., clamp(m * strength, 0., 1.)) * maxAlpha;
  o = vec4(c / max(m, 1e-4) * a, a);
}`,
};

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation> };
type FBO = { tex: WebGLTexture; fb: WebGLFramebuffer; w: number; h: number };
type Double = { read: FBO; write: FBO; swap(): void; w: number; h: number };

export default function Smoke() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const host = canvas.parentElement!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(pointer: fine)").matches) return;
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!gl || !gl.getExtension("EXT_color_buffer_float")) return;

    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const vs = shader(gl.VERTEX_SHADER, VERT);
    const prog = (src: string): Prog => {
      const p = gl.createProgram()!;
      gl.attachShader(p, vs);
      gl.attachShader(p, shader(gl.FRAGMENT_SHADER, src));
      gl.bindAttribLocation(p, 0, "aPos");
      gl.linkProgram(p);
      const u: Prog["u"] = {};
      const n = (gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number) || 0;
      for (let i = 0; i < n; i++) {
        const name = gl.getActiveUniform(p, i)!.name;
        u[name] = gl.getUniformLocation(p, name)!;
      }
      return { p, u };
    };
    const P = Object.fromEntries(Object.entries(FRAG).map(([k, src]) => [k, prog(src)])) as Record<keyof typeof FRAG, Prog>;
    if (Object.values(P).some((pr) => !gl.getProgramParameter(pr.p, gl.LINK_STATUS))) return;

    // one full-screen quad
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    const fbo = (w: number, h: number): FBO => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      const fb = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fb, w, h };
    };
    const double = (w: number, h: number): Double => {
      const d: Double = {
        read: fbo(w, h),
        write: fbo(w, h),
        w,
        h,
        swap() {
          [d.read, d.write] = [d.write, d.read];
        },
      };
      return d;
    };
    const drop = (f?: FBO) => {
      if (!f) return;
      gl.deleteTexture(f.tex);
      gl.deleteFramebuffer(f.fb);
    };

    const blit = (target: FBO | null) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
      gl.viewport(0, 0, target ? target.w : canvas.width, target ? target.h : canvas.height);
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };
    let unit = 0;
    const bind = (loc: WebGLUniformLocation, f: FBO) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, f.tex);
      gl.uniform1i(loc, unit++);
    };
    const prep = (pr: Prog, grid: { w: number; h: number }) => {
      gl.useProgram(pr.p);
      unit = 0;
      gl.uniform2f(pr.u.texel, 1 / grid.w, 1 / grid.h);
      return pr.u;
    };

    let vel: Double | undefined, dye: Double | undefined, pres: Double | undefined, div: FBO | undefined, curl: FBO | undefined;
    let aspect = 1;
    const size = (short: number) => (aspect >= 1 ? [Math.round(short * aspect), short] : [short, Math.round(short / aspect)]);
    const resize = () => {
      const r = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1);
      canvas.width = Math.max(1, Math.floor(r.width * dpr));
      canvas.height = Math.max(1, Math.floor(r.height * dpr));
      aspect = r.width / Math.max(1, r.height);
      for (const d of [vel, dye, pres]) if (d) { drop(d.read); drop(d.write); }
      drop(div);
      drop(curl);
      const [sw, sh] = size(SIM);
      const [dw, dh] = size(DYE);
      vel = double(sw, sh);
      dye = double(dw, dh);
      pres = double(sw, sh);
      div = fbo(sw, sh);
      curl = fbo(sw, sh);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const splat = (x: number, y: number, dx: number, dy: number, color: [number, number, number]) => {
      const r = RADIUS * Math.max(1, aspect);
      let u = prep(P.splat, vel!);
      bind(u.uTarget, vel!.read);
      gl.uniform1f(u.aspect, aspect);
      gl.uniform2f(u.point, x, y);
      gl.uniform3f(u.color, dx, dy, 0);
      gl.uniform1f(u.radius, r);
      blit(vel!.write);
      vel!.swap();
      u = prep(P.splat, dye!);
      bind(u.uTarget, dye!.read);
      gl.uniform1f(u.aspect, aspect);
      gl.uniform2f(u.point, x, y);
      gl.uniform3f(u.color, color[0], color[1], color[2]);
      gl.uniform1f(u.radius, r * 1.6);
      blit(dye!.write);
      dye!.swap();
    };

    const step = (dt: number) => {
      const V = vel!, D = dye!, Pr = pres!;
      let u = prep(P.curl, V);
      bind(u.uVelocity, V.read);
      blit(curl!);

      u = prep(P.vorticity, V);
      bind(u.uVelocity, V.read);
      bind(u.uCurl, curl!);
      gl.uniform1f(u.curl, CURL);
      gl.uniform1f(u.dt, dt);
      blit(V.write);
      V.swap();

      u = prep(P.divergence, V);
      bind(u.uVelocity, V.read);
      blit(div!);

      u = prep(P.scale, Pr);
      bind(u.uTexture, Pr.read);
      gl.uniform1f(u.value, 0.8);
      blit(Pr.write);
      Pr.swap();

      u = prep(P.pressure, Pr);
      bind(u.uDivergence, div!);
      const pUnit = unit;
      for (let i = 0; i < PRESSURE_STEPS; i++) {
        gl.activeTexture(gl.TEXTURE0 + pUnit);
        gl.bindTexture(gl.TEXTURE_2D, Pr.read.tex);
        gl.uniform1i(u.uPressure, pUnit);
        blit(Pr.write);
        Pr.swap();
      }

      u = prep(P.gradient, V);
      bind(u.uPressure, Pr.read);
      bind(u.uVelocity, V.read);
      blit(V.write);
      V.swap();

      u = prep(P.advect, V);
      gl.uniform2f(u.simTexel, 1 / V.w, 1 / V.h);
      bind(u.uVelocity, V.read);
      bind(u.uSource, V.read);
      gl.uniform1f(u.dt, dt);
      gl.uniform1f(u.fade, VEL_FADE);
      blit(V.write);
      V.swap();

      u = prep(P.advect, D);
      gl.uniform2f(u.simTexel, 1 / V.w, 1 / V.h);
      bind(u.uVelocity, V.read);
      bind(u.uSource, D.read);
      gl.uniform1f(u.dt, dt);
      gl.uniform1f(u.fade, DYE_FADE);
      blit(D.write);
      D.swap();
    };

    const render = () => {
      const dark = document.documentElement.dataset.theme !== "light";
      const u = prep(P.display, dye!);
      bind(u.uTexture, dye!.read);
      gl.uniform1f(u.strength, dark ? 2.2 : 2.6);
      gl.uniform1f(u.maxAlpha, dark ? 0.5 : 0.72);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };

    // pointer → splats; the colour drifts slowly through the palette
    let px = -1, py = -1, hue = Math.random() * PALETTE.length;
    let raf = 0, running = false, last = 0, idleUntil = 0;
    const tint = (): [number, number, number] => {
      hue = (hue + 0.015) % PALETTE.length;
      const i = Math.floor(hue), f = hue - i;
      const a = PALETTE[i], b = PALETTE[(i + 1) % PALETTE.length];
      const k = 0.075;
      return [(a[0] + (b[0] - a[0]) * f) * k, (a[1] + (b[1] - a[1]) * f) * k, (a[2] + (b[2] - a[2]) * f) * k];
    };
    const pending: [number, number, number, number][] = [];

    const clearAll = () => {
      for (const d of [dye!, vel!, pres!]) {
        for (const f of [d.read, d.write]) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, f.fb);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
        }
      }
    };
    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
      last = now;
      while (pending.length) {
        const [x, y, dx, dy] = pending.shift()!;
        splat(x, y, dx * FORCE, dy * FORCE, tint());
      }
      step(dt);
      render();
      if (now < idleUntil) raf = requestAnimationFrame(frame);
      else {
        // fully faded by now: reset so the next stir starts from still air
        running = false;
        clearAll();
        render();
      }
    };
    const kick = () => {
      idleUntil = performance.now() + 5000;
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = 1 - (e.clientY - r.top) / r.height;
      if (y < 0 || y > 1) return;
      if (px >= 0) {
        const dx = x - px, dy = y - py;
        if (Math.abs(dx) + Math.abs(dy) > 0.0004) {
          pending.push([x, y, dx * aspect, dy]);
          if (pending.length > 24) pending.shift();
          kick();
        }
      }
      px = x;
      py = y;
    };
    const leave = () => (px = -1);
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}

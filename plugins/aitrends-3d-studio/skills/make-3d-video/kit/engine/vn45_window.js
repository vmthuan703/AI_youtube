// engine/vn45_window.js — 4.5.0 (for "Mẹ dọa" tập 2): seeing one place from inside another, and changing the picture's temperature.
//
//   offscreen(stB, { back: stA, mode, still })   (back: the shot's own stage, re-activated after B renders)      render a second stage (its own set, people, camera) into a texture every frame.
//        mode 'scene'  : no tone mapping / lens (the texture goes INTO stage A's 3D scene, A's film pass grades it once) — W1
//        mode 'display': the finished picture (A's panels draw it on top of A's finished picture) — split frames, insets
//        still: true    renders once (first update) and keeps the picture (cheap; a 3rd room in scene 9)
//        api: { texture, update(t) }  — call update(t) in A's draw() AFTER posing stage B's people and camera.
//   waterWindow(stA, src, o)              W1 "cửa sổ nước": the mouth of a chum / chậu / bát seen from under the water; the other
//        place shows through it, wobbling with the ripples; the vessel's rim rings it. Tèo is under it (stage A = pond bottom).
//        o: { at:[x,y,z] centre (y = the surface), r: 0.5, kind: 'chum'|'chau'|'bat', tint, tintK, beans: 0..1, rim, edge, turn (radians: which way is up) }
//        update(t, { open 0..1 (iris in), ripple 0..2, wob, rings: [[u, v, t0]] extra rings, k (brightness) })
//   panels(stA)                           split frames and small insets (up to 4): flat cards held in front of A's camera; src = offscreen(B, { mode: 'scene' }).
//        set(i, { src, rect:[x, y, w, h] (0..1, origin bottom-left), alpha, border (px), borderColor, round (px), crop:[x, y, w, h], warm }),
//        hide(i). Split side-by-side: set(0, { src: B, rect: [0.5, 0, 0.5, 1], border: 6 }).
//   toneShift(stA, o)                     warm ↔ cold grade inside one shot.  o: { from: 'warm'|'cold'|'none', to: 'cold'|'warm'|'none' }
//        update({ k 0..1, wipe: 'all'|'up'|'down'|'radial', at: [u, v] (radial centre, screen 0..1) | Vector3 (world, follows), soft })
//        'up'   = the cold climbs from the bottom of the frame (scene 5: "lạnh bò từ ngón chân lên gáy")
//        'radial' = warmth spreads from the point of touch (scene 20, 48)
//   fadeSpots(stA)                        white blur that eats part of the picture (a face forgotten, scene 31; memory fragments, 59)
//        set(i, { at: [u, v] | Vector3, r: 0.12 (screen height units), k 0..1 }), up to 3
//   toScreen(st, v3) → [u, v]             a world point on screen (0..1, origin bottom-left)
// Order of passes on A: film → lens → toneShift → fadeSpots. Panels are cards in A's scene (graded by A's film look; call update(t) in draw).
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { renderer } from './kit3d.js';
import { E } from './core.js';

const C = (c) => new THREE.Color(c);
const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const outIndex = (st) => st.composer.passes.findIndex(p => p.isOutputPass || p.constructor.name === 'OutputPass');

export function toScreen(st, v) { const p = (v.isVector3 ? v.clone() : new THREE.Vector3(...v)); st.camera.updateMatrixWorld(); p.project(st.camera); return [p.x * 0.5 + 0.5, p.y * 0.5 + 0.5]; }

// ------------------------------------------------------------------ offscreen
// B is drawn straight from its scene + camera into a target of its own (not through B's composer: composer targets are
// shared state and gave back stage A's picture). stB.render() still runs, so the ink people and face light are prepared.
export function offscreen(stB, o = {}) {
  const mode = o.mode || 'scene', comp = stB.composer; let done = false, rt, rt2, out;
  const api = { stage: stB, texture: null, mode,
    update(t = 0) {
      if (o.still && done) return api;
      const rr = comp.renderer || renderer(), sz = rr.getDrawingBufferSize(new THREE.Vector2()), w = Math.round(sz.x * (o.scale ?? 1)), h = Math.round(sz.y * (o.scale ?? 1));
      if (!rt || rt.width !== w || rt.height !== h) { rt?.dispose(); rt2?.dispose();
        rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: o.msaa ?? 4 });
        if (mode === 'display') { rt2 = new THREE.WebGLRenderTarget(w, h); out = out || new OutputPass(); } }
      stB.activate?.(); stB.tick?.(t);
      const r0 = comp.render, prev = rr.getRenderTarget();
      comp.render = () => { rr.setRenderTarget(rt); rr.clear(); rr.render(stB.scene, stB.camera); rr.setRenderTarget(prev); };
      try { stB.render(); } finally { comp.render = r0; }
      if (mode === 'display') { out.renderToScreen = false; out.render(rr, rt2, rt); rr.setRenderTarget(prev); }
      api.target = mode === 'display' ? rt2 : rt; api.texture = api.target.texture; done = true;
      o.back?.activate?.();   // give stage A back its rim + mood
      return api;
    } };
  return api;
}

// ------------------------------------------------------------------ W1 water window
const RIM = { chum: { c: '#4a2a1c', c2: '#7a4a30', w: 0.22, gloss: 0.5 }, chau: { c: '#9aa2a8', c2: '#dfe4e8', w: 0.1, gloss: 0.9 }, bat: { c: '#efece2', c2: '#3a5aa8', w: 0.12, gloss: 0.7, band: 1 } };
export function waterWindow(stA, src, o = {}) {
  const kind = RIM[o.kind] ? o.kind : 'chum', R = RIM[kind], r = o.r ?? 0.5, rimW = o.rim ?? R.w, outer = r * (1 + rimW);
  const u = { map: { value: null }, t: { value: 0 }, open: { value: 1 }, ripple: { value: 1 }, wob: { value: o.wob ?? 1 }, k: { value: 1 }, turn: { value: o.turn ?? 0 }, rimW: { value: rimW }, aspect: { value: E.W / E.H },
    rimC: { value: C(R.c) }, rimC2: { value: C(R.c2) }, gloss: { value: R.gloss }, band: { value: R.band || 0 }, tint: { value: C(o.tint || (kind === 'bat' ? '#c8c060' : kind === 'chum' ? '#6a7a5a' : '#8a9488')) },
    tintK: { value: o.tintK ?? (kind === 'bat' ? 0.35 : 0.18) }, beans: { value: o.beans ?? (kind === 'bat' ? 1 : 0) }, edge: { value: o.edge ?? 0.22 },
    rings: { value: Array.from({ length: 4 }, () => new THREE.Vector3(0, 0, -99)) } };
  const geo = new THREE.CircleGeometry(outer, 96); geo.rotateX(Math.PI / 2);   // faces down: seen from under the water
  const mat = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D map; uniform float t, open, ripple, wob, k, turn, rimW, aspect, gloss, band, tintK, beans, edge; uniform vec3 rimC, rimC2, tint; uniform vec3 rings[4]; varying vec2 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
        float R = ${r.toFixed(4)}, d = length(vP), a = atan(vP.y, vP.x);
        float wr = R * (1.0 + wob * (0.018 * sin(a * 5.0 + t * 1.7) + 0.012 * sin(a * 9.0 - t * 2.3)));   // the mouth's edge wobbles with the ripples
        float hole = wr * mix(0.02, 1.0, open);
        vec2 q = vP / R; q = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * q;   // -1..1 inside the mouth; o.turn rotates the picture
        // ripples: slow swell + rings
        vec2 off = ripple * vec2(0.012 * sin(q.y * 9.0 + t * 2.1) + 0.008 * sin((q.x + q.y) * 15.0 - t * 3.0), 0.012 * sin(q.x * 8.0 - t * 1.8));
        for (int i = 0; i < 4; i++) { float age = t - rings[i].z; if (age < 0.0 || age > 3.0) continue; float rr = length(q - rings[i].xy), wv = sin((rr - age * 0.45) * 40.0) * exp(-abs(rr - age * 0.45) * 14.0) * (1.0 - age / 3.0); off += normalize(q - rings[i].xy + 1e-4) * wv * 0.02; }
        // Snell window: the picture squeezes toward the edge, and the edge turns into a dark green mirror
        float e = smoothstep(1.0 - edge, 1.0, d / max(hole, 1e-4));
        vec2 uv = 0.5 + 0.5 * vec2(q.x / aspect * min(aspect, 1.0), q.y) * (1.0 - 0.18 * e) + off;
        vec3 col = texture2D(map, clamp(uv, 0.001, 0.999)).rgb * k;
        col = mix(col, col * tint * 1.6, tintK);
        if (beans > 0.0) { vec2 g = q * 7.0 + vec2(0.0, sin(t * 0.6) * 0.3); vec2 id = floor(g), f = fract(g) - 0.5; float hv = h(id); float bob = 0.5 + 0.5 * sin(t * (0.6 + hv) + hv * 6.28); float b = smoothstep(0.18, 0.12, length(f + vec2(0.0, (bob - 0.5) * 0.3))) * step(0.55, hv) * beans * bob; col = mix(col, vec3(0.55, 0.5, 0.18), b * 0.7); }
        col = mix(col, vec3(0.08, 0.12, 0.08), e * 0.75);
        float inside = 1.0 - smoothstep(hole - 0.006, hole + 0.004, d);
        // the vessel's rim, seen from below: a dark ring (chum) / bright metal (chậu) / white porcelain with a blue band (bát)
        float rimIn = smoothstep(hole - 0.004, hole + 0.006, d), rimOut = 1.0 - smoothstep(wr * (1.0 + rimW) - 0.01, wr * (1.0 + rimW), d);
        float rv = (d - hole) / max(wr * rimW, 1e-4); vec3 rc = mix(rimC, rimC2, (band > 0.5 ? smoothstep(0.35, 0.45, rv) * (1.0 - smoothstep(0.6, 0.7, rv)) : 0.3 + 0.7 * gloss * pow(max(0.0, sin(a * 2.0 + 0.6)), 6.0)));
        rc *= 0.55 + 0.45 * open;
        vec3 outc = mix(rc, col, inside); float alpha = max(inside, rimIn * rimOut * open);
        gl_FragColor = vec4(outc, alpha);
      }` });
  const m = new THREE.Mesh(geo, mat); const at = o.at || [0, 2.4, 0]; m.position.set(at[0], at[1] - 0.005, at[2]); m.renderOrder = 4; m.userData.dynamic = true; m.userData.noDepth = true; m.frustumCulled = false; stA.add(m);
  let ri = 0; m.ring = (uu, vv, t0) => { u.rings.value[ri++ % 4].set(uu, vv, t0); return m; };
  m.update = (t = 0, q = {}) => { if (src?.update) { src.update(t); u.map.value = src.texture; } else if (src?.isTexture) u.map.value = src;
    u.t.value = t; u.open.value = q.open ?? 1; u.ripple.value = q.ripple ?? 1; if (q.wob != null) u.wob.value = q.wob; if (q.turn != null) u.turn.value = q.turn; u.k.value = q.k ?? 1; u.aspect.value = E.W / E.H;
    (q.rings || []).forEach(([a, b, t0]) => m.ring(a, b, t0)); return m; };
  m.kind = kind; m.r = r; return m;
}

// ------------------------------------------------------------------ passes on A
function addPass(st, pass, order) {
  pass.userData = { order }; const ps = st.composer.passes; let at = ps.length;
  for (let i = 0; i < ps.length; i++) if (ps[i].userData?.order != null && ps[i].userData.order > order) { at = i; break; }
  st.composer.insertPass(pass, at); return pass;
}
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
const GRADE = `
  vec3 sat(vec3 c, float s){ float l = dot(c, vec3(0.299, 0.587, 0.114)); return mix(vec3(l), c, s); }
  vec3 warmG(vec3 c){ c = sat(c, 1.1) * vec3(1.08, 1.0, 0.84) + vec3(0.035, 0.018, 0.0); return c; }
  vec3 coldG(vec3 c){ float l = dot(c, vec3(0.299, 0.587, 0.114)); c = sat(c, 0.5) * vec3(0.8, 0.95, 1.06) * 0.9; c += vec3(0.0, 0.025, 0.04) * (1.0 - l); return c; }
  vec3 G(vec3 c, int m){ return m == 1 ? warmG(c) : m == 2 ? coldG(c) : c; }`;
const MODE = { none: 0, warm: 1, cold: 2 };

export function toneShift(st, o = {}) {
  const u = { tDiffuse: { value: null }, k: { value: 0 }, from: { value: MODE[o.from || 'warm'] ?? 1 }, to: { value: MODE[o.to || 'cold'] ?? 2 }, wipe: { value: 0 }, at: { value: new THREE.Vector2(0.5, 0.5) }, soft: { value: 0.12 }, aspect: { value: E.W / E.H } };
  const pass = addPass(st, new ShaderPass({ uniforms: u, vertexShader: VS, fragmentShader: `uniform sampler2D tDiffuse; uniform float k, soft, aspect; uniform int from, to, wipe; uniform vec2 at; varying vec2 vUv; ${GRADE}
    void main(){ vec4 c = texture2D(tDiffuse, vUv); float a = k;
      if (wipe == 1 || wipe == 2) { float y = wipe == 1 ? vUv.y : 1.0 - vUv.y; float f = k * (1.0 + 2.0 * soft) - soft; a = 1.0 - smoothstep(f - soft, f + soft, y); }
      else if (wipe == 3) { float d = length((vUv - at) * vec2(aspect, 1.0)) / (aspect + 0.2); float f = k * (1.0 + 2.0 * soft) - soft; a = 1.0 - smoothstep(f - soft, f + soft, d); }
      gl_FragColor = vec4(mix(G(c.rgb, from), G(c.rgb, to), a), c.a); }` }), 10);
  Object.assign(u, pass.uniforms);   // ShaderPass clones the uniforms: drive the pass's own copies
  const W = { all: 0, up: 1, down: 2, radial: 3 };
  pass.update = (q = {}) => { u.k.value = q.k ?? 0; u.wipe.value = W[q.wipe || 'all'] ?? 0; if (q.soft != null) u.soft.value = q.soft; if (q.from) u.from.value = MODE[q.from]; if (q.to) u.to.value = MODE[q.to];
    if (q.at) u.at.value.set(...(Array.isArray(q.at) ? q.at : toScreen(st, q.at))); u.aspect.value = E.W / E.H; return pass; };
  return pass;
}

export function fadeSpots(st) {
  const u = { tDiffuse: { value: null }, aspect: { value: E.W / E.H }, sp: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) } };
  const pass = addPass(st, new ShaderPass({ uniforms: u, vertexShader: VS, fragmentShader: `uniform sampler2D tDiffuse; uniform float aspect; uniform vec4 sp[3]; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 col = c.rgb;
      for (int i = 0; i < 3; i++) { if (sp[i].w <= 0.0) continue; float d = length((vUv - sp[i].xy) * vec2(aspect, 1.0)) / max(sp[i].z, 1e-3); float m = (1.0 - smoothstep(0.55, 1.0, d)) * sp[i].w; if (m <= 0.0) continue;
        vec3 b = vec3(0.0); float r = sp[i].z * 0.25 * sp[i].w; for (int j = 0; j < 8; j++) { float a = float(j) * 0.785; b += texture2D(tDiffuse, vUv + vec2(cos(a) / aspect, sin(a)) * r).rgb; }
        b /= 8.0; col = mix(col, mix(b, vec3(0.93, 0.93, 0.9), 0.65), m); }
      gl_FragColor = vec4(col, c.a); }` }), 20);
  Object.assign(u, pass.uniforms);
  pass.set = (i, q) => { const p = Array.isArray(q.at) ? q.at : toScreen(st, q.at); u.sp.value[i].set(p[0], p[1], q.r ?? 0.12, q.k ?? 0); u.aspect.value = E.W / E.H; return pass; };
  return pass;
}

// panels are flat cards held in front of A's camera (not a post pass: sampling another stage's target in a pass after the
// output pass gave back A's own linear buffer on ANGLE). The card sits in A's scene, so A's film look grades it once:
// feed it offscreen(B, { mode: 'scene' }).
export function panels(st) {
  const N = 4, cards = [], srcs = [], D = 0.2;   // cards ride 0.2 m in front of the lens (inside near-far, in front of everything)
  for (let i = 0; i < N; i++) {
    const u = { map: { value: null }, crop: { value: new THREE.Vector4(0, 0, 1, 1) }, s: { value: new THREE.Vector4(0, 0, 0, 0) }, px: { value: new THREE.Vector2(1, 1) }, bc: { value: C('#f2ead8') } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform sampler2D map; uniform vec4 crop, s; uniform vec2 px; uniform vec3 bc; varying vec2 vUv; ${GRADE}
        float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
        void main(){ vec2 p = vUv * px; float d = box(p - px * 0.5, px * 0.5, s.z);   // s: alpha, border px, round px, warm 0..1
          vec3 pc = texture2D(map, crop.xy + vUv * crop.zw).rgb; pc = mix(pc, warmG(pc), s.w);
          float inP = 1.0 - smoothstep(-1.0, 0.0, d + s.y), inB = 1.0 - smoothstep(-1.0, 0.0, d);
          vec3 c = mix(bc, pc, inP); gl_FragColor = vec4(c, s.x * max(inB * step(0.5, s.y), inP)); }` }));
    m.visible = false; m.frustumCulled = false; m.renderOrder = 9000 + i; m.userData.noDepth = true; m.userData.dynamic = true; st.scene.add(m); cards.push({ m, u, rect: [0, 0, 1, 1] });
  }
  const api = {
    set(i, q) { const c = cards[i]; srcs[i] = q.src; c.rect = q.rect || [0, 0, 1, 1]; const r = c.rect, cr = q.crop || [0.5 - r[2] / 2, 0.5 - r[3] / 2, r[2], r[3]];
      c.u.crop.value.set(...cr); c.u.s.value.set(q.alpha ?? 1, (q.border ?? 4) * E.PX, (q.round ?? 0) * E.PX, q.warm ?? 0); if (q.borderColor) c.u.bc.value.set(q.borderColor); c.m.visible = true; return api; },
    hide(i) { cards[i].m.visible = false; return api; },
    update(t = 0) { const cam = st.camera; cam.updateMatrixWorld(); const hh = 2 * D * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2), ww = hh * cam.aspect;
      for (let i = 0; i < N; i++) { const c = cards[i], s = srcs[i]; if (!c.m.visible || !s) continue;
        if (s.update) { s.update(t); c.u.map.value = s.texture; } else if (s.isTexture) c.u.map.value = s;
        const r = c.rect; c.m.position.set((r[0] + r[2] / 2 - 0.5) * ww, (r[1] + r[3] / 2 - 0.5) * hh, -D).applyMatrix4(cam.matrixWorld);
        c.m.quaternion.setFromRotationMatrix(cam.matrixWorld); c.m.scale.set(r[2] * ww, r[3] * hh, 1); c.u.px.value.set(r[2] * E.W * E.PX, r[3] * E.H * E.PX); }
      return api; } };
  return api;
}

export const VN45_WINDOW = { offscreen, waterWindow, panels, toneShift, fadeSpots, toScreen, renderer };

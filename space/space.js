/*
  /space/ : one cloud of particles, seven shapes, one camera flight.

  Scroll position -> S, a number that runs 0..7 (chapter + progress inside it). Everything below is a function
  of S, so scrolling back always rewinds the film exactly.

  1 setup · 2 the cloud · 3 aura & portrait · 4 globe · 5 the path · 6 stores · 7 black hole & last window
  8 sky & speed · 9 camera flight · 10 page text · 11 input & sound · 12 loop
*/
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const { PI, sin, cos, sqrt, abs, min, max, floor, exp, random: rnd, hypot } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const gauss = () => sqrt(-2 * Math.log(1 - rnd())) * cos(2 * PI * rnd());

const flat = () => {
  html.className = 'flat';
  $$('#shops li').forEach(li => { const i = new Image(); i.loading = 'lazy'; i.alt = ''; i.src = li.dataset.img; li.prepend(i); });
};

/* ============ 1. setup ============ */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('#sky'), antialias: false, powerPreference: 'high-performance' }); } catch { /* no WebGL */ }
if (!renderer) flat(); else start().catch(e => { console.error(e); flat(); });

async function start() {
const COUNT = coarse || innerWidth < 820 ? 34000 : 100000;
const LIME = new THREE.Color('#c1ff72'), VIOLET = new THREE.Color('#9d8cff'), CREAM = new THREE.Color('#f3f0e8');
let dpr = min(devicePixelRatio || 1, 1.5);
renderer.setPixelRatio(dpr);
renderer.setClearColor('#0a0a0c');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, .1, 900);
const FOV = 2 * Math.tan(25 * PI / 180);

const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const pixels = i => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height); };
const [portraitImg, auraImg, landImg] = await Promise.all(['portrait.webp', 'aura.webp', 'land.png'].map(load));
const tex = (img, srgb) => { const t = new THREE.Texture(img); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
// the film: 15 seconds of me talking, silent and looping. Its first frame is the still it develops from (and all there is under reduced motion)
const film = document.createElement('video'); Object.assign(film, { muted: true, loop: true, playsInline: true, preload: 'none' }); film.setAttribute('muted', ''); film.setAttribute('playsinline', '');
const filmTex = new THREE.VideoTexture(film); filmTex.colorSpace = THREE.SRGBColorSpace;
const still = tex(portraitImg, true), filmU = { value: 0 };
let filmOn = false, filmReady = false; film.addEventListener('timeupdate', () => { if (film.currentTime > .05) filmReady = true; });
const playFilm = on => {
  if (reduce) return;
  if (!film.src && S > .35) { film.src = 'me.mp4'; film.preload = 'auto'; }
  if (on !== filmOn) { filmOn = on; if (on) film.play().catch(() => { /* e.g. low power mode: the still stays */ }); else film.pause(); }
};
await Promise.race([document.fonts.load('800 80px "Bricolage Grotesque"').then(() => document.fonts.ready), new Promise(r => setTimeout(r, 2500))]);

// where each shape floats
const GLOBE = new THREE.Vector3(0, 0, -60), HOLE = new THREE.Vector3(0, 0, -600), LAST = new THREE.Vector3(0, 0, -668);
const GATE0 = -110, GATE_GAP = 22, STORE0 = -264, STORE_GAP = 15;
const bend = z => [sin(z * .031) * 6.5, cos(z * .024) * 4];       // the path's centre line (also in the shader)

/* ============ 2. the cloud ============ */
const shapes = Array.from({ length: 7 }, () => new Float32Array(COUNT * 3));
const colour = new Float32Array(COUNT * 3), rand = new Float32Array(COUNT * 4);
const put = (s, i, x, y, z) => { shapes[s][i * 3] = x; shapes[s][i * 3 + 1] = y; shapes[s][i * 3 + 2] = z; };
for (let i = 0; i < COUNT * 4; i++) rand[i] = rnd();

// 0 galaxy: four arms and a bright core
for (let i = 0; i < COUNT; i++) {
  const core = rnd() < .24, r = core ? abs(gauss()) * 2.1 : 2 + Math.pow(rnd(), .72) * 19;
  const a = core ? rnd() * 2 * PI : floor(rnd() * 4) * PI / 2 + r * .27 + gauss() * (.16 + .9 / (r + 1));
  put(0, i, cos(a) * r, gauss() * (core ? 1 : .22 + 1.1 / (1 + r * .4)), sin(a) * r);
}
// 1 the film of me: a wall of dots the size of the picture (they take its colours in the shader), with dust around its edge
const PW = 13.6, PH = PW * portraitImg.height / portraitImg.width, keep = new Float32Array(COUNT);
const curve = x => -.45 * (2 * x / PW) ** 2;   // the screen is slightly concave, so it has some depth as the camera moves
{
  const n = floor(COUNT * .86), cols = Math.round(sqrt(n * PW / PH)), rows = Math.ceil(n / cols), c = new THREE.Color();
  for (let i = 0; i < COUNT; i++) {
    if (i < n) { const u = (i % cols + .5 + (rnd() - .5) * .45) / cols, v = (floor(i / cols) + .5 + (rnd() - .5) * .45) / rows, x = (u - .5) * PW; put(1, i, x, (v - .5) * PH, curve(x) + .12); continue; }
    // dust: pushed out past the nearest edge of the picture, further at the bottom
    const u = rnd(), v = rnd(), side = min(u, 1 - u) * PW < min(v, 1 - v) * PH, o = abs(gauss()) * (side || v > .5 ? .4 : 1.1);
    let x = (u - .5) * PW, y = (v - .5) * PH;
    if (side) x += (u < .5 ? -1 : 1) * (min(u, 1 - u) * PW + o); else y += (v < .5 ? -1 : 1) * (min(v, 1 - v) * PH + o);
    put(1, i, x, y, curve(clamp(x, -PW / 2, PW / 2)) + gauss() * .5); keep[i] = .25 + rnd() * .75;
    c.copy(rnd() < .6 ? LIME : VIOLET).multiplyScalar(.9 + rnd() * .4); colour[i * 3] = c.r; colour[i * 3 + 1] = c.g; colour[i * 3 + 2] = c.b;
  }
}
// 2 globe: dots on land, a thin haze over the sea, a ring around it
const R = 9, onGlobe = (lat, lon, r = R) => { const a = lat * PI / 180, b = lon * PI / 180; return new THREE.Vector3(cos(a) * cos(b) * r, sin(a) * r, -cos(a) * sin(b) * r); };
{
  const d = pixels(landImg), land = (lat, lon) => d.data[(min(359, floor((90 - lat) * 2)) * 720 + min(719, floor((lon + 180) * 2))) * 4] > 100;
  for (let i = 0; i < COUNT; i++) {
    const w = rand[i * 4 + 3];
    if (w < .8) {
      let lat, lon; do { lat = Math.asin(2 * rnd() - 1) * 180 / PI; lon = rnd() * 360 - 180; } while (!land(lat, lon) || lat < -62);
      const p = onGlobe(lat, lon, R + rnd() * .07); put(2, i, p.x, p.y, p.z);
    } else if (w < .9) { const p = onGlobe(Math.asin(2 * rnd() - 1) * 180 / PI, rnd() * 360, R + .02); put(2, i, p.x, p.y, p.z); }
    else { const a = rnd() * 2 * PI, r = 12.6 + abs(gauss()) * 1.4; put(2, i, cos(a) * r, gauss() * .06, sin(a) * r); }
  }
}
// 3 the path: a twisting tunnel (the bend is added in the shader)
for (let i = 0; i < COUNT; i++) {
  const z = -88 - rnd() * 158, strand = rnd() < .62, a = strand ? floor(rnd() * 9) / 9 * 2 * PI + z * .055 + gauss() * .035 : rnd() * 2 * PI;
  const r = strand ? 8.2 + gauss() * .22 : 8.5 + abs(gauss()) * 5; put(3, i, cos(a) * r, sin(a) * r, z);
}
// 4 around the stores: two strands of a wide helix, with loose dust between
for (let i = 0; i < COUNT; i++) {
  const z = -240 - rnd() * 320, strand = rnd() < .6, a = strand ? (rnd() < .5 ? 0 : PI) + z * .045 : rnd() * 2 * PI;
  const r = strand ? 13.5 + gauss() * .7 : 9 + rnd() * 22; put(4, i, cos(a) * r, sin(a) * r * .8, z + gauss());
}
// 5 black hole: a disk, and the light bent over the top and under the bottom of it
for (let i = 0; i < COUNT; i++) {
  if (rand[i * 4 + 3] < .74) { const r = 5.7 + Math.pow(rnd(), 1.9) * 15, a = rnd() * 2 * PI; put(5, i, cos(a) * r, gauss() * .028 * r * .5, sin(a) * r); }
  else { const r = 4.75 + Math.pow(rnd(), 2.4) * 3.1, a = rnd() * 2 * PI; put(5, i, cos(a) * r, sin(a) * r, gauss() * .12); }
}
// 6 an empty shop window, drawn in dots
{
  const W = 17, H = 10.6, seg = [], line = (x1, y1, x2, y2, w = 1) => seg.push([hypot(x2 - x1, y2 - y1) * w, () => { const t = rnd(); return [lerp(x1, x2, t), lerp(y1, y2, t)]; }]);
  const box = (x, y, w, h, r = .4, k = 1) => {
    line(x + r, y, x + w - r, y, k); line(x + r, y + h, x + w - r, y + h, k); line(x, y + r, x, y + h - r, k); line(x + w, y + r, x + w, y + h - r, k);
    [[x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2], [x + w - r, y + r, 3]].forEach(([cx, cy, q]) => seg.push([r * 1.6 * k, () => { const a = (q + rnd()) * PI / 2; return [cx + cos(a) * r, cy + sin(a) * r]; }]));
  };
  const fill = (x, y, w, h, k) => seg.push([w * h * k, () => [x + rnd() * w, y + rnd() * h]]);
  const L = -W / 2, B = -H / 2;
  box(L, B, W, H, .8, 2.4); line(L, B + H - 1.1, L + W, B + H - 1.1, 1.4);
  [0, 1, 2].forEach(n => seg.push([1.7, () => { const a = rnd() * 2 * PI, r = sqrt(rnd()) * .17; return [L + .8 + n * .55 + cos(a) * r, B + H - .55 + sin(a) * r]; }]));
  box(L + 5.4, B + H - .85, 6.2, .6, .28, .8);
  box(L + .8, B + 4.2, W - 1.6, 4.6, .4); fill(L + 1.6, B + 7.1, 6, .5, 1.6); fill(L + 1.6, B + 6.2, 4.4, .5, 1.6); box(L + 1.6, B + 4.9, 2.3, .8, .38, 1.6);
  seg.push([11, () => { const a = rnd() * 2 * PI; return [L + 12.6 + cos(a) * 1.55, B + 6.5 + sin(a) * 1.55]; }]);
  [0, 1, 2, 3].forEach(n => { box(L + .8 + n * 3.9, B + .8, 3.7, 2.8, .3); fill(L + 1.2 + n * 3.9, B + 1.1, 1.9, .22, 2); });
  const total = seg.reduce((t, s) => t + s[0], 0);
  for (let i = 0; i < COUNT; i++) {
    if (rand[i * 4 + 3] > .72) { const a = rnd() * 2 * PI, r = 11 + abs(gauss()) * 9; put(6, i, cos(a) * r * 1.25, sin(a) * r * .75, gauss() * 5 - 3); continue; }
    let t = rnd() * total, s = 0; while (t > seg[s][0] && s < seg.length - 1) t -= seg[s++][0];
    const [x, y] = seg[s][1](); put(6, i, x + gauss() * .025, y + gauss() * .025, gauss() * .05);
  }
}

const geo = new THREE.BufferGeometry();
shapes.forEach((a, i) => geo.setAttribute(i ? 'p' + i : 'position', new THREE.BufferAttribute(a, 3)));
geo.setAttribute('aCol', new THREE.BufferAttribute(colour, 3));
geo.setAttribute('aKeep', new THREE.BufferAttribute(keep, 1));
geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 4));
const U = {
  uM: { value: 0 }, uT: { value: 0 }, uPx: { value: 800 }, uDpr: { value: dpr }, uMouse: { value: new THREE.Vector2(9, 9) }, uAspect: { value: 1 }, uCharge: { value: 0 }, uBurst: { value: 0 }, uPhoto: { value: 0 }, uIntro: { value: reduce ? 1 : 0 },
  uGlobe: { value: new THREE.Matrix3() }, uPic: { value: still }, uFilm: { value: filmTex }, uMix: filmU, uLime: { value: LIME }, uViolet: { value: VIOLET }, uCream: { value: CREAM }, uDense: { value: 100000 / COUNT }
};
const cloud = new THREE.Points(geo, new THREE.ShaderMaterial({
  uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `
    attribute vec3 p1, p2, p3, p4, p5, p6, aCol; attribute vec4 aRand; attribute float aKeep;
    uniform float uM, uT, uPx, uDpr, uAspect, uCharge, uBurst, uIntro, uDense, uPhoto; uniform vec2 uMouse; uniform mat3 uGlobe; uniform vec3 uLime, uViolet, uCream; uniform sampler2D uPic, uFilm; uniform float uMix;
    varying vec4 vC;
    mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
    // position, colour (a = brightness) and size of this particle in shape i
    void shape(int i, out vec3 p, out vec4 c, out float s) {
      float w = aRand.w, tw = .7 + .3 * sin(uT * (1. + aRand.x * 3.) + aRand.y * 40.);
      if (i == 0) {
        p = position; float r = length(p.xz); p.xz = rot(uT * .55 / (1. + r * .16)) * p.xz; p.yz = rot(-.42) * p.yz; p.xy = rot(.2) * p.xy;
        c = vec4(mix(mix(uCream, uLime, smoothstep(.5, 5., r)), uViolet, smoothstep(7., 17., r + aRand.x * 5.)), (.2 + .6 * smoothstep(1., 6., r) - .4 * smoothstep(7., 20., r)) * tw); s = .075 + .09 * aRand.x * aRand.x;
      } else if (i == 1) {
        p = p1; bool pic = aKeep < .001;
        vec2 uv = vec2(p.x / ${PW.toFixed(4)} + .5, p.y / ${PH.toFixed(4)} + .5);
        vec4 pic4 = texture2D(uPic, uv); vec3 pix = mix(pic4.rgb, texture2D(uFilm, uv).rgb, uMix); float me = pic4.a;   // the alpha of the still is a soft outline of me
        float ed = min(min(uv.x, 1. - uv.x) * ${PW.toFixed(4)}, min(uv.y, 1. - uv.y) * ${PH.toFixed(4)});
        // the picture is a wall of dots; raising the aura brings me forward off the screen while the room blows away as dust
        float lift = uCharge * (me * 2.2 - .5) + uCharge * .1 * sin(uT * 2. + aRand.y * 20.);
        p.z += pic ? lift : 0.; p.xy += uCharge * (pic ? .03 : .08) * vec2(sin(uT * 1.3 + aRand.x * 30.), cos(uT * 1.1 + aRand.z * 30.));
        if (pic) p.xy += uCharge * (1. - me) * normalize(p.xy + vec2(.001, 0.)) * (1. + 2.5 * aRand.x);
        p += .025 * sin(uT * 1.4 + aRand.xyz * 40.);
        float sweep = .25 * smoothstep(.06, 0., abs(fract(uv.y * .5 - uT * .08) - .5));   // a faint line of refresh drifting down the picture
        c = pic ? vec4(pix * (1.25 + sweep + .05 * uCharge * me) + uLime * uBurst * .5, (.3 + .3 * uPhoto) * mix(.78, 1., me) * (1. - .85 * uCharge * (1. - me)) * (1. - .2 * uCharge * me) * smoothstep(0., .8, ed + aRand.w * .6 - .3)) : vec4(aCol, .4 * aKeep);
        s = pic ? .066 : .07;
        // some dots burn off upwards as embers, many more while the aura is charged
        float ember = step(pic ? .996 - uCharge * .07 * me : .955 - uCharge * .16, aRand.x);   // embers come off me, not the room
        float life = fract(uT * (.1 + .16 * aRand.z + uCharge * .25) + aRand.y);
        p.y += ember * life * (6. + 9. * uCharge); p.x += ember * sin(life * 9. + aRand.z * 30.) * .7 * life; p.z = mix(p.z, pic ? .4 + life * 2. : -1.2 - aRand.w, ember);
        c = mix(c, vec4(mix(uLime, uCream, aRand.z) * 1.6, (1. - life) * smoothstep(0., .1, life)), ember);
      } else if (i == 2) {
        bool ring = w >= .9; p = ring ? p2 : uGlobe * p2; if (ring) { p.xz = rot(uT * .12) * p.xz; p.yz = rot(.34) * p.yz; p.xy = rot(-.22) * p.xy; }
        p += vec3(0., 0., -60.);
        c = w < .8 ? vec4(mix(uLime, uCream, aRand.x * .35), .46 + .08 * tw) : ring ? vec4(mix(uViolet, uLime, aRand.y * .5), .5 * tw) : vec4(uViolet, .34); s = w < .8 ? .085 : .06;
      } else if (i == 3) {
        p = p3; p.xy = rot(uT * .07 + p.z * .01) * p.xy; float a = atan(p.y, p.x); p.xy += vec2(sin(p.z * .031) * 6.5, cos(p.z * .024) * 4.);
        float pulse = pow(.5 + .5 * sin(p.z * .16 + uT * 2.2), 8.);
        c = vec4(mix(mix(uLime, uViolet, .5 + .5 * sin(a * 2. + p.z * .03)), uCream, pulse * .7), (.42 + pulse * .9) * tw); s = .07 + .05 * aRand.x;
      } else if (i == 4) {
        p = p4; p.xy = rot(uT * .045) * p.xy; c = vec4(mix(uViolet, uLime, step(.5, aRand.x)), .5 * tw); s = .08 + .1 * aRand.z * aRand.z;
      } else if (i == 5) {
        float r;
        if (w < .74) { p = p5; r = length(p.xz); p.xz = rot(uT * 7. / pow(r, 1.5) + aRand.x * .02) * p.xz; float dop = .62 + .62 * (-p.x / r); 
          c = vec4(mix(mix(uCream, uLime, smoothstep(5.7, 8.6, r)), uViolet, smoothstep(9.5, 18., r)) * (1.15 - .6 * smoothstep(6., 16., r)), dop * (.16 + .34 * smoothstep(6., 11., r) - .2 * smoothstep(13., 20., r))); }
        else { p = p5; r = length(p.xy); p.xy = rot(uT * 5. / pow(r, 1.5)) * p.xy; c = vec4(mix(uCream, uLime, smoothstep(4.8, 6.4, r)) * 1.1, (.2 - .11 * p.x / r) * (1. - smoothstep(5., 8., r))); }
        p.xy = rot(.16) * p.xy; p += vec3(0., 0., -600.); s = .085;
      } else {
        p = p6; bool dust = w > .72; if (dust) p.xy = rot(uT * .03) * p.xy; else p.z += .18 * sin(p.x * .5 + uT * 1.1) + .05 * sin(uT * 2. + aRand.x * 30.);
        p += vec3(0., 0., -668.); c = dust ? vec4(mix(uViolet, uLime, aRand.x), .5 * tw) : vec4(mix(uLime, uCream, aRand.x * .6) * 1.1, .5 * tw); s = dust ? .1 : .088;
      }
    }
    void main() {
      float m = clamp(uM, 0., 5.9999), f = fract(m); int i = int(floor(m));
      vec3 p, q; vec4 c, d; float s, z; shape(i, p, c, s);
      if (f > .0001) {
        shape(i + 1, q, d, z);
        float e = smoothstep(aRand.x * .42, aRand.x * .42 + .58, f), mid = sin(3.14159 * e);
        // on the way between shapes every particle takes its own swirling route
        vec3 n = sin(p.yzx * .31 + aRand.xyz * 6.28 + uT * .5) + .5 * sin(q.zxy * .47 + aRand.yzx * 9.);
        p = mix(p, q, e) + n * mid * (1.6 + .05 * distance(p, q)); c = mix(c, d, e); s = mix(s, z, e) * (1. + .4 * mid);
      }
      // the opening bang, and the shockwave when a charged aura is released
      p = mix(vec3(0., 0., 6.) + normalize(aRand.xyz - .5) * (.3 + 46. * uIntro * (1. - uIntro)), p, smoothstep(aRand.z * .35, .6 + aRand.z * .4, uIntro));
      vec3 away = normalize(vec3(p.xy, p.z + .6) + .001); float wave = uBurst * step(abs(p.z), 14.);
      p += away * wave * (3. + 11. * aRand.y);
      vec4 mv = modelViewMatrix * vec4(p, 1.);
      float dist = -mv.z; gl_Position = projectionMatrix * mv;
      // dust parts around the pointer
      vec2 k = (gl_Position.xy / gl_Position.w - uMouse) * vec2(uAspect, 1.); float near = exp(-dot(k, k) * 34.);
      gl_Position.xy += normalize(k + .0001) / vec2(uAspect, 1.) * near * .055 * gl_Position.w;
      float px = s * sqrt(uDense) * uPx / max(dist, .1), least = 1.25 * uDpr;
      float shrink = min(1., px / least); gl_PointSize = clamp(px, least, 26. * uDpr);
      vC = vec4(c.rgb * (1. + near * .9), c.a * shrink * shrink * smoothstep(.6, 4., dist) * (1. - smoothstep(95., 190., dist)));
    }`,
  fragmentShader: `varying vec4 vC; void main() { float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .08, d); gl_FragColor = vec4(vC.rgb * vC.a * a * a, 1.); }`
}));
cloud.frustumCulled = false; cloud.renderOrder = 5; scene.add(cloud);

/* ============ 3. aura & portrait ============ */
const NOISE = `
  float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 4; i++) { v += a * n2(p); p = p * 2.03 + 17.; a *= .5; } return v; }`;
const auraMap = tex(auraImg), auraU = { uMap: { value: auraMap }, uT: U.uT, uShow: { value: 0 }, uCharge: U.uCharge, uBurst: U.uBurst, uLime: U.uLime, uViolet: U.uViolet, uCream: U.uCream };
const plane = (w, h2, o) => new THREE.Mesh(new THREE.PlaneGeometry(w, h2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', ...o }));
const at = new THREE.Vector3(0, 0, 0);
const aura = plane(PW * 2, PH * 2, {
  uniforms: auraU, blending: THREE.AdditiveBlending,
  fragmentShader: `varying vec2 vUv; uniform sampler2D uMap; uniform float uT, uShow, uCharge, uBurst; uniform vec3 uLime, uViolet, uCream; ${NOISE}
    void main() {
      float sp = 1. + uCharge * 1.9;
      float a = fbm(vec2(vUv.x * 17., vUv.y * 4.6 - uT * .85 * sp)), b = fbm(vec2(vUv.x * 46. + a * 3., vUv.y * 9. - uT * 1.9 * sp));
      float tongue = a * .55 + b * .45;
      // look the silhouette up from below and to the side, so its glow is dragged upwards into flames
      vec2 q = vUv + vec2((a - .5) * (.05 + .05 * uCharge), -tongue * (.07 + .17 * uCharge));
      vec3 m = texture2D(uMap, q).rgb, o = texture2D(uMap, vUv + vec2((b - .5) * .03, -a * (.1 + .16 * uCharge))).rgb;
      float flame = pow(smoothstep(.12, 1., m.g * (.1 + tongue * 1.8)), 1.5), core = smoothstep(.5, .98, m.g * (.55 + tongue));
      float halo = o.b * (.5 + .5 * a), rays = pow(n2(normalize(vUv - vec2(.515, .42)) * 4.6 + vec2(uT * .22, 9.)), 3.) * o.b;
      vec3 c = uLime * flame * (.62 + .5 * uCharge) + uCream * core * (.03 + .1 * uCharge) + uViolet * halo * (.3 + .3 * uCharge) + mix(uViolet, uLime, .5) * rays * (.4 + .9 * uCharge);
      c += (uCream + uLime) * uBurst * o.b * .4;
      c *= 1. - .93 * smoothstep(.7, .97, texture2D(uMap, vUv).g);
      c = (1. - exp(-c * vec3(1.15, 1.25, 1.2))) * vec3(.74, .84, .7);   // roll off softly instead of clipping to white
      float edge = smoothstep(.06, .34, vUv.y) * smoothstep(1., .72, vUv.y) * smoothstep(0., .2, vUv.x) * smoothstep(1., .8, vUv.x);
      gl_FragColor = vec4(c * edge * uShow, 1.);
    }`
});
aura.position.copy(at).setZ(-2.4); aura.renderOrder = 1;
// the picture behind the dots: dim, with a soft torn edge, so the dots carry the detail; it goes darker still while the aura is raised
const screenGeo = new THREE.PlaneGeometry(PW, PH, 48, 1);
{ const q = screenGeo.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, curve(q.getX(i))); }
const shade = new THREE.Mesh(screenGeo, new THREE.ShaderMaterial({
  uniforms: { uPic: { value: still }, uFilm: { value: filmTex }, uMix: filmU, uPhoto: U.uPhoto, uCharge: U.uCharge, uBurst: U.uBurst, uT: U.uT, uLime: U.uLime, uSize: { value: new THREE.Vector2(PW, PH) } }, transparent: true,
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 vUv; uniform sampler2D uPic, uFilm; uniform float uMix, uPhoto, uCharge, uBurst, uT; uniform vec2 uSize; uniform vec3 uLime; ${NOISE}
    void main() {
      vec4 pic4 = texture2D(uPic, vUv); vec3 c = mix(pic4.rgb, texture2D(uFilm, vUv).rgb, uMix) * (.3 + .12 * pic4.a - .24 * uCharge * (1. - pic4.a * .5)) + uLime * uBurst * .25;
      vec2 e = min(vUv, 1. - vUv) * uSize; float ed = min(e.x, e.y) + (n2(vUv * vec2(26., 20.) + uT * .05) - .5) * 1.2;   // a torn edge that slowly moves
      float g = h(floor(vUv * vec2(420., 330.))) * .55 + n2(vUv * vec2(38., 30.)) * .45;   // develops out of grains
      float a = smoothstep(0., .9, ed) * smoothstep(g - .05, g + .05, uPhoto * 1.12 - .06); if (a < .02) discard; gl_FragColor = vec4(c, a);
    }`
}));
shade.position.copy(at); shade.renderOrder = 2; scene.add(aura, shade);

/* ============ 4. globe ============ */
const globe = new THREE.Group(); globe.position.copy(GLOBE); scene.add(globe);
const sea = new THREE.Mesh(new THREE.SphereGeometry(R - .06, 64, 48), new THREE.ShaderMaterial({
  uniforms: { uShow: { value: 0 }, uLime: U.uLime, uViolet: U.uViolet }, transparent: true,
  vertexShader: 'varying vec3 vN, vV; void main() { vec4 m = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }',
  fragmentShader: 'varying vec3 vN, vV; uniform float uShow; uniform vec3 uLime, uViolet; void main() { float f = pow(clamp(1. - dot(normalize(vN), normalize(vV)), 0., 1.), 2.6); gl_FragColor = vec4(vec3(.006, .007, .012) + mix(uViolet, uLime, f) * f * .85, uShow); }'
}));
sea.renderOrder = 2; globe.add(sea);
const PLACES = [['Colombo', 6.9, 79.9, 'home'], ['Germany', 51, 10], ['Australia', -33.9, 151], ['USA', 40.7, -74], ['Hawaii', 20.8, -156.5]];
const arcU = { uT: U.uT, uDraw: { value: 0 }, uLime: U.uLime, uCream: U.uCream };
const home = onGlobe(6.9, 79.9);
PLACES.slice(1).forEach(([, la, lo], i) => {
  const b = onGlobe(la, lo), up = home.clone().add(b).normalize(), lift = 1 + home.distanceTo(b) / 22;
  if (up.lengthSq() < .1) up.set(0, 1, 0);
  const c1 = home.clone().lerp(b, .25).normalize().multiplyScalar(R * lift * 1.12), c2 = home.clone().lerp(b, .75).normalize().multiplyScalar(R * lift * 1.12);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CubicBezierCurve3(home, c1, c2, b), 90, .035, 6), new THREE.ShaderMaterial({
    uniforms: { ...arcU, uI: { value: i } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying float vX; void main() { vX = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying float vX; uniform float uT, uDraw, uI; uniform vec3 uLime, uCream; void main() { float d = clamp(uDraw * 1.7 - uI * .16, 0., 1.); if (vX > d) discard; float p = fract(vX - uT * .32 - uI * .27); gl_FragColor = vec4(uLime * .55 + (uCream + uLime) * 1.5 * pow(p, 14.) , 1.); }'
  })); tube.renderOrder = 6; globe.add(tube);
});
const dotU = { uT: U.uT, uShow: sea.material.uniforms.uShow, uLime: U.uLime };
PLACES.forEach(([, la, lo, me]) => {
  const m = plane(me ? 4.4 : 1.5, me ? 4.4 : 1.5, { uniforms: dotU, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fragmentShader: `varying vec2 vUv; uniform float uT, uShow; uniform vec3 uLime; void main() { float d = length(vUv - .5) * 2., w = fract(uT * .3), v = fract(uT * .3 + .5); float a = smoothstep(.11, .06, d) * 2.4 + smoothstep(.05, .0, abs(d - w)) * (1. - w) + smoothstep(.05, .0, abs(d - v)) * (1. - v); gl_FragColor = vec4(uLime * a * uShow, 1.); }` });
  const p = onGlobe(la, lo, R + .12); m.position.copy(p); m.lookAt(p.clone().multiplyScalar(2)); m.renderOrder = 6; globe.add(m);
});
const labels = PLACES.map(([n, la, lo, c]) => { const s = document.createElement('span'); s.textContent = n; if (c) s.className = c; $('#labels').append(s); return { s, p: onGlobe(la, lo, R + .3) }; });

/* ============ 5. the path: a ring and a year for every <li> ============ */
const yearItems = $$('#years li');
const gates = yearItems.map((li, i) => {
  const z = GATE0 - i * GATE_GAP, [x, y] = bend(z), g = new THREE.Group(); g.position.set(x, y, z);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 420; const t = c.getContext('2d');
  t.font = '800 400px "Bricolage Grotesque"'; t.textAlign = 'center'; t.textBaseline = 'alphabetic'; if ('letterSpacing' in t) t.letterSpacing = '-18px'; t.fillStyle = '#fff'; t.fillText(li.dataset.year, 503, 352);
  const u = { uMap: { value: tex(c) }, uA: { value: 0 }, uT: U.uT, uLime: U.uLime, uCream: U.uCream };
  const year = plane(11, 4.5, { uniforms: u, side: THREE.DoubleSide, fragmentShader: `varying vec2 vUv; uniform sampler2D uMap; uniform float uA, uT; uniform vec3 uLime, uCream; ${NOISE} void main() { vec2 uv = vUv; uv.x += (n2(vec2(uv.y * 40., uT * 9.)) - .5) * .05 * (1. - smoothstep(.0, .6, uA)); float a = texture2D(uMap, uv).a; float line = .78 + .22 * step(.5, fract(uv.y * 34. - uT * .4)); gl_FragColor = vec4(mix(uLime, uCream, smoothstep(.15, .95, uv.y)) * line * .95, a * uA); }` });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(7.3, .045, 8, 160), new THREE.MeshBasicMaterial({ color: LIME.clone().multiplyScalar(1.5), transparent: true, depthWrite: false }));
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(7.75, .018, 6, 160, PI * 1.4), new THREE.MeshBasicMaterial({ color: VIOLET.clone().multiplyScalar(1.4), transparent: true, depthWrite: false }));
  year.renderOrder = ring.renderOrder = ring2.renderOrder = 6; g.add(year, ring, ring2); scene.add(g);
  return { z, g, u, ring, ring2, year };
});

/* ============ 6. stores: a floating window for every <li> ============ */
const shopItems = $$('#shops li'), loader = new THREE.TextureLoader(), N = shopItems.length;
const blank = new THREE.DataTexture(new Uint8Array([24, 25, 22, 255]), 1, 1); blank.needsUpdate = true;
const panelGeo = new THREE.PlaneGeometry(9.6, 5.8, 32, 18);
const panels = shopItems.map((li, i) => {
  const a = i * 2.1 + .5, u = { uMap: { value: blank }, uFit: { value: 1 }, uA: { value: 0 }, uIn: { value: 0 }, uOn: { value: 0 }, uT: U.uT, uBend: { value: 0 }, uLime: U.uLime };
  const m = new THREE.Mesh(panelGeo, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; uniform float uT, uBend; void main() { vUv = uv; vec3 p = position; p.z -= p.x * p.x * .022 + uBend * (p.y * p.y * .05); p.z += sin(p.x * .6 + uT * .9) * .07; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D uMap; uniform float uFit, uA, uIn, uOn, uT; uniform vec3 uLime; ${NOISE}
      void main() {
        vec2 s = vec2(9.6, 5.8), p = (vUv - .5) * s; vec2 q = abs(p) - s * .5 + .34; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .34;
        float aa = fwidth(d); if (d > aa) discard;
        // the picture is developed out of noise, from the left
        float n = n2(vUv * vec2(46., 28.)), w = uIn * 1.5 - vUv.x * .5; float seen = smoothstep(n - .12, n + .02, w * 1.15 - .08), rim = seen * (1. - smoothstep(n + .02, n + .16, w * 1.15 - .08));
        float bar = step(s.y * .5 - .42, p.y);
        vec2 uv = vec2(vUv.x, (p.y + s.y * .5) / (s.y - .42)); uv.y = 1. - (1. - uv.y) * min(1., uFit);
        vec3 c = texture2D(uMap, uv).rgb * .76;
        vec3 chrome = vec3(.016, .017, .014); for (int i = 0; i < 3; i++) chrome = mix(chrome, vec3(.2), smoothstep(.085, .06, length(p - vec2(-s.x * .5 + .4 + float(i) * .28, s.y * .5 - .21))));
        c = mix(c, chrome, bar) * (.34 + .66 * uOn); c += uLime * rim * 1.6;
        c = mix(c, uLime * (.35 + 1.2 * uOn), smoothstep(-.055, -.03, d));
        gl_FragColor = vec4(c, uA * max(seen, smoothstep(-.055, -.03, d)) * smoothstep(aa, -aa, d));
      }`
  }));
  m.renderOrder = 7; m.userData = { i, a, href: ($('a', li) || {}).href, z: STORE0 - i * STORE_GAP }; m.visible = false; scene.add(m); return m;
});
const wantShop = i => {
  const m = panels[i]; if (!m || m.userData.asked) return; m.userData.asked = true;
  loader.load(shopItems[i].dataset.img, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const u = m.material.uniforms; u.uMap.value = t; u.uFit.value = (5.38 / 9.6) / (t.image.height / t.image.width); m.userData.loaded = true; renderer.initTexture(t); });
};

/* ============ 7. black hole & the last window ============ */
const hole = new THREE.Mesh(new THREE.SphereGeometry(4.3, 64, 48), new THREE.MeshBasicMaterial({ color: 0, side: THREE.DoubleSide }));
hole.position.copy(HOLE); hole.renderOrder = 3; scene.add(hole);
const photon = plane(22, 22, { uniforms: { uT: U.uT, uShow: { value: 0 }, uLime: U.uLime, uCream: U.uCream, uViolet: U.uViolet }, blending: THREE.AdditiveBlending, fragmentShader: 'varying vec2 vUv; uniform float uShow; uniform vec3 uLime, uCream, uViolet; void main() { vec2 p = (vUv - .5) * 22.; float r = length(p); float k = .75 - .35 * p.x / max(r, .1); vec3 c = mix(uCream, uLime, .45) * exp(-(r - 4.62) * (r - 4.62) * 49.) * 1.05 + uLime * exp(-abs(r - 4.6) * 1.5) * .22 + uViolet * exp(-max(r - 4.6, 0.) * .5) * .22; gl_FragColor = vec4(c * k * uShow * smoothstep(11., 7., r), 1.); }' });
photon.position.copy(HOLE); photon.renderOrder = 4; scene.add(photon);
const glow = plane(46, 34, { uniforms: { uT: U.uT, uShow: { value: 0 }, uLime: U.uLime, uViolet: U.uViolet }, blending: THREE.AdditiveBlending, fragmentShader: `varying vec2 vUv; uniform float uT, uShow; uniform vec3 uLime, uViolet; ${NOISE} void main() { vec2 p = (vUv - .5) * vec2(46., 34.), q = abs(p) - vec2(8.5, 5.3); float d = length(max(q, 0.)); float n = fbm(p * .22 + vec2(0., -uT * .5)); float g = exp(-d * (.62 - n * .42)); gl_FragColor = vec4((uLime * g * .2 + uViolet * exp(-d * .2) * .2 * n) * uShow * smoothstep(.5, .3, abs(vUv.x - .5)) * smoothstep(.5, .3, abs(vUv.y - .5)), 1.); }` });
glow.position.copy(LAST).setZ(LAST.z - 1.5); glow.renderOrder = 1; scene.add(glow);

/* ============ 8. sky & speed ============ */
const skyU = { uT: U.uT, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uTurn: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 24), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vP; void main() { vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 vP; uniform float uT, uTurn; uniform vec3 uA, uB; ${NOISE} void main() { vec2 p = vP.xy * 1.7 + vec2(uTurn, uT * .006); float a = fbm(p * 1.4 + fbm(p * 2.1 + 4.)), b = fbm(p * 1.1 - 7.); vec3 c = vec3(.0030, .0030, .0038) + uA * pow(a, 3.2) * .34 + uB * pow(b, 3.6) * .3; gl_FragColor = vec4(c, 1.); }`
}));
sky.renderOrder = -2; scene.add(sky);
const starGeo = new THREE.BufferGeometry(), SN = 2600, sp = new Float32Array(SN * 3), ss = new Float32Array(SN);
for (let i = 0; i < SN; i++) { const v = new THREE.Vector3(gauss(), gauss(), gauss()).normalize().multiplyScalar(300); sp.set([v.x, v.y, v.z], i * 3); ss[i] = rnd(); }
starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3)); starGeo.setAttribute('a', new THREE.BufferAttribute(ss, 1));
const stars = new THREE.Points(starGeo, new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uDpr: U.uDpr }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'attribute float a; uniform float uT, uDpr; varying float v; void main() { v = (.2 + .8 * a * a) * (.7 + .3 * sin(uT * (1. + a * 2.) + a * 90.)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_PointSize = (1. + 1.9 * a * a * a) * uDpr; }',
  fragmentShader: 'varying float v; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.85, .88, 1.) * v * smoothstep(.5, .1, d), 1.); }' }));
stars.renderOrder = -1; scene.add(stars);
// streaks that stretch with speed
const LN = 420, lp = new Float32Array(LN * 6), le = new Float32Array(LN * 2);
for (let i = 0; i < LN; i++) { const a = rnd() * 2 * PI, r = 3.5 + rnd() * 20, z = rnd() * 120; for (let k = 0; k < 2; k++) { lp.set([cos(a) * r, sin(a) * r, z], i * 6 + k * 3); le[i * 2 + k] = k; } }
const lineGeo = new THREE.BufferGeometry(); lineGeo.setAttribute('position', new THREE.BufferAttribute(lp, 3)); lineGeo.setAttribute('e', new THREE.BufferAttribute(le, 1));
const speedU = { uZ: { value: 0 }, uV: { value: 0 }, uC: { value: LIME } };
const streaks = new THREE.LineSegments(lineGeo, new THREE.ShaderMaterial({ uniforms: speedU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'attribute float e; uniform float uZ, uV; varying float v; void main() { vec3 p = position; p.z = mod(p.z - uZ, 120.) - 112.; v = smoothstep(-112., -50., p.z) * (1. - e) * min(1., abs(uV) * .022); p.z -= e * uV * .16; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.); }',
  fragmentShader: 'varying float v; uniform vec3 uC; void main() { gl_FragColor = vec4(mix(vec3(.9), uC, .45) * v * .6, 1.); }' }));
streaks.frustumCulled = false; streaks.renderOrder = 4; scene.add(streaks);

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: coarse ? 0 : 2 }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .5, .7, .92); composer.addPass(bloom);
composer.addPass(new OutputPass());
const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: U.uT, uV: { value: 0 }, uDark: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uT, uV, uDark; float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() { vec2 d = vUv - .5; float r = dot(d, d), k = (.0016 + uV * .012) * r * 4.; vec3 c = vec3(texture2D(tDiffuse, vUv - d * k).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv + d * k).b); c *= (1. - r * .62) * uDark; c += (h(vUv * 900. + fract(uT)) - .5) * .028; gl_FragColor = vec4(c, 1.); }` });
composer.addPass(lens);

/* ============ 9. camera flight ============ */
// morph: which shape the cloud is in at S
const MS = [.42, 1.14, 1.84, 2.24, 2.86, 3.1, 3.93, 4.05, 4.965, 5.26, 5.9, 6.42], MM = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6];
const morph = S => { if (S <= MS[0]) return 0; for (let i = 1; i < MS.length; i++) if (S < MS[i]) return lerp(MM[i - 1], MM[i], (S - MS[i - 1]) / (MS[i] - MS[i - 1])); return 6; };
const P0 = .06, P1 = .965;   // where the first and last store sit inside their chapter
const storeAt = p => { const x = clamp((p - P0) / (P1 - P0)) * (N - 1), i = floor(x), f = x - i; return i + lerp(f, smooth(.12, .88, f), .8); };
let tall = false, far = 1;
const pos = new THREE.Vector3(), look = new THREE.Vector3(), shift = new THREE.Vector2();
const panelSpot = (m, out) => { const k = tall ? .14 : 1, a = m.userData.a; return out.set(cos(a) * 4.7 * k, sin(a) * 1.9 * k + (tall ? .5 : 0), m.userData.z); };
const spot = new THREE.Vector3(), spot2 = new THREE.Vector3();

// position, target and how far the picture is shifted off centre to make room for the text
const flight = S => {
  const s = clamp(floor(S), 0, 6), p = S - s;
  if (s === 0) { pos.set(sin(p * .6) * 4, lerp(5, 1.4, p), lerp(30, 22, smooth(0, 1, p)) * far); look.set(0, 0, 0); shift.set(.2 * smooth(.55, 1, p), -.14 * (1 - smooth(.35, .9, p))); }
  else if (s === 1) {
    const a = lerp(-.2, .17, smooth(.1, .85, p)), go = smooth(.84, 1, p), d = lerp(22, 17.5, smooth(0, .4, p)) * far * (tall ? lerp(1.5, 1, go) : 1);   // on a phone the screen needs more room
    pos.set(sin(a) * d + go * 9, lerp(1.4, .4, p), cos(a) * d * (1 - go * .55)); look.set(go * 5, .1, -go * 30); shift.set(.2, 0);
  } else if (s === 2) {
    const a = smooth(0, .3, p), go = smooth(.85, 1, p);
    pos.set(lerp(9, 0, a) + go * 13.5, lerp(.4, 3.4, a) - go * 2, lerp(17.5 * far * .42, GLOBE.z + 27 * far, a) - go * 22 * far); look.set(lerp(5, 0, a) + go * 7, 0, lerp(-30, GLOBE.z, a) - go * 40); shift.set(lerp(.2, -.2, smooth(.0, .3, p)) * (1 - go), 0);
  } else if (s === 3) {
    const a = smooth(0, .1, p), z = lerp(-60, -240, p * .96 + .04 * p), b = bend(z), c = bend(z - 16);
    pos.set(lerp(13.5, b[0], a), lerp(1.4, b[1], a), z); look.set(lerp(7, c[0], a), lerp(0, c[1], a), z - 22); shift.set(0, 0);
  } else if (s === 4) {
    const x = storeAt(p), i = min(N - 1, floor(x)), f = x - i, enter = smooth(0, P0, p), out = smooth(P1, 1, p);
    panelSpot(panels[i], spot); panelSpot(panels[min(N - 1, i + 1)], spot2); spot.lerp(spot2, f);
    const b = bend(-240), hold = tall ? 12.5 : 10.3, z = lerp(-240, spot.z + hold, enter) - out * 24;
    const k = enter * (1 - out); pos.set(lerp(b[0], spot.x * .28, enter) * (1 - out), lerp(b[1], spot.y * .3, enter) * (1 - out), z); look.set(lerp(bend(-256)[0], spot.x * .78, enter) * (1 - out), lerp(bend(-256)[1], spot.y * .7, enter) * (1 - out), z - 22); shift.set(.035 * k, 0);
  } else if (s === 5) {
    const from = STORE0 - (N - 1) * STORE_GAP + (tall ? 12.5 : 10.3) - 24, a = smooth(0, .3, p), o = lerp(-.42, .4, smooth(.12, .8, p)), d = 27 * far, dive = Math.pow(clamp((p - .8) / .2), 2.2);
    pos.set(sin(o) * d * a, lerp(0, 3.6, a), lerp(from, HOLE.z + cos(o) * d, a)); pos.lerp(spot.set(0, 0, HOLE.z - 2), dive); look.set(0, 0, HOLE.z - dive * 30); shift.set(.2 * a * (1 - smooth(.78, .9, p)), 0);
  } else { const a = 1 - Math.pow(1 - clamp(p / .75), 3); pos.set(sin(p * 1.6 - .9) * 5 * a, lerp(0, 1.2, a), lerp(HOLE.z - 4, LAST.z + 25 * (tall ? far * 1.12 : 1), a)); look.copy(LAST); shift.set(0, 0); }
  if (tall) { shift.y = -(.36 * hypot(shift.x, shift.y) / .2) * .5; shift.x = 0; if (s === 4 || s === 3) shift.y = -.09; if (s === 6) shift.y = -.12; } else if (s === 6) shift.y = -.13 * smooth(.1, .6, p);
};

/* ============ 10. page text ============ */
const sections = $$('main > section'), chapters = $$('#stars a');
$$('.copy h1, .copy h2').forEach(h => {          // wrap words, keep <em> and <br>
  let i = 0; const walk = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) c.replaceWith(...c.textContent.split(/(\s+)/).filter(Boolean).map(w => { if (!/\S/.test(w)) return ' '; const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = w; return s; }));
    else if (c.tagName !== 'BR') walk(c);
  }); walk(h);
});
const copies = $$('.copy[data-show]').map(el => { const [a, b] = el.dataset.show.split(' ').map(Number); return { el, s: sections.indexOf(el.closest('section')), a, b }; });
const scrim = $('.scrim'), voidEl = $('#void');
let tops = [], vh = innerHeight;
const readScroll = () => {
  const y = scrollY; let i = sections.length - 1; while (i > 0 && y < tops[i]) i--;
  const end = i === sections.length - 1 ? html.scrollHeight - vh : tops[i + 1];
  return i + clamp((y - tops[i]) / max(1, end - tops[i]), 0, i === sections.length - 1 ? 1 : .99999);
};
const scrollFor = S => { const i = min(6, floor(S)), end = i === 6 ? html.scrollHeight - vh : tops[i + 1]; return tops[i] + (S - i) * (end - tops[i]); };
// best view of each chapter, for the constellation, the arrow keys of a screen reader and #links
const STOP = [0, 1.42, 2.55, 3.06, 4.03, 5.5, 7];
const goTo = S => scrollTo({ top: scrollFor(S), behavior: reduce ? 'auto' : 'smooth' });
chapters.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); goTo(STOP[i]); history.replaceState(null, '', a.hash); }));
const SPOTS = [[8, 10], [36, 58], [14, 104], [38, 158], [22, 206], [40, 258], [16, 308]];
chapters.forEach((a, i) => { a.style.left = SPOTS[i][0] + 'px'; a.style.top = SPOTS[i][1] + 'px'; });
$('#starLine').setAttribute('points', SPOTS.join(' ')); $('#starLit').setAttribute('points', SPOTS.join(' '));
const lens0 = SPOTS.map((p, i) => i ? hypot(p[0] - SPOTS[i - 1][0], p[1] - SPOTS[i - 1][1]) : 0);
// keyboard focus on a link inside a hidden chapter flies there
$('main').addEventListener('focusin', e => {
  if (!e.target.matches(':focus-visible')) return;
  const li = e.target.closest('li'), k = shopItems.indexOf(li);
  if (k >= 0) return goTo(4 + P0 + (P1 - P0) * k / (N - 1));
  const c = copies.find(c => c.el.contains(e.target)); if (c && !c.el.classList.contains('live')) goTo(c.s + min(1, (c.a + c.b) / 2));
});
const only = (items, k) => items.forEach((li, i) => { li.classList.toggle('on', i === k); li.classList.toggle('past', i < k); });
let yearOn = -2, shopOn = -2, chapterOn = -1;
const page = S => {
  const s = min(6, floor(S)), p = S - s;
  copies.forEach(c => { const v = S - c.s; c.el.classList.toggle('live', v > c.a && v < c.b); });
  const z = pos.z; let y = -1; if (s === 3 && p > .1) gates.forEach((g, i) => { if (z - g.z < 29 && z - g.z > -2) y = i; });
  if (y !== yearOn) { yearOn = y; only(yearItems, y); }
  let k = -1; if (s === 4 && p > P0 - .012 && p < .985) k = Math.round(storeAt(p)); if (k !== shopOn) { shopOn = k; only(shopItems, k); }
  const near = STOP.reduce((b, v, i) => S >= v - .55 ? i : b, 0), ch = min(6, max(0, s === 6 || near > s ? near : s));
  if (ch !== chapterOn) { chapterOn = ch; chapters.forEach((a, i) => { a.classList.toggle('on', i === ch); a.classList.toggle('lit', i <= ch); if (i === ch) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
  let len = 0; for (let i = 1; i < 7; i++) len += lens0[i] * clamp(S - i + 1); $('#starLit').style.setProperty('--len', len);
  const right = s === 2; scrim.classList.toggle('right', right); scrim.classList.toggle('corner', s === 3 || s === 4);
  const sc = max(smooth(1.08, 1.2, S) - smooth(1.8, 1.9, S), smooth(2.15, 2.28, S) - smooth(2.82, 2.9, S), smooth(5.14, 5.26, S) - smooth(5.76, 5.84, S), (tall ? .85 : .6) * (smooth(3.1, 3.15, S) - smooth(4.95, 5, S)), tall ? .7 * smooth(6.4, 6.6, S) : 0);
  scrim.style.setProperty('--scrim', clamp(sc).toFixed(3));
  voidEl.style.opacity = (smooth(5.965, 5.995, S) - smooth(6.0, 6.09, S)).toFixed(3);
};
const clock = $('#clock'), tick = () => (clock.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit' }).format(new Date())); tick(); setInterval(tick, 20000);

/* ============ 11. input & sound ============ */
const mouse = new THREE.Vector2(9, 9), mouseTo = new THREE.Vector2(9, 9), ray = new THREE.Raycaster(), sway = new THREE.Vector2();
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mouseTo.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / seenH * 2); if (mouse.x > 5) mouse.copy(mouseTo); }, { passive: true });
const hit = e => {
  if (shopOn < 0 || e.target.closest('a, button')) return null;
  ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / seenH * 2), camera);
  const m = panels[shopOn]; return m.userData.href && ray.intersectObject(m).length ? m : null;
};
addEventListener('click', e => { const m = hit(e); if (m) open(m.userData.href, '_blank', 'noopener'); });
addEventListener('pointermove', e => { document.body.style.cursor = e.pointerType !== 'touch' && hit(e) ? 'pointer' : ''; }, { passive: true });

// hold to charge, let go for the shockwave
const auraBtn = $('#aura'), auraTxt = $('#auraTxt'); let holding = false, charge = 0, burst = 0, burstV = 0;
const hold = e => { if (e.type === 'keydown' && (e.repeat || !/^( |Enter)$/.test(e.key))) return; e.preventDefault(); holding = true; if (e.pointerId != null) auraBtn.setPointerCapture(e.pointerId); };
const release = () => { if (!holding) return; holding = false; if (charge > .35) { burstV = 3.4 * charge; boom(charge); if (navigator.vibrate) navigator.vibrate(40); } };
auraBtn.addEventListener('pointerdown', hold); auraBtn.addEventListener('keydown', hold);
['pointerup', 'pointercancel', 'keyup', 'blur'].forEach(t => auraBtn.addEventListener(t, release)); auraBtn.addEventListener('contextmenu', e => e.preventDefault());

// sound is made on the spot: a slow chord, wind that follows the speed, and a riser for the aura
let au = null; const soundBtn = $('#sound');
const makeSound = () => {
  const c = new (window.AudioContext || window.webkitAudioContext)(), out = c.createGain(), low = c.createBiquadFilter(); out.gain.value = 0; low.type = 'lowpass'; low.frequency.value = 420; low.Q.value = 2; out.connect(c.destination); low.connect(out);
  [55, 82.4, 110.2, 164.6, 220.5, 277].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = i < 2 ? 'sawtooth' : 'triangle'; o.frequency.value = f; o.detune.value = (i % 2 ? 6 : -6); g.gain.value = .05; l.frequency.value = .05 + i * .023; lg.gain.value = .03; l.connect(lg).connect(g.gain); o.connect(g).connect(low); o.start(); l.start(); });
  const b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
  const n = c.createBufferSource(), bp = c.createBiquadFilter(), wind = c.createGain(); n.buffer = b; n.loop = true; bp.type = 'bandpass'; bp.frequency.value = 400; bp.Q.value = .8; wind.gain.value = 0; n.connect(bp).connect(wind).connect(out); n.start();
  const r = c.createOscillator(), rg = c.createGain(); r.type = 'sawtooth'; r.frequency.value = 70; rg.gain.value = 0; r.connect(rg).connect(low); r.start();
  return { c, out, low, bp, wind, r, rg, on: false };
};
const boom = p => { if (!au || !au.on) return; const c = au.c, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, c.currentTime); o.frequency.exponentialRampToValueAtTime(28, c.currentTime + .9); g.gain.setValueAtTime(.7 * p, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + 1.3); o.connect(g).connect(au.out); o.start(); o.stop(c.currentTime + 1.4); };
soundBtn.addEventListener('click', () => { au = au || makeSound(); au.c.resume(); au.on = !au.on; au.out.gain.setTargetAtTime(au.on ? .5 : 0, au.c.currentTime, .5); soundBtn.textContent = au.on ? 'Sound on' : 'Sound off'; soundBtn.setAttribute('aria-pressed', au.on); });

/* ============ 12. loop ============ */
let seenW = 0, seenH = 0, seenD = 0;
const size = () => {
  // the canvas covers the tallest view, so a phone's address bar sliding away does not resize the picture
  const w = innerWidth, h = $('#sky').clientHeight; vh = innerHeight; tops = sections.map(s => s.offsetTop); if (w === seenW && h === seenH && dpr === seenD) return; seenW = w; seenH = h; seenD = dpr;
  camera.aspect = w / h; tall = w / h < 1 || w <= 820; far = w / h < 1 ? 1 + (1 - w / h) * .95 : w / h < 1.5 ? 1.12 : 1;
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h);
  U.uPx.value = h * dpr / FOV; U.uAspect.value = w / h; U.uDpr.value = dpr;
};
size(); addEventListener('resize', () => { size(); draw(0); }); document.fonts.ready.then(size);

// sky tint per chapter: [a, b]
const TINT = [['#3d7a1c', '#4b35c9'], ['#4f9a22', '#5b3fe0'], ['#2c3fae', '#3f8f1f'], ['#5a35d6', '#2f7d1d'], ['#2b5d16', '#3c2fa8'], ['#6a3be0', '#1f3f12'], ['#58a828', '#4a36c4']].map(t => t.map(c => new THREE.Color(c)));
const gm = new THREE.Matrix4(), ge = new THREE.Euler(), v3 = new THREE.Vector3(), prev = new THREE.Vector3();
let late = 0, S = readScroll(), T = 0, last = 0, intro = reduce ? 1 : 0, speed = 0, slow = 0, frames = 0, off = new THREE.Vector2();
const boot = performance.now();

const draw = dt => {
  T += reduce ? dt * .25 : dt; U.uT.value = T;
  const to = readScroll(); S += (to - S) * (1 - exp(-dt * (reduce ? 14 : 4.6))); if (abs(to - S) < .00002) S = to;
  intro = min(1, intro + dt / 2.6); U.uIntro.value = intro;
  U.uM.value = morph(S);

  // aura
  charge = clamp(charge + dt * (holding ? .62 : -1.5)); burst += burstV * dt; burstV -= (burst * 26 + burstV * 4.2) * dt; if (abs(burst) < .001 && abs(burstV) < .01) burst = burstV = 0;
  const glowing = holding || charge > .01; U.uCharge.value = smooth(0, 1, charge); U.uBurst.value = max(0, burst);
  auraBtn.style.setProperty('--c', charge.toFixed(3)); if (glowing) auraTxt.textContent = holding ? charge >= 1 ? 'Now let go' : 'Keep holding' : 'Hold to raise my aura'; else if (auraTxt.textContent !== 'Hold to raise my aura') auraTxt.textContent = 'Hold to raise my aura';
  U.uPhoto.value = smooth(1.03, 1.2, S) * (1 - smooth(1.77, 1.87, S));
  shade.visible = U.uPhoto.value > 0; playFilm(S > .95 && S < 1.9); filmU.value = clamp(filmU.value + (filmReady ? dt * 3 : 0));
  auraU.uShow.value = smooth(.72, 1.1, S) * (1 - smooth(1.8, 1.94, S));

  // camera
  flight(S); speed = lerp(speed, clamp((prev.z - pos.z) / max(dt, .001), -260, 260), .18); prev.copy(pos); const fast = reduce ? 0 : speed;
  const shake = reduce ? 0 : U.uCharge.value * .06 + max(0, burst) * .25;
  sway.lerp(mouse.x > 5 ? v3.set(0, 0, 0) : mouse, 1 - exp(-dt * 3)); mouse.lerp(mouseTo, 1 - exp(-dt * 12)); U.uMouse.value.copy(coarse ? mouseTo : mouse);
  camera.position.copy(pos); camera.position.x += sway.x * .7 + sin(T * 31) * shake; camera.position.y += sway.y * .45 + sin(T * 37) * shake; camera.lookAt(look); camera.rotateZ(sin(T * .23) * .012 - sway.x * .012 + clamp(fast * .0003, -.03, .03));
  camera.fov = 50 + clamp(abs(fast) * .07, 0, 15); camera.updateProjectionMatrix();
  off.lerp(shift, 1 - exp(-dt * 5)); camera.setViewOffset(seenW, seenH, tall ? 0 : -off.x * seenW, -off.y * seenH, seenW, seenH);
  camera.updateMatrixWorld();

  // sky
  const s = min(6, floor(S)), f = smooth(.75, 1, S - s), a = TINT[s], b = TINT[min(6, s + 1)]; skyU.uA.value.copy(a[0]).lerp(b[0], f); skyU.uB.value.copy(a[1]).lerp(b[1], f); skyU.uTurn.value = S * .7;
  sky.position.copy(camera.position); stars.position.copy(camera.position); stars.rotation.y = S * .05; streaks.position.copy(camera.position); speedU.uZ.value = camera.position.z; speedU.uV.value = fast;

  // globe: starts over Sri Lanka, drifts west to show Europe
  const g = smooth(1.9, 2.2, S) * (1 - smooth(2.86, 3, S)); globe.visible = g > .001;
  ge.set(.12, (-90 - lerp(92, 34, smooth(2.2, 2.85, S))) * PI / 180 + sin(T * .2) * .03, 0); gm.makeRotationFromEuler(ge); U.uGlobe.value.setFromMatrix4(gm);
  if (globe.visible) { globe.rotation.copy(ge); globe.updateMatrixWorld(); sea.material.uniforms.uShow.value = g; arcU.uDraw.value = smooth(2.26, 2.72, S) * g; }
  labels.forEach(({ s: el, p }, i) => {
    let o = globe.visible ? smooth(2.24 + i * .05, 2.3 + i * .05, S) * (1 - smooth(2.8, 2.87, S)) : 0;
    if (o > 0) { v3.copy(p).applyMatrix4(globe.matrixWorld); const facing = v3.clone().sub(GLOBE).normalize().dot(camera.position.clone().sub(GLOBE).normalize()); o *= smooth(.3, .42, facing); v3.project(camera); el.style.transform = `translate(${((v3.x + 1) / 2 * innerWidth + 14).toFixed(1)}px, ${((1 - v3.y) / 2 * seenH - 12).toFixed(1)}px)`; }
    el.style.opacity = o.toFixed(2);
  });

  // years
  gates.forEach((q, i) => {
    const d = pos.z - q.z, o = s === 3 || (s === 2 && S > 2.85) || s === 4 ? smooth(37, 24, d) * smooth(5, 11, d) * smooth(3.09, 3.14, S) : 0, r = smooth(78, 50, d) * smooth(-4, 1, d); q.g.visible = r > .002 && S > 2.9 && S < 4.2; if (!q.g.visible) return;
    q.u.uA.value = o; q.ring.material.opacity = r; q.ring2.material.opacity = r; q.ring2.rotation.z = T * .5 + i; const pop = lerp(.8, 1, smooth(60, 32, d)) * (tall ? .62 : 1); q.year.scale.setScalar(pop); q.year.rotation.z = (1 - smooth(60, 26, d)) * .2 * (i % 2 ? 1 : -1);
  });

  // stores
  const u = s === 4 ? storeAt(S - 4) : s < 4 ? -1 : N; if (S > 3.2 && S < 5) for (let i = 0; i < 5; i++) wantShop(clamp(floor(u) + i - 1, 0, N - 1));
  panels.forEach((m, i) => {
    const q = m.userData, d = pos.z - q.z; m.visible = S > 3.9 && S < 5.1 && d < 62 && d > 1.5; if (!m.visible) return;
    panelSpot(m, m.position); const on = 1 - smooth(.28, .75, abs(u - i)), k = tall ? clamp(camera.aspect * 1.04, .42, .9) : clamp(camera.aspect / 1.6, .8, 1.06), n = m.material.uniforms;
    m.position.y += sin(T * .7 + i) * .12; m.scale.setScalar(k * lerp(.9, 1, on)); m.rotation.set(sway.y * .05 * on, -m.position.x * .045 * (1 - on * .55) + sway.x * .09 * on, sin(q.a) * .05 * (1 - on));
    n.uA.value = smooth(60, 34, d) * smooth(1.6, 6.2, d) * smooth(4.034, 4.056, S); n.uOn.value = on; n.uBend.value = clamp(fast * .006, -.6, .6);
    n.uIn.value = q.loaded && d < 40 ? min(1, n.uIn.value + dt * 1.1) : d > 44 ? 0 : n.uIn.value;
  });

  // black hole & last window
  const hs = smooth(4.97, 5.2, S) * (1 - smooth(6.04, 6.1, S)); hole.visible = photon.visible = hs > .001; photon.material.uniforms.uShow.value = hs * smooth(4.6, 9, camera.position.distanceTo(HOLE)); photon.quaternion.copy(camera.quaternion); hole.scale.setScalar(max(.001, smooth(4.97, 5.2, S)));
  glow.visible = S > 6; glow.material.uniforms.uShow.value = smooth(6.2, 6.6, S);

  lens.uniforms.uDark.value = S < 6 ? 1 - smooth(5.93, 5.985, S) : smooth(6, 6.2, S);   // falling into the hole fades to black, the last chapter fades back in lens.uniforms.uV.value = clamp(abs(fast) / 120 + U.uCharge.value * .5 + max(0, burst) * 1.5); bloom.strength = (S > 5 && S < 6.05 ? .3 : .42) + max(0, burst) * .3;
  page(S); composer.render(dt);
  if (au && au.on) { const t = au.c.currentTime, v = clamp(abs(speed) / 70); au.wind.gain.setTargetAtTime(v * .5, t, .15); au.bp.frequency.setTargetAtTime(260 + v * 1500, t, .2); au.low.frequency.setTargetAtTime(420 + v * 900 + charge * 2600, t, .2); au.rg.gain.setTargetAtTime(charge * .12, t, .08); au.r.frequency.setTargetAtTime(70 + charge * 260, t, .08); }
};
const frame = now => {
  requestAnimationFrame(frame); if (document.hidden) { last = 0; return; }
  const raw = last ? (now - last) / 1000 : .016; last = now; draw(min(raw, .05));
  // too slow for this device: render fewer pixels, then drop the glow, then some of the dust
  if (now - boot > 3000 && raw < .5) { frames++; slow += raw; if (frames === 50) { late = slow / 50 > .0245 ? late + 1 : 0; if (late > 1) { late = 0; if (dpr > .9) { dpr = max(.85, dpr * .82); size(); draw(0); } else if (bloom.enabled) bloom.enabled = false; else geo.setDrawRange(0, floor(COUNT * .55)); } frames = slow = 0; } }
};
flight(S); prev.copy(pos); off.copy(shift); renderer.compile(scene, camera); wantShop(0); wantShop(1);
// a #link from outside opens the right chapter
const want = chapters.findIndex(a => a.hash === location.hash); if (want > 0) { scrollTo(0, scrollFor(STOP[want])); S = STOP[want]; intro = 1; }
requestAnimationFrame(t => { last = t; draw(.016); html.classList.add('ready'); requestAnimationFrame(frame); });
window.SPACE = { get S() { return S; }, get dpr() { return dpr; }, go: goTo, at: v => scrollTo(0, scrollFor(v)), hold: v => { holding = v; if (!v) release(); } };
}

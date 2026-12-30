/* LaundroCare download page: the 3D stage. One three.js scene, fixed behind the words: the LaundroCare washing
   machine (js/machine.js) in its blue aura, a soft floor, bubbles of light, and the real app screens as glass
   views placed in 3D with CSS3DRenderer (real <img> elements, so they stay sharp and also work from file://).
   js/site.js moves everything with GSAP: it tweens the numbers in stage.state, and every frame this file turns
   them into the camera, the machine and the glass views. Classic script, no modules: it works from the file too.

   LCStage.start(THREE, { canvas, cssEl, tier: 'hi'|'lo', pics }) returns the stage, or throws. */
(function () {
  'use strict';
  var DEG = Math.PI / 180;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var ease = function (t) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  /* the night and the blue light of the app (src/styles/tokens.css) */
  var COL = { deep: '#050a0f', night: '#0a0f14', blue: '#1670ee', now: '#2f8dff', sky: '#7cc0ff', ice: '#d9f1ff', cool: '#29b6c9' };

  /* the aura: a full-screen layer drawn first. Its light gathers round the machine (uC, its place on screen),
     breathes slowly, cools (uCool) and dims (uDark) with the shots. */
  var AURA_V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }';
  var AURA_F = [
    'uniform vec2 uRes; uniform vec2 uC; uniform float uT, uAura, uCool, uDark, uR;',
    'uniform vec3 uDeep, uNight, uBlue, uCyan, uSky;',
    'varying vec2 vUv;',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
    'void main(){',
    '  float asp = uRes.x / uRes.y;',
    '  vec2 p = (vUv - uC) * vec2(asp, 1.0);',
    '  float r2 = dot(p, p), R = uR * uR;',
    '  float core = exp(-r2 / R), wide = exp(-r2 / (R * 4.5));',
    '  float n = 0.5 + 0.5 * sin(p.x * 3.1 + uT * 0.21) * sin(p.y * 2.6 - uT * 0.16 + p.x);',
    '  vec3 blue = mix(uBlue, uCyan, uCool);',
    '  vec3 col = mix(uDeep, uNight, smoothstep(0.0, 1.0, vUv.y) * 0.8);',
    '  col += blue * (core * 0.40 + wide * 0.09) * uAura * (0.82 + 0.18 * n);',
    '  col += uSky * exp(-r2 / (R * 0.18)) * 0.05 * uAura;',
    '  vec2 q = (vUv - 0.5) * vec2(asp * 0.75, 1.0);',
    '  col *= mix(0.3, 1.0, smoothstep(1.0, 0.2, length(q)));',
    '  col *= 1.0 - uDark;',
    '  col += (hash(gl_FragCoord.xy + fract(uT)) - 0.5) * 0.0011;',
    '  gl_FragColor = vec4(max(col, 0.0), 1.0);',
    '  #include <colorspace_fragment>',
    '}'
  ].join('\n');

  /* the floor: no surface, only the aura's light on it and the machine's soft shadow */
  var FLOOR_V = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
  var FLOOR_F = [
    'uniform vec3 uC, uBlue, uCyan; uniform float uH, uAura, uCool, uShadow; uniform vec2 uFoot;',
    'varying vec3 vW;',
    'void main(){',
    '  vec2 d = (vW.xz - uC.xz) / uH;',
    '  float r = length(d);',
    '  float glow = exp(-r * r * 1.6) * 0.30 * uAura + exp(-r * r * 0.35) * 0.06 * uAura;',
    '  float sh = exp(-pow(length(d / uFoot), 2.0) * 2.2) * uShadow;',
    '  vec3 col = mix(uBlue, uCyan, uCool) * glow;',
    '  float a = clamp(glow * 1.4 + sh * 0.85, 0.0, 1.0) * smoothstep(4.5, 0.8, r);',
    '  gl_FragColor = vec4(col * (1.0 - sh), a);',
    '  #include <colorspace_fragment>',
    '}'
  ].join('\n');

  /* bubbles of light rising slowly round the machine, glassy like the plus button on its door */
  var BUB_V = [
    'attribute float aSeed; uniform float uT, uH, uSize, uVh; varying float vA;',
    'void main(){',
    '  vec3 p = position;',
    '  float sp = 0.035 + 0.05 * fract(aSeed * 7.13);',
    '  p.y = mod(p.y + uT * sp * uH, 1.7 * uH) - 0.05 * uH;',
    '  p.x += sin(uT * 0.31 + aSeed * 6.283) * 0.05 * uH;',
    '  p.z += cos(uT * 0.27 + aSeed * 4.1) * 0.05 * uH;',
    '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
    '  gl_Position = projectionMatrix * mv;',
    '  gl_PointSize = uSize * uH * (0.35 + fract(aSeed * 3.7)) * projectionMatrix[1][1] * uVh * 0.5 / -mv.z;',
    '  vA = smoothstep(0.0, 0.2 * uH, p.y) * smoothstep(1.65 * uH, 1.2 * uH, p.y) * (0.45 + 0.55 * fract(aSeed * 9.1));',
    '}'
  ].join('\n');
  var BUB_F = [
    'uniform vec3 uCol; uniform float uAlpha; uniform vec2 uFree; uniform vec2 uPx; varying float vA;',
    'void main(){',
    '  vec2 c = gl_PointCoord * 2.0 - 1.0; float r = length(c);',
    '  if (r > 1.0) discard;',
    '  vec2 f = gl_FragCoord.xy / uPx;',
    '  float keep = smoothstep(uFree.x - 0.02, uFree.x + 0.05, f.x) * smoothstep(uFree.y + 0.02, uFree.y - 0.05, f.x) * smoothstep(0.88, 0.8, f.y);',
    '  float ring = smoothstep(0.72, 0.93, r) * smoothstep(1.0, 0.93, r);',
    '  float hl = smoothstep(0.32, 0.0, length(c - vec2(-0.34, 0.36)));',
    '  float a = (ring * 0.55 + hl * 0.7 + 0.05) * vA * uAlpha * keep;',
    '  gl_FragColor = vec4(uCol * a, a);',
    '  #include <colorspace_fragment>',
    '}'
  ].join('\n');

  function start(THREE, opts) {
    var hi = opts.tier === 'hi';
    var canvas = opts.canvas;
    var W = window.innerWidth, H = window.innerHeight;

    /* ---------------- renderer, scene, camera ---------------- */
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !hi, alpha: false, powerPreference: 'high-performance', stencil: false });
    var pr = Math.min(window.devicePixelRatio || 1, hi ? 1.5 : 1);
    renderer.setPixelRatio(pr);
    renderer.setSize(W, H, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; // what js/machine.js is made for
    renderer.toneMappingExposure = 1;
    renderer.setClearColor(new THREE.Color(COL.deep), 1);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 400);

    /* light: a soft key from the front left, the blue aura on the edges from behind, a cool fill. L holds the
       strengths (the machine's own reflections do most of the work); the glow (bloom) takes only what is
       brighter than L.thr, so the white body stays clean while the water, the display and the edges glow. */
    var L = { key: 1.3, rimL: 80, rimR: 105, fill: 0.3, bloom: 0.55, thr: 0.9, radius: 0.55 };
    var key = new THREE.DirectionalLight(0xfff4ea, L.key); key.position.set(-6, 8, 8);
    /* the blue rims are near lamps behind the machine that move and turn with it (added to its rig below), kept
       lower than its top (3.81): their light fades down each side, so the sides are not one flat shade. The right
       one stands further back (and brighter), so its glint is not mirrored on the side into the money shot. */
    var rimL = new THREE.PointLight(new THREE.Color(COL.now), L.rimL, 0, 2); rimL.position.set(-6.1, 2.6, -4.2);
    var rimR = new THREE.PointLight(new THREE.Color(COL.sky), L.rimR, 0, 2); rimR.position.set(4.6, 2.9, -6.6);
    var fill = new THREE.HemisphereLight(0xbcd8ff, 0x05080c, L.fill);
    scene.add(key, fill);

    /* the aura layer */
    var col = function (c) { return new THREE.Color(c); };
    var auraU = {
      uRes: { value: new THREE.Vector2(W, H) }, uC: { value: new THREE.Vector2(0.62, 0.5) }, uT: { value: 0 },
      uAura: { value: 0 }, uCool: { value: 0 }, uDark: { value: 0 }, uR: { value: 0.42 },
      uDeep: { value: col(COL.deep) }, uNight: { value: col(COL.night) }, uBlue: { value: col(COL.blue) }, uCyan: { value: col(COL.cool) }, uSky: { value: col(COL.sky) }
    };
    var aura = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: auraU, vertexShader: AURA_V, fragmentShader: AURA_F, depthTest: false, depthWrite: false }));
    aura.frustumCulled = false; aura.renderOrder = -10;
    scene.add(aura);

    /* ---------------- the machine (js/machine.js): it makes its own reflections, a dark studio with the
       aura's blue. Without it there is no stage: js/site.js shows the plain page. ---------------- */
    if (!window.LCMachine || typeof window.LCMachine.build !== 'function') { renderer.dispose(); throw new Error('js/machine.js is missing'); }
    var M = window.LCMachine.build(THREE, { renderer: renderer, quality: hi ? 'high' : 'low' });
    if (!M || !M.group) { renderer.dispose(); throw new Error('js/machine.js made no machine'); }
    var made = 'machine.js';
    var rig = new THREE.Group();   // moves and turns the machine for the shots
    var turn = new THREE.Group();  // faces it to the camera (+z) and stands it on the floor
    turn.add(M.group); rig.add(turn, rimL, rimR); scene.add(rig);
    var bbox = function (o) { o.updateWorldMatrix(true, true); return new THREE.Box3().setFromObject(o); };
    var box = bbox(M.group);
    var c0 = box.getCenter(new THREE.Vector3());
    if (M.door && M.door.isObject3D && bbox(M.door).getCenter(new THREE.Vector3()).z < c0.z - 1e-4) turn.rotation.y = Math.PI;
    box = bbox(M.group);
    var size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
    turn.position.set(-mid.x, -box.min.y, -mid.z);
    var h = size.y; // the machine's height: the unit of every shot
    /* points of the machine for the shots, in machine heights from its middle (0, h/2, 0) */
    function anchor(o, fx, fy, fz) {
      var p = o && o.isObject3D && !bbox(o).isEmpty() ? bbox(o).getCenter(new THREE.Vector3()) : new THREE.Vector3(fx * size.x, fy * h, fz * size.z);
      return { x: p.x / h, y: (p.y - h / 2) / h, z: p.z / h };
    }
    turn.updateMatrixWorld(true);
    function given(v) { if (!v || !v.isVector3) return null; var p = v.clone(); M.group.localToWorld(p); return { x: p.x / h, y: (p.y - h / 2) / h, z: p.z / h }; }
    var MA = M.anchors || {};
    var A = {
      door: given(MA.door) || anchor(M.door, 0, 0.42, 0.5), display: given(MA.display) || anchor(M.display, 0.25, 0.9, 0.5), dial: given(MA.dial) || anchor(M.dial, 0, 0.9, 0.5),
      width: size.x / h, depth: size.z / h,
      doorR: M.door && M.door.isObject3D ? bbox(M.door).getSize(new THREE.Vector3()).y / 2 / h : 0.26
    };
    A.doorR = clamp(A.doorR, 0.12, 0.4);
    scene.fog = new THREE.Fog(new THREE.Color(COL.deep), 6 * h, 16 * h);

    /* ---------------- the floor and the bubbles ---------------- */
    var floorU = {
      uC: { value: new THREE.Vector3() }, uH: { value: h }, uAura: { value: 0 }, uCool: { value: 0 }, uShadow: { value: 0.85 },
      uFoot: { value: new THREE.Vector2(A.width * 0.62, A.depth * 0.6) }, uBlue: { value: col(COL.blue) }, uCyan: { value: col(COL.cool) }
    };
    var floor = new THREE.Mesh(new THREE.PlaneGeometry(h * 14, h * 14), new THREE.ShaderMaterial({ uniforms: floorU, vertexShader: FLOOR_V, fragmentShader: FLOOR_F, transparent: true, depthWrite: false }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0.001 * h; floor.renderOrder = -5;
    scene.add(floor);

    var seed = 7;
    var rnd = function () { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    var NB = hi ? 170 : 70;
    var bp = new Float32Array(NB * 3), bs = new Float32Array(NB);
    for (var i = 0; i < NB; i++) {
      var ang = rnd() * Math.PI * 2, rad = h * (0.5 + rnd() * 1.7);
      bp[i * 3] = Math.cos(ang) * rad; bp[i * 3 + 1] = rnd() * 1.7 * h; bp[i * 3 + 2] = Math.sin(ang) * rad * 0.8 - 0.3 * h;
      bs[i] = rnd();
    }
    var bubG = new THREE.BufferGeometry();
    bubG.setAttribute('position', new THREE.BufferAttribute(bp, 3));
    bubG.setAttribute('aSeed', new THREE.BufferAttribute(bs, 1));
    var bubU = { uT: { value: 0 }, uH: { value: h }, uSize: { value: 0.038 }, uVh: { value: H * pr }, uCol: { value: col(COL.ice) }, uAlpha: { value: 0 }, uFree: { value: new THREE.Vector2(0, 1) }, uPx: { value: new THREE.Vector2(W * pr, H * pr) } };
    var bubbles = new THREE.Points(bubG, new THREE.ShaderMaterial({ uniforms: bubU, vertexShader: BUB_V, fragmentShader: BUB_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    bubbles.frustumCulled = false;
    scene.add(bubbles);

    /* ---------------- the glass views: real pictures placed in 3D (CSS3DRenderer) ----------------
       They are copies for the eye only (alt="", in an aria-hidden layer); the real pictures, with their alt
       text, stay in the page beside their words. A copy loads only when it is about to be seen. */
    var css = new THREE.CSS3DRenderer({ element: opts.cssEl });
    css.setSize(W, H);
    var cssScene = new THREE.Scene();
    var pics = opts.pics || {};
    function el(tag, cls, inner) { var e = document.createElement(tag); e.className = cls; if (inner) e.innerHTML = inner; return e; }
    function copyImg(src, w) {
      var c = document.createElement('img');
      c.alt = ''; c.decoding = 'async'; c.draggable = false; c.width = w;
      c.height = Math.round(w * (+src.getAttribute('height') || 1) / (+src.getAttribute('width') || 1));
      c.setAttribute('sizes', w + 'px');
      c.lcSrc = src.getAttribute('src'); c.lcSet = src.getAttribute('srcset');
      return c;
    }
    function wake(img) { if (img.lcSrc) { if (img.lcSet) img.setAttribute('srcset', img.lcSet); img.setAttribute('src', img.lcSrc); img.lcSrc = null; } }
    function view(e, img) { var o = new THREE.CSS3DObject(e); o.visible = false; cssScene.add(o); return { o: o, e: e, img: img }; }
    var stepV = (pics.steps || []).map(function (src) {
      var c = copyImg(src, 698), e = el('div', 'g3 g-step'); e.appendChild(c); return view(e, c);
    });
    var scrV = (pics.screens || []).map(function (src) {
      var c = copyImg(src, 1440), e = el('div', 'g3 g-screen', '<div class="tb"><i></i><i></i><i></i><span>LaundroCare</span></div>'); e.appendChild(c); return view(e, c);
    });
    /* work together: the phone page, in a simple phone frame (css/site.css .phone-f) */
    var phoneV = (pics.phone || []).slice(0, 1).map(function (src) {
      var c = copyImg(src, 390), e = el('div', 'g3 g-phone phone-f'); e.appendChild(c); return view(e, c);
    })[0] || null;
    var orbEl = el('a', 'g3 g-orb', '<i class="halo"></i><i class="halo"></i><span class="orb"><svg viewBox="0 0 24 24"><path d="M12 4.5v11M7.5 11 12 15.5l4.5-4.5M5.5 19.5h13"/></svg></span><span class="lab">Download for Mac</span>');
    orbEl.href = '#download'; orbEl.tabIndex = -1; orbEl.setAttribute('aria-hidden', 'true');
    var orbV = view(orbEl, null);
    /* 3 s after the start every copy loads quietly, so no view is an empty glass box when it first comes */
    setTimeout(function () { stepV.concat(scrV, phoneV ? [phoneV] : []).forEach(function (v) { wake(v.img); }); }, 3000);
    var orbScale = (A.doorR * 2 * h * 0.56) / 460;
    var phoneScale = (0.98 * h) / 872; // the glass phone (418 × 872 px) stands almost as tall as the machine
    var scrScale = (1.05 * h) / 1440;
    var frontR = 1.55; // how far the front screen stands before the machine (machine heights), set by shot('screens')
    var V3 = function () { return new THREE.Vector3(); };
    var tmp = V3(), tmp2 = V3();
    /* where the step views come to the front: on the line from the door to the camera of the order shot */
    var spot = { from: V3(), pos: V3(), exit: V3(), q: new THREE.Quaternion(), scale: 1 };
    function place(orderShot) {
      var c = camFrom(orderShot, { pos: V3(), look: V3() });
      var see = new THREE.PerspectiveCamera(orderShot.fov, W / H, 0.05, 400);
      see.position.copy(c.pos); see.lookAt(c.look);
      see.setViewOffset(W, H, -orderShot.sx * W, -orderShot.sy * H, W, H); see.updateMatrixWorld();
      spot.from.set(A.door.x * h, h / 2 + A.door.y * h, A.door.z * h);
      var o = new THREE.Object3D(); o.position.copy(c.look); o.lookAt(c.pos); // faces the camera: x is its right, y its up
      var right = V3().set(1, 0, 0).applyQuaternion(o.quaternion), up = V3().set(0, 1, 0).applyQuaternion(o.quaternion);
      var base = spot.from.clone().lerp(c.pos, 0.4), d = base.distanceTo(c.pos);
      var ph = 0.56 * 2 * d * Math.tan(orderShot.fov * DEG / 2), pw = ph * 698 / 868;
      spot.scale = ph / 868;
      /* it stops in front of the door's upper right, so the door it came from stays in sight, as far right as
         the free part of the frame allows */
      var edge = V3(), x1 = orderShot.f1 - 0.025;
      for (var k = 0.42; k >= 0; k -= 0.03) {
        spot.pos.copy(base).addScaledVector(right, k * pw).addScaledVector(up, 0.06 * h);
        edge.copy(spot.pos).addScaledVector(right, pw / 2).project(see);
        if ((edge.x + 1) / 2 <= x1) break;
      }
      o.position.copy(spot.pos); o.lookAt(c.pos); spot.q.copy(o.quaternion);
      right.set(1, 0, 0).applyQuaternion(spot.q); var back = up.copy(c.pos).sub(spot.pos).normalize();
      spot.exit.copy(spot.pos).addScaledVector(right, ph * 0.95).addScaledVector(back, -0.25 * h);
    }
    function updSteps() {
      var on = state.stepsOn, k = state.steps;
      for (var i = 0; i < stepV.length; i++) {
        var v = stepV[i], d = k - i, vis = on > 0.002 && d > -1 && d < 1;
        v.o.visible = vis;
        if (!vis) continue;
        wake(v.img);
        var t, sc, op, yaw;
        if (d <= 0) { t = ease(d + 1); v.o.position.copy(spot.from).lerp(spot.pos, t); sc = mix(0.2, 1, t); op = smooth((d + 1) * 2.4); yaw = mix(-16, 0, t); }
        else { t = ease(d); v.o.position.copy(spot.pos).lerp(spot.exit, t); sc = mix(1, 0.86, t); op = 1 - smooth(d * 1.5); yaw = mix(0, -32, t); }
        v.o.quaternion.copy(spot.q); v.o.rotateY(yaw * DEG);
        v.o.scale.setScalar(spot.scale * sc);
        v.e.style.opacity = (op * on).toFixed(3);
      }
    }
    /* the five screens on a ring round the machine; the one in front comes forward */
    function updScreens() {
      var on = state.screensOn, k = state.screens, n = scrV.length, step = 2 * Math.PI / n;
      for (var i = 0; i < n; i++) {
        var v = scrV[i], a = (i - k) * step;
        a = Math.atan2(Math.sin(a), Math.cos(a));
        var aa = Math.abs(a), vis = on > 0.002 && aa < 1.75;
        v.o.visible = vis;
        if (!vis) continue;
        wake(v.img);
        var front = Math.max(0, 1 - aa / step), R = (0.95 + (frontR - 0.95) * smooth(front)) * h;
        /* the one in front sits on the line from the camera to the machine's middle, so the machine stays
           wholly behind it, also where the camera stands further back (narrow windows) */
        var mid = h * 0.5 + rig.position.y, along = R / Math.max(1e-3, Math.hypot(camera.position.x - rig.position.x, camera.position.z - rig.position.z));
        v.o.position.set(rig.position.x + Math.sin(a) * R, mix(h * 0.56 + rig.position.y, mid + (camera.position.y - mid) * along, smooth(front)), rig.position.z + Math.cos(a) * R);
        v.o.rotation.set(0, a, 0);
        v.o.scale.setScalar(scrScale * (0.76 + 0.24 * smooth(front)));
        var op = aa < 1.26 ? 1 - 0.45 * smooth(aa / 1.26) : 0.55 * (1 - smooth((aa - 1.26) / 0.45));
        v.e.style.opacity = (op * on).toFixed(3);
      }
    }
    /* the glass phone: it rises beside the machine and turns to the camera as the "together" shot comes, and sinks
       back as it goes (state.phone, 0 to 1, moves with the camera) */
    var phoneAt = { pos: V3(), q: new THREE.Quaternion() };
    function updPhone() {
      if (!phoneV) return;
      var k = state.phone, vis = k > 0.002;
      phoneV.o.visible = vis;
      if (!vis) return;
      wake(phoneV.img);
      var t = ease(k);
      phoneV.o.position.copy(phoneAt.pos); phoneV.o.position.y -= (1 - t) * 0.4 * h;
      phoneV.o.quaternion.copy(phoneAt.q); phoneV.o.rotateY((1 - t) * -24 * DEG);
      phoneV.o.scale.setScalar(phoneScale * mix(0.88, 1, t));
      phoneV.e.style.opacity = smooth((k - 0.3) / 0.55).toFixed(3);
    }
    /* the glass orb on the door, turning and moving with the machine */
    function updOrb() {
      var on = state.orb * smooth(state.intro * 1.6 - 0.6);
      orbV.o.visible = on > 0.01;
      if (!orbV.o.visible) return;
      orbV.o.position.set(A.door.x * h, h / 2 + A.door.y * h, A.door.z * h + 0.03 * h).applyMatrix4(rig.matrixWorld);
      orbV.o.quaternion.copy(rig.quaternion);
      orbV.o.scale.setScalar(orbScale);
      orbEl.style.opacity = on.toFixed(3);
    }

    /* ---------------- the numbers that js/site.js moves with GSAP, and the shots ----------------
       Camera: az and el (degrees round the point it looks at), dist (machine heights), fov, roll, sx and sy
       (where that point sits in the frame, as a part of the width and height, from the middle), lx ly lz (the
       point, in machine heights from the machine's middle). Machine: mx my mz (machine heights), myaw (degrees).
       Light: aura, cool, dark, expo, bloom, bub (bubbles). Views: steps (which step is in front, 0 to 4, with
       -1 still in the door), stepsOn, screens (0 to 4), screensOn, orb, phone (the glass phone of "together").
       intro: the opening, 0 (black) to 1. */
    var state = {
      az: 18, el: 5, dist: 2.4, fov: 30, roll: 0, sx: 0.16, sy: 0, lx: 0, ly: 0, lz: 0,
      mx: 0, my: 0, mz: 0, myaw: 0, aura: 1, cool: 0, dark: 0, expo: 1, bloom: 1, bub: 1, spin: 1, f0: 0, f1: 1, intro: 0,
      steps: -1, stepsOn: 0, screens: 0, screensOn: 0, orb: 0, phone: 0
    };
    var BASE = { az: 0, el: 6, dist: 2.4, fov: 30, roll: 0, lx: 0, ly: 0, lz: 0, mx: 0, my: 0, mz: 0, myaw: 0, aura: 1, cool: 0, dark: 0, expo: 1, bloom: 1, bub: 1, spin: 1, stepsOn: 0, screensOn: 0, orb: 0, phone: 0 };
    var SHOTS = {
      hero: { az: 18, el: 5, dist: 2.3, orb: 1 },
      about: { az: -42, el: 12, dist: 2.2, roll: -1.2, aura: 0.9 },
      order: { look: 'door', az: 12, el: 3, dist: 1.3, aura: 1.05, stepsOn: 1, sw: 0.95 },
      screens: { az: 0, el: 4, dist: 3.4, aura: 0.85, screensOn: 1, sw: 1.85, bub: 0.6 },
      prices: { look: 'display', az: 27, el: 13, dist: 0.6, aura: 0.75, sw: 0.62, bloom: 1.2 },
      money: { az: 48, el: 8, dist: 2.5, aura: 0.95, roll: 1 },
      safe: { az: -22, el: 14, dist: 2.55, aura: 0.7, cool: 1, myaw: -14 },
      /* work together: low, from the machine's right front, the glass phone beside it (pgap: from the machine's
         middle to the phone's, pfwd: how much nearer the camera, pyaw: its turn, all in machine heights and degrees) */
      together: { az: 30, el: 2, dist: 2.3, roll: -0.6, aura: 1, cool: 0.35, bloom: 1.1, phone: 1, sw: 1.3, pgap: 0.5, pfwd: 0.55, pyaw: -14 },
      download: { az: 0, el: 4, dist: 2.05, mz: 0.1, aura: 1.0, bloom: 0.75, orb: 1, sw: 0.8 },
      install: { az: 0, el: 7, dist: 2.6, mz: -5, aura: 0.4, dark: 0.86, expo: 0.7, bub: 0.3 },
      faq: { az: -8, el: 9, dist: 2.6, mz: -9, aura: 0.3, dark: 0.9, expo: 0.6, bub: 0.2 },
      foot: { az: 0, el: 9, dist: 2.6, mz: -12, aura: 0.22, dark: 0.92, expo: 0.55, bub: 0.15 }
    };
    /* the numbers of one shot. lay.free: the part of the frame the words leave free ([left, right], parts of the
       width); the machine goes in its middle, and the camera backs off until it fits there. */
    function shot(name, lay) {
      var s = SHOTS[name] || {}, o = {}, k;
      for (k in BASE) o[k] = BASE[k];
      for (k in s) if (typeof s[k] === 'number') o[k] = s[k];
      var a = s.look === 'door' ? A.door : s.look === 'display' ? A.display : null;
      if (a) { o.lx = a.x; o.ly = a.y; o.lz = a.z; }
      var f0 = lay && lay.free ? lay.free[0] : 0, f1 = lay && lay.free ? lay.free[1] : 1;
      o.sx = (f0 + f1) / 2 - 0.5; o.f0 = f0; o.f1 = f1;
      o.sy = 37 / H; // the middle of the frame below the top bar
      var az = Math.abs(o.az * DEG);
      var sw = s.sw || (A.width * Math.cos(az) + A.depth * Math.sin(az)) * 1.3;
      var need = sw * H / (2 * Math.tan(o.fov * DEG / 2) * Math.max(120, (f1 - f0) * W) * 0.86);
      o.dist = Math.max(o.dist, need);
      /* the screens: the one in front (1.05 machine heights wide) fills 88% of the free part of the frame, big
         enough to read. It stands frontR before the machine: 1.55 machine heights, more when the camera must
         stand further back (narrow windows), so it still looks bigger than the machine and hides it. */
      if (name === 'screens') {
        var ds = (1.05 / 0.88) * H / (2 * Math.tan(o.fov * DEG / 2) * Math.max(120, (f1 - f0) * W));
        frontR = Math.max(1.55, 0.5 * ds + 0.35);
        o.dist = frontR + ds;
      }
      if (name === 'together') placePhone(o, s);
      return o;
    }
    /* the glass phone stands on the camera's right of the machine and a little nearer the camera, turned toward it;
       the camera looks at the middle of the pair, so both sit in the free part of the frame */
    function placePhone(o, s) {
      var az = o.az * DEG, g = s.pgap, fwd = s.pfwd;
      var rx = Math.cos(az), rz = -Math.sin(az), tx = Math.sin(az), tz = Math.cos(az);
      o.lx = rx * g / 2; o.lz = rz * g / 2;
      phoneAt.pos.set((rx * g + tx * fwd) * h, h / 2, (rz * g + tz * fwd) * h);
      var c = camFrom(o, { pos: V3(), look: V3() }), f = new THREE.Object3D();
      f.position.copy(phoneAt.pos); f.lookAt(c.pos); f.rotateY(s.pyaw * DEG);
      phoneAt.q.copy(f.quaternion);
    }
    function camFrom(p, out) {
      out.look.set(p.lx * h, h / 2 + p.ly * h, p.lz * h);
      var d = p.dist * h, az = p.az * DEG, e = p.el * DEG;
      out.pos.set(out.look.x + d * Math.cos(e) * Math.sin(az), out.look.y + d * Math.sin(e), out.look.z + d * Math.cos(e) * Math.cos(az));
      return out;
    }

    /* ---------------- the glow (bloom) on capable machines ---------------- */
    var composer = null, bloom = null;
    /* The edges are smoothed by FXAA after the colours are final (it needs sRGB, so it follows OutputPass), not
       by 4x multisampling: that held about 280 MB of graphics memory on a 2x screen. FXAAPass takes its pixel
       size from composer.setSize. */
    if (hi) {
      var rt = new THREE.WebGLRenderTarget(W * pr, H * pr, { type: THREE.HalfFloatType, samples: 0 });
      composer = new THREE.EffectComposer(renderer, rt);
      composer.setPixelRatio(pr); composer.setSize(W, H);
      composer.addPass(new THREE.RenderPass(scene, camera));
      bloom = new THREE.UnrealBloomPass(new THREE.Vector2(W, H), L.bloom, L.radius, L.thr);
      composer.addPass(bloom);
      composer.addPass(new THREE.OutputPass());
      composer.addPass(new THREE.FXAAPass());
    }

    /* ---------------- every frame: the numbers become the picture ---------------- */
    var cam = { pos: V3(), look: V3() }, cp = { lx: 0, ly: 0, lz: 0, dist: 1, az: 0, el: 0 };
    var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    var blueC = col(COL.now), skyC = col(COL.sky), coolC = col(COL.cool), centre = V3(), away = V3();
    function apply(t) {
      var s = state, e = 1 - Math.pow(1 - clamp(s.intro, 0, 1), 3);
      cp.lx = s.lx; cp.ly = s.ly; cp.lz = s.lz; cp.dist = s.dist;
      cp.az = s.az + ptr.x * 2.4 + Math.sin(t * 0.13) * 0.7;
      cp.el = s.el - ptr.y * 1.5 + Math.sin(t * 0.11) * 0.4;
      camFrom(cp, cam);
      /* the opening: the machine comes forward out of the dark, straight down the line of sight, turning */
      away.copy(cam.look).sub(cam.pos).normalize().multiplyScalar(7 * h * (1 - e));
      rig.position.set(s.mx * h, s.my * h + Math.sin(t * 0.6) * 0.004 * h, s.mz * h).add(away);
      rig.rotation.y = (s.myaw + 32 * (1 - e)) * DEG;
      rig.updateMatrixWorld(true);
      camera.position.copy(cam.pos); camera.lookAt(cam.look);
      if (s.roll) camera.rotateZ(s.roll * DEG);
      camera.fov = s.fov; camera.aspect = W / H;
      camera.setViewOffset(W, H, -s.sx * W, -s.sy * H, W, H);
      camera.updateMatrixWorld();
      var auraK = s.aura * smooth(s.intro * 1.5), lit = 1 - 0.8 * s.dark; // only the calm shots are dark
      centre.set(rig.position.x, rig.position.y + h * 0.5, rig.position.z);
      var dcam = camera.position.distanceTo(centre);
      tmp.copy(centre).project(camera);
      auraU.uC.value.set(tmp.x * 0.5 + 0.5, tmp.y * 0.5 + 0.5);
      auraU.uR.value = clamp(h / (2 * dcam * Math.tan(s.fov * DEG / 2)) * 0.6, 0.14, 0.95);
      auraU.uAura.value = auraK; auraU.uCool.value = s.cool; auraU.uDark.value = s.dark; auraU.uT.value = t;
      floorU.uC.value.copy(rig.position); floorU.uAura.value = auraK; floorU.uCool.value = s.cool; floorU.uShadow.value = 0.85 * smooth(s.intro * 1.3);
      bubU.uT.value = t; bubU.uAlpha.value = s.bub * smooth(s.intro * 1.2 - 0.3); bubU.uFree.value.set(s.f0, s.f1);
      bubbles.position.set(rig.position.x, 0, rig.position.z);
      renderer.toneMappingExposure = s.expo * mix(0.25, 1, smooth(s.intro * 1.3));
      key.intensity = L.key * lit; fill.intensity = L.fill * lit;
      rimL.color.copy(blueC).lerp(coolC, s.cool); rimR.color.copy(skyC).lerp(coolC, s.cool);
      rimL.intensity = L.rimL * (0.35 + 0.65 * auraK) * lit; rimR.intensity = L.rimR * (0.35 + 0.65 * auraK) * lit;
      if (M.state) { M.state.light = lit; M.state.glow = clamp(0.35 + 0.65 * auraK, 0, 1.25) * lit; M.state.spin = s.spin; }
      if (bloom) { bloom.strength = L.bloom * s.bloom * (0.4 + 0.6 * clamp(auraK, 0, 1.3)); bloom.threshold = L.thr; bloom.radius = L.radius; }
      scene.fog.near = (s.dist + 1.2) * h; scene.fog.far = (s.dist + 8.5) * h;
    }
    function draw() { if (composer) composer.render(); else renderer.render(scene, camera); css.render(cssScene, camera); }

    var raf = 0, last = 0, t0 = performance.now(), paused = false, frames = 0, first = opts.onFirst, calmSkip = 0;
    function frame(now) {
      raf = 0;
      if (paused || document.hidden) return;
      raf = requestAnimationFrame(frame);
      /* the calm part (install, questions, foot): the machine is far away in the dark, so one frame in four is enough */
      if (state.dark >= 0.8 && (calmSkip = (calmSkip + 1) % 4)) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
      var t = (now - t0) / 1000;
      var k = Math.min(1, dt * 2.5);
      ptr.x += (ptr.tx - ptr.x) * k; ptr.y += (ptr.ty - ptr.y) * k;
      apply(t);
      if (M.update) M.update(dt, t);
      updSteps(); updScreens(); updPhone(); updOrb();
      draw(); frames++;
      if (first) { var f = first; first = null; f(); }
    }
    function run() { if (!raf && !paused && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
    document.addEventListener('visibilitychange', run);
    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      renderer.setSize(W, H, false);
      if (composer) composer.setSize(W, H);
      css.setSize(W, H);
      auraU.uRes.value.set(W, H); bubU.uVh.value = H * pr; bubU.uPx.value.set(W * pr, H * pr);
    }
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); paused = true; if (opts.onLost) opts.onLost(); });
    /* shaders are compiled before the first frame, without blocking the page where the browser can */
    var ready = renderer.compileAsync ? renderer.compileAsync(scene, camera) : Promise.resolve();
    ready.then(run, run);

    return {
      state: state, h: h, anchors: A, shot: shot, place: place, resize: resize, run: run,
      pause: function (p) { paused = !!p; if (!p) run(); },
      pointer: function (x, y) { ptr.tx = x; ptr.ty = y; },
      setDisplay: function (txt) { if (M.setDisplay) M.setDisplay(txt); },
      orbLink: function (href) { orbEl.href = href; if (/\.dmg$/.test(href)) orbEl.setAttribute('download', ''); else orbEl.removeAttribute('download'); },
      info: function () { return { made: made, frames: frames, pr: pr, hi: hi, h: h, anchors: A, size: [size.x, size.y, size.z] }; }
    };
  }

  window.LCStage = { start: start };
})();

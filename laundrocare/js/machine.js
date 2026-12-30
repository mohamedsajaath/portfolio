/* LaundroCare website: the washing machine, built in three.js code (no model files, works from file://).
   A copy of the app's own Blender machine (design/render/machine.py and render_door.py): the same sizes,
   parts and materials. One Blender unit is one unit here; Blender's depth axis (y) is three's -z.

   Use (classic script, after three):
     var m = LCMachine.build(THREE, { light: false, renderer: renderer });
     scene.add(m.group); scene.add(m.lights);           // m.lights is optional: a key and a blue rim light
     scene.environment = m.envMap;                       // optional: reuse the machine's reflections
     each frame: m.update(dt, t);                        // seconds
   Made to look right with renderer.toneMapping = THREE.ACESFilmicToneMapping, exposure 1; with bloom,
   a threshold of 0.85 or more keeps the white body clean while the water, display and highlights glow.
   opts: light   true (or quality: 'low') = the cheaper machine for weak computers and phones
         floor     true = put m.floor (soft shadow + blue floor light) inside m.group
         renderer  lets the machine make its own reflections: a dark studio with the aura's blue
         env       'room' = make them from THREE.RoomEnvironment instead (if the build has it)
         envMap    or give your own environment texture; with none, materials use scene.environment
         font      CSS font family for the label and the display (default: the page's --font-display)
   Returns:
     group     the whole machine; origin at its centre, front facing +z, 2.72 wide, 3.81 high, 2.5 deep
     door      the door on its hinge (left side): door.rotation.y = -1.2 opens it, 0 closes it
     drum      the drum, turned by update()
     water     the glowing water and bubbles behind the glass, turned by update()
     dial      the knob: dial.rotation.z turns it (0.87 = where the app's film has it)
     display   the amber screen (a mesh with a canvas texture); setDisplay(text) writes on it:
               '\n' makes two lines, '' blanks it, null shows the clock like the app's home screen
     update(dt, t), dispose()
     state     { spin: 1, glow: 1, light: 1 } numbers to tween (GSAP): drum speed, water light, reflections
     anchors   points in group space for the camera: door, glass, display, dial, label, top, floor
     floor     shadow + floorGlow, in group space; not in group (so group's box is the machine only)
               unless opts.floor: add it with m.group.add(m.floor) after framing by the box
     lights, shadow (soft floor shadow), floorGlow (blue light on the floor), envMap, size */
(function () {
  'use strict';

  function build(T, opts) {
    opts = opts || {};
    var LIGHT = !!opts.light || opts.quality === 'low';
    var PI = Math.PI;
    var trash = [], gone = false;                     // everything to dispose; gone after dispose()
    var keep = function (x) { trash.push(x); return x; };
    var lit = [];                                     // [material, value, property] scaled by state.light
    var SEG = LIGHT ? 64 : 128;                       // round parts
    var BEV = LIGHT ? 2 : 4;                          // steps over each 45 degrees of a rounded edge

    /* ---------- geometry helpers ---------- */

    // A box with every edge rounded (radius r), from (x0,y0,z0) to (x1,y1,z1).
    // holes: shapes (THREE.Path) cut out of the flat part of the front (+z) face.
    function rbox(x0, x1, y0, y1, z0, z1, r, holes) {
      var lo = [x0, y0, z0], hi = [x1, y1, z1], P = [], N = [], s = BEV, n, sg, i, j, k;
      function axis(k) {                              // grid lines, even in angle over each rounded edge
        var a = [], i;
        for (i = 0; i <= s; i++) a.push(lo[k] + r * (1 - Math.tan(PI / 4 * (1 - i / s))));
        for (i = s; i >= 0; i--) a.push(hi[k] - r * (1 - Math.tan(PI / 4 * (1 - i / s))));
        return a;
      }
      var G = [axis(0), axis(1), axis(2)];
      function vert(p) {                              // onto the rounded surface: nearest inner point + r
        var q = [], d = [], l = 0, k;
        for (k = 0; k < 3; k++) { q[k] = Math.min(Math.max(p[k], lo[k] + r), hi[k] - r); d[k] = p[k] - q[k]; l += d[k] * d[k]; }
        l = Math.sqrt(l) || 1;
        for (k = 0; k < 3; k++) { P.push(q[k] + d[k] / l * r); N.push(d[k] / l); }
      }
      var ccw = [0, 1, 2, 0, 2, 3], cw = [0, 2, 1, 0, 3, 2], C = [[0, 0], [1, 0], [1, 1], [0, 1]];
      for (n = 0; n < 3; n++) for (sg = 0; sg < 2; sg++) {
        var a = (n + 1) % 3, b = (n + 2) % 3, A = G[a], B = G[b], t = sg ? ccw : cw;
        for (i = 0; i < A.length - 1; i++) for (j = 0; j < B.length - 1; j++) {
          if (holes && n === 2 && sg && i === s && j === s) continue;   // drawn below, with its holes
          for (k = 0; k < 6; k++) { var p = []; p[n] = sg ? hi[n] : lo[n]; p[a] = A[i + C[t[k]][0]]; p[b] = B[j + C[t[k]][1]]; vert(p); }
        }
      }
      if (holes) {
        var sh = new T.Shape([new T.Vector2(x0 + r, y0 + r), new T.Vector2(x1 - r, y0 + r), new T.Vector2(x1 - r, y1 - r), new T.Vector2(x0 + r, y1 - r)]);
        sh.holes = holes;
        var f = new T.ShapeGeometry(sh, 48).toNonIndexed(), fp = f.attributes.position.array;
        for (i = 0; i < fp.length; i += 3) { P.push(fp[i], fp[i + 1], z1); N.push(0, 0, 1); }
        f.dispose();
      }
      return geo(P, N);
    }
    function geo(P, N) {
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
      return g;
    }
    // Blender profiles are (radius, depth); the lathe turns them round the z axis, depth going into the machine.
    function lathe(prof, seg) {
      var g = new T.LatheGeometry(prof.map(function (p) { return new T.Vector2(Math.max(p[0], 1e-4), -p[1]); }), seg || SEG);
      g.rotateX(PI / 2);
      return g;
    }
    function arc(cx, cy, rx, ry, a0, a1, n) {
      var o = [], i, a;
      for (i = 0; i <= n; i++) { a = (a0 + (a1 - a0) * i / n) * PI / 180; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
      return o;
    }
    // Blender's cyl(): a disc with a rounded front edge, facing the viewer, from depth y0 back to y1.
    // (Profiles run counter-clockwise, back to front to centre, so the faces point out.)
    function cyl(r, y0, y1, bev, seg) {
      var pr = [[r, y1]], i, n = 5;
      bev = bev === undefined ? 0.012 : bev;
      for (i = n; i >= 0; i--) pr.push([r - bev + bev * Math.sin(PI / 2 * i / n), y0 + bev - bev * Math.cos(PI / 2 * i / n)]);
      pr.push([0, y0]);
      return lathe(pr, seg || 48);
    }
    function at(g, x, y, z) { g.translate(x, y, z); return g; }
    // one geometry from many (position and normal only)
    function merge(list) {
      var P = [], N = [];
      list.forEach(function (g) {
        var h = g.index ? g.toNonIndexed() : g;
        var a = h.attributes.position.array, b = h.attributes.normal.array, i;
        for (i = 0; i < a.length; i++) { P.push(a[i]); N.push(b[i]); }
        if (h !== g) h.dispose();
        g.dispose();
      });
      return geo(P, N);
    }
    // turn a surface inside out (to see a tube from within)
    function flip(g) {
      var ix = g.index.array, n = g.attributes.normal.array, i, t;
      for (i = 0; i < ix.length; i += 3) { t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
      for (i = 0; i < n.length; i++) n[i] = -n[i];
      return g;
    }
    function mesh(g, m, parent, order) {
      var o = new T.Mesh(keep(g), m);
      if (order) o.renderOrder = order;
      (parent || M).add(o);
      return o;
    }

    /* ---------- the water's pattern: Blender's swirl_mat(), baked once into a small texture ---------- */
    // Improved Perlin noise with a fixed shuffle, so the water looks the same on every visit.
    var perm = new Uint8Array(512);
    (function () {
      var a = 5, i, j, k, rnd = function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      for (i = 0; i < 256; i++) perm[i] = i;
      for (i = 255; i > 0; i--) { j = rnd() * (i + 1) | 0; k = perm[i]; perm[i] = perm[j]; perm[j] = k; }
      for (i = 0; i < 256; i++) perm[i + 256] = perm[i];
    })();
    function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }
    function grad(h, x, y, z) { h &= 15; var u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return (h & 1 ? -u : u) + (h & 2 ? -v : v); }
    function mix(a, b, t) { return a + t * (b - a); }
    function noise(x, y, z) {
      var p = perm, X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
      x -= X; y -= Y; z -= Z; X &= 255; Y &= 255; Z &= 255;
      var u = fade(x), v = fade(y), w = fade(z), A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
      return mix(mix(mix(grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z), u), mix(grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z), u), v),
        mix(mix(grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1), u), mix(grad(p[AB + 1], x, y - 1, z - 1), grad(p[BB + 1], x - 1, y - 1, z - 1), u), v), w);
    }
    // Noise texture (scale s, detail 2, distortion 1.3) on Blender's spiral: angle A, radius R, seed
    function swirl(A, R, s, seed) {
      var x = Math.cos(A) * 0.55 * s, y = Math.sin(A) * 0.55 * s, z = (R * 2.2 + seed) * s;
      var dx = noise(x + 13.7, y + 2.1, z + 5.3), dy = noise(x + 31.3, y + 17.9, z + 11.1), dz = noise(x + 7.7, y + 41.3, z + 23.9);
      x += dx * 1.3; y += dy * 1.3; z += dz * 1.3;
      return 0.5 + 0.5 * (noise(x, y, z) + 0.5 * noise(2 * x, 2 * y, 2 * z) + 0.25 * noise(4 * x, 4 * y, 4 * z)) / 1.75;
    }
    // u: one third of a turn of the spiral (it repeats three times round); v: radius 0 to 0.84.
    // Red: the front layer (scale 1.5), green: the back layer (scale 1.1, seed 5).
    var TW = LIGHT ? 160 : 256, TH = LIGHT ? 40 : 64, td = new Uint8Array(TW * TH * 4);
    (function () {
      for (var j = 0; j < TH; j++) for (var i = 0; i < TW; i++) {
        var A = 2 * PI * i / TW, R = 0.84 * j / (TH - 1), o = (j * TW + i) * 4;
        td[o] = Math.round(255 * Math.min(1, Math.max(0, swirl(A, R, 1.5, 0))));
        td[o + 1] = Math.round(255 * Math.min(1, Math.max(0, swirl(A, R, 1.1, 5))));
        td[o + 3] = 255;
      }
    })();
    var waterTex = keep(new T.DataTexture(td, TW, TH, T.RGBAFormat));
    waterTex.wrapS = T.RepeatWrapping; waterTex.wrapT = T.ClampToEdgeWrapping;
    waterTex.magFilter = waterTex.minFilter = T.LinearFilter; waterTex.generateMipmaps = false; waterTex.needsUpdate = true;

    /* ---------- canvas textures ---------- */
    function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    function ctex(c, srgb) {
      var t = keep(new T.CanvasTexture(c));
      if (srgb) t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    }
    var css = '';
    try { css = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim(); } catch (e) { /* no page */ }
    var FONT = opts.font || css || '"Albert Sans", "Helvetica Neue", Arial, sans-serif';
    function whenFont(weight, draw) {                 // draw now, and again once the page font has loaded
      draw();
      if (document.fonts && document.fonts.load) document.fonts.load(weight + ' 64px ' + FONT).then(function () { if (!gone) draw(); }, function () {});
    }

    /* ---------- materials (Blender's colours are linear, like three's setRGB) ---------- */
    // Reflections: by default a dark studio made here (soft boxes and the blue of the aura), so the white
    // body keeps its shape on a night stage; opts.env = 'room' uses THREE.RoomEnvironment instead.
    var envMap = opts.envMap || null, ownEnv = null;
    if (!envMap && opts.renderer && T.PMREMGenerator) {
      var pm = new T.PMREMGenerator(opts.renderer), es, eg, em = [];
      if (opts.env === 'room' && T.RoomEnvironment) es = new T.RoomEnvironment();
      else {
        es = new T.Scene(); eg = new T.PlaneGeometry(1, 1);
        es.background = new T.Color(0.010, 0.014, 0.022);
        // x, y, z, width, height, red, green, blue (linear, above 1 = brighter than white)
        [[-2.5, 5.5, 7.5, 8, 5, 4.0, 4.0, 4.0], [0, 9, 1, 9, 7, 1.0, 1.05, 1.15], [7, 1.5, 2, 1, 9, 2.6, 2.7, 2.9], [-7, 0.5, -1.5, 1.2, 8, 1.2, 2.2, 4],
          [0, -1, -8, 14, 5, 0.09, 0.45, 1.8], [0, 3.2, 9, 12, 2.2, 1.7, 1.72, 1.78], [0, -1.5, 9, 12, 3, 0.12, 0.12, 0.14], [0, -6, 0, 20, 20, 0.03, 0.035, 0.045]].forEach(function (b) {
          var m = new T.MeshBasicMaterial({ color: new T.Color(b[5], b[6], b[7]), side: T.DoubleSide }), p = new T.Mesh(eg, m);
          p.position.set(b[0], b[1], b[2]); p.scale.set(b[3], b[4], 1); p.lookAt(0, 0, 0); es.add(p); em.push(m);
        });
      }
      ownEnv = pm.fromScene(es, 0.02); envMap = ownEnv.texture;
      pm.dispose();
      if (es.dispose) es.dispose();
      if (eg) eg.dispose();
      em.forEach(function (m) { m.dispose(); });
    }
    function col(r, g, b) { return new T.Color().setRGB(r, g, b); }
    function mat(rgb, metal, rough, coat, env, extra) {
      var p = { color: col(rgb[0], rgb[1], rgb[2]), metalness: metal, roughness: rough, envMapIntensity: env || 1 }, k;
      if (envMap) p.envMap = envMap;
      if (!LIGHT && coat) { p.clearcoat = coat; p.clearcoatRoughness = 0.04; }
      for (k in extra || {}) p[k] = extra[k];
      var m = keep(new (LIGHT ? T.MeshStandardMaterial : T.MeshPhysicalMaterial)(p));
      lit.push([m, p.envMapIntensity]);
      return m;
    }
    var white = mat([0.74, 0.755, 0.77], 0, 0.34, 0.5, 1.12);
    var seam = mat([0.03, 0.033, 0.037], 0, 0.6);
    var steel = mat([0.80, 0.82, 0.84], 1, 0.17);
    var hand = mat([0.86, 0.87, 0.88], 0, 0.22, 0.6);
    var black = mat([0.008, 0.010, 0.013], 0, 0.09, 1);
    var rub = mat([0.05, 0.055, 0.06], 0, 0.5);
    var ink = mat([0.06, 0.07, 0.08], 0, 0.5);
    var grey = mat([0.22, 0.235, 0.25], 0, 0.45);
    // glass: only reflections, added on top (no light spots: a basic material ignores the lights)
    var glass = keep(new T.MeshBasicMaterial({ color: 0, envMap: envMap, combine: T.AddOperation, reflectivity: 0.22, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    lit.push([glass, 0.22, 'reflectivity']);
    var led = keep(new T.MeshBasicMaterial({ color: col(1, 0.62, 0.05).multiplyScalar(3) }));
    // the drum: dark steel full of round holes (Blender's rd.steel()), a small tile repeated
    var drumMat;
    if (LIGHT) drumMat = mat([0.08, 0.10, 0.13], 1, 0.35, 0, 0.12, { side: T.DoubleSide });
    else {
      var hc = canvas(64, 64), hx = hc.getContext('2d');
      hx.fillStyle = '#6f7a86'; hx.fillRect(0, 0, 64, 64); hx.fillStyle = '#0b0d10';
      [[32, 32], [0, 0], [64, 0], [0, 64], [64, 64]].forEach(function (p) { hx.beginPath(); hx.arc(p[0], p[1], 12, 0, 2 * PI); hx.fill(); });
      var ht = ctex(hc, true); ht.wrapS = ht.wrapT = T.RepeatWrapping; ht.repeat.set(60, 10);
      drumMat = mat([0.20, 0.22, 0.25], 0.9, 0.3, 0, 0.12, { map: ht, side: T.DoubleSide });
    }

    /* ---------- water: two glowing layers in a whirlpool shape, and bubbles (Blender's pool and foam) ---------- */
    var WATER_V = [
      'uniform float uDepth;',
      'varying vec2 vP;',
      'void main() {',
      '  vec3 p = position;',
      '  float r = length(p.xy);',
      // Blender's pool: deeper at the centre, a little forward at the edge
      '  p.z = -(uDepth + 0.20 * exp(-(r * r) / 0.0484) - 0.05 * (r * r) / 0.7056);',
      '  vP = p.xy;',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
      '}'].join('\n');
    var WATER_F = [
      'uniform sampler2D uTex;',
      'uniform float uTime, uGlow, uAlpha, uCh;',
      'varying vec2 vP;',
      'void main() {',
      '  float R = length(vP);',
      '  float A = (atan(vP.y, vP.x) + R * 2.6) * 3.0;',
      '  A += 0.32 * R * sin(R * 8.0 - uTime * 1.25 + uCh * 2.1);',            // the arms ripple a little
      '  vec4 s = texture2D(uTex, vec2(A / 6.2831853, R / 0.84));',
      '  float n = mix(s.r, s.g, uCh);',
      // Blender's colour ramp, linear between its four stops
      '  vec3 c = mix(vec3(0.0, 0.02, 0.16), vec3(0.0, 0.10, 0.50), clamp((n - 0.30) / 0.17, 0.0, 1.0));',
      '  c = mix(c, vec3(0.0, 0.42, 0.80), clamp((n - 0.47) / 0.15, 0.0, 1.0));',
      '  c = mix(c, vec3(0.30, 0.90, 1.0), clamp((n - 0.62) / 0.12, 0.0, 1.0));',
      '  gl_FragColor = vec4(c * 0.8 * uGlow, uAlpha * min(n + 0.25, 1.0));',
      '  #include <tonemapping_fragment>',
      '  #include <colorspace_fragment>',
      '}'].join('\n');
    var uTime = { value: 0 }, uGlow = { value: 1 };
    function waterLayer(depth, alpha, ch, order) {
      var m = keep(new T.ShaderMaterial({
        uniforms: { uTex: { value: waterTex }, uTime: uTime, uGlow: uGlow, uDepth: { value: depth }, uAlpha: { value: alpha }, uCh: { value: ch } },
        vertexShader: WATER_V, fragmentShader: WATER_F, transparent: true, depthWrite: false
      }));
      return mesh(new T.RingGeometry(0.001, 0.84, LIGHT ? 64 : 96, LIGHT ? 10 : 16), m, water, order);
    }
    var BUB_V = [
      'attribute vec3 center;',
      'attribute vec3 spot;',                         // x, y: corner of the little square; z: the bubble's size
      'uniform float uTime;',
      'varying vec2 vC;',
      'void main() {',
      '  vec3 c = center;',
      '  c.z += 0.025 * sin(uTime * 1.1 + c.x * 9.0 + c.y * 5.0);',
      '  vec4 mv = modelViewMatrix * vec4(c, 1.0);',
      '  mv.xy += spot.xy * spot.z;',
      '  vC = spot.xy;',
      '  gl_Position = projectionMatrix * mv;',
      '}'].join('\n');
    var BUB_F = [
      'uniform float uGlow;',
      'varying vec2 vC;',
      'void main() {',
      '  float d = length(vC);',
      '  if (d > 1.0) discard;',
      '  float rim = 0.3 + 0.7 * smoothstep(0.35, 0.92, d);',
      '  float hi = smoothstep(0.42, 0.0, length(vC - vec2(-0.3, 0.32)));',
      '  float a = (rim * 0.7 + hi) * smoothstep(1.0, 0.82, d);',
      '  gl_FragColor = vec4(vec3(0.80, 0.95, 1.0) * a * 1.25 * uGlow, 1.0);',
      '  #include <tonemapping_fragment>',
      '  #include <colorspace_fragment>',
      '}'].join('\n');
    function bubbles(count) {
      var C = [], S = [], I = [], a = 9, i, q, k;
      var rnd = function () { a = (a * 16807) % 2147483647; return a / 2147483647; };
      for (i = 0; i < count / 3; i++) {
        var u = rnd(), b = rnd(), c = rnd(), d = rnd(), rr = 0.30 + 0.50 * Math.sqrt(b), size = 0.006 + 0.022 * c * c * c * c;
        for (q = 0; q < 3; q++) {                    // three copies round: a third of a turn loops
          var an = 2 * PI * (u + q) / 3, n = C.length / 3;
          for (k = 0; k < 4; k++) { C.push(rr * Math.cos(an), rr * Math.sin(an), -(0.27 + 0.12 * d)); S.push(k & 1 ? 1 : -1, k & 2 ? 1 : -1, size); }
          I.push(n, n + 1, n + 3, n, n + 3, n + 2);
        }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(C, 3));   // for bounds; the shader uses center
      g.setAttribute('center', new T.Float32BufferAttribute(C, 3));
      g.setAttribute('spot', new T.Float32BufferAttribute(S, 3));
      g.setIndex(I);
      var m = keep(new T.ShaderMaterial({ uniforms: { uTime: uTime, uGlow: uGlow }, vertexShader: BUB_V, fragmentShader: BUB_F, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
      return mesh(g, m, water, 3);
    }

    /* ---------- the machine (machine.py build()): door centre at M's origin ---------- */
    var W = 1.36, ZB = -1.66, ZT = 2.06, DEP = 2.5, FL = ZB - 0.09, CZ = 1.675;
    var group = new T.Group(); group.name = 'LaundroCare machine';
    var M = new T.Group(); M.position.set(0, -(FL + ZT) / 2, DEP / 2); group.add(M);   // centre the machine
    function rrect(x0, x1, y0, y1, r, n) {           // a rounded rectangle, counter-clockwise
      var o = [], c = [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]], i, k, a;
      for (k = 0; k < 4; k++) for (i = 0; i <= n; i++) { a = (c[k][2] + 90 * i / n) * PI / 180; o.push(new T.Vector2(c[k][0] + r * Math.cos(a), c[k][1] + r * Math.sin(a))); }
      return o;
    }
    function pocket(pts, z0, z1) {                    // the walls of a hole, seen from inside
      var P = [], N = [], n = pts.length, i;
      for (i = 0; i < n; i++) {
        var a = pts[i], b = pts[(i + 1) % n], dx = b.x - a.x, dy = b.y - a.y, l = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l, ny = dx / l;
        P.push(a.x, a.y, z0, b.x, b.y, z0, b.x, b.y, z1, a.x, a.y, z0, b.x, b.y, z1, a.x, a.y, z1);
        for (var k = 0; k < 6; k++) N.push(nx, ny, 0);
      }
      return geo(P, N);
    }

    // body: rounded box with the round door opening, its short tunnel, the kick line and the service flap
    var hole = new T.Path().absarc(0, 0, 0.94, 0, 2 * PI, false);
    var tunnel = flip(new T.CylinderGeometry(0.94, 0.94, 0.26, SEG, 1, true)); tunnel.rotateX(PI / 2); tunnel.translate(0, 0, -0.13);
    mesh(merge([rbox(-W, W, ZB, 1.385, -DEP, 0, 0.075, [hole]), tunnel,
      rbox(-W, W, 1.40, ZT - 0.10, -DEP, 0.012, 0.05),                    // control panel
      rbox(-W, W, ZT - 0.09, ZT, -DEP, 0.016, 0.035),                      // lid
      rbox(0.62, 1.18, ZB + 0.07, -1.30, -0.05, 0.004, 0.012)]), white);    // service flap
    /* the white grows darker towards the floor, as in the Blender still, so a side is never one flat shade: its
       diffuse light runs from SHADE at the floor to full at 85% of the height, and its reflections (which carry
       a side seen at a slant) from SHADE_R, like an occlusion map. In the machine's own space, so the shading
       moves and turns with it. */
    var SHADE = 0.6, SHADE_R = 0.7;
    white.onBeforeCompile = function (s) {
      var v = 'varying float vLcY;\n', k = 'smoothstep(0.0, 0.85, vLcY)';
      s.vertexShader = v + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvLcY = (position.y - (' + FL.toFixed(3) + ')) / ' + (ZT - FL).toFixed(3) + ';');
      s.fragmentShader = v + s.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\n\tdiffuseColor.rgb *= mix(' + SHADE.toFixed(3) + ', 1.0, ' + k + ');')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n\tfloat lcR = mix(' + SHADE_R.toFixed(3) + ', 1.0, ' + k + ');\n\treflectedLight.indirectSpecular *= lcR;\n\t#ifdef USE_CLEARCOAT\n\tclearcoatSpecularIndirect *= lcR;\n\t#endif');
    };
    var kick = new T.PlaneGeometry(2 * W - 0.16, 0.014); kick.translate(0, -1.265, 0.0012);
    var gap = new T.BoxGeometry(2 * W - 0.06, ZT - 0.05 - 1.36, DEP - 0.07); gap.translate(0, (1.36 + ZT - 0.05) / 2, -(0.03 + DEP - 0.04) / 2);
    mesh(merge([kick, gap]), seam);
    seam.polygonOffset = true; seam.polygonOffsetFactor = -1; seam.polygonOffsetUnits = -2;
    var feet = [];
    [-1.1, 1.1].forEach(function (x) { [-0.3, -(DEP - 0.3)].forEach(function (z) { feet.push(at(new T.CylinderGeometry(0.11, 0.11, 0.12, 20), x, FL + 0.06, z)); }); });

    // soap drawer with its grip pocket, and the label
    var grip = rrect(-1.14, -0.55, 1.70, 1.83, 0.04, 4);
    var gripHole = new T.Path(grip.slice().reverse());
    mesh(rbox(-1.27, -0.42, 1.455, 1.90, -0.1, 0.03, 0.03, [gripHole]), white);
    var gripFloor = new T.ShapeGeometry(new T.Shape(grip)); gripFloor.translate(0, 0, 0.0135);
    mesh(merge([pocket(grip, 0.03, 0.0135), gripFloor]), grey);
    var lc = canvas(512, 128), lx = lc.getContext('2d'), ltex = ctex(lc, true);
    whenFont(500, function () {
      lx.clearRect(0, 0, 512, 128); lx.fillStyle = '#2b3238'; lx.textBaseline = 'middle';
      lx.font = '500 86px ' + FONT;
      var w = lx.measureText('LaundroCare').width, k = Math.min(1, 500 / w);
      lx.font = '500 ' + Math.round(86 * k) + 'px ' + FONT;
      lx.fillText('LaundroCare', 4, 66); ltex.needsUpdate = true;
    });
    var label = mat([1, 1, 1], 0, 0.5, 0, 1, { map: ltex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    mesh(at(new T.PlaneGeometry(0.70, 0.175), -1.145 + 0.35, 1.572, 0.0305), label);

    // dial: knob on a steel ring, steel cap, a mark, and eleven ticks round it
    var dial = new T.Group(); dial.position.set(0, CZ, 0); dial.rotation.z = 0.87; M.add(dial);
    mesh(cyl(0.262, -0.022, 0.02), steel, dial);
    mesh(cyl(0.150, -0.178, -0.1, 0.01), mat([0.50, 0.52, 0.55], 1, 0.36), dial);   // brushed cap
    mesh(cyl(0.205, -0.17, 0, 0.035, 64), hand, dial);
    mesh(rbox(-0.012, 0.012, 0.06, 0.175, 0.17, 0.184, 0.004), ink, dial);   // the mark turns with the dial
    var ticks = [];
    for (var i = 0; i < 11; i++) { var tk = new T.BoxGeometry(0.01, 0.03, 0.008); tk.translate(0, 0.30, 0.012); tk.rotateZ((125 - 25 * i) * PI / 180); tk.translate(0, CZ, 0); ticks.push(tk); }
    mesh(merge(ticks), ink);

    // display: black glass, the amber text laid on it (canvas), three small buttons and the start button
    mesh(rbox(0.37, 0.97, 1.525, 1.83, -0.03, 0.026, 0.022), black);
    var DW = LIGHT ? 512 : 1024, DH = Math.round(DW * 0.245 / 0.54), dc = canvas(DW, DH), dx = dc.getContext('2d'), dtex = ctex(dc, true);
    var dmat = keep(new T.MeshBasicMaterial({ map: dtex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: new T.Color(1.25, 1.25, 1.25) }));
    var display = mesh(at(new T.PlaneGeometry(0.54, 0.245), 0.67, 1.6775, 0.0268), dmat);
    var bt = [];
    [1.76, CZ, 1.59].forEach(function (z) { bt.push(at(cyl(0.030, -0.030, 0, 0.01, 32), 1.055, z, 0)); });
    bt.push(at(cyl(0.070, -0.038, 0, 0.014), 1.205, CZ, 0));
    mesh(merge(bt), hand);
    mesh(at(cyl(0.088, -0.022, 0, 0.01), 1.205, CZ, 0), steel);
    mesh(at(cyl(0.016, -0.041, 0, 0.004, 24), 1.205, CZ, 0), led);

    // mouth: the rubber seal (and the feet, same rubber)
    var sealP = [[0.955, -0.006], [0.92, -0.010]].concat(arc(0.86, 0.06, 0.065, 0.06, -90, -200, 12), [[0.80, 0.10], [0.80, 0.16], [0.95, 0.18], [0.955, -0.006]]);
    mesh(merge([lathe(sealP)].concat(feet)), rub);

    // drum: perforated steel shell, dished back with pressed rings, three paddles; it turns
    var drum = new T.Group(); M.add(drum);
    var shell = flip(new T.CylinderGeometry(0.85, 0.85, 0.9, SEG, 1, true)); shell.rotateX(PI / 2); shell.translate(0, 0, -0.55);
    mesh(shell, drumMat, drum);
    var back = [], j, n = LIGHT ? 12 : 30;
    for (j = 0; j <= n; j++) { var rr = 0.85 * j / n; back.push([rr, 1.0 - 0.10 * Math.exp(-Math.pow(rr / 0.26, 4)) + 0.02 * (Math.exp(-Math.pow((rr - 0.40) / 0.035, 2)) + Math.exp(-Math.pow((rr - 0.66) / 0.035, 2)))]); }
    mesh(lathe(back, LIGHT ? 48 : 96), drumMat, drum);
    if (!LIGHT) {
      var pads = [];
      for (var k = 0; k < 3; k++) {                 // Blender's paddles: soft ridges along the drum
        var a = 1.815 + 2.0943951 * k, vs = [], ix = [], ny = 12, na = 10, i2, j2;
        for (i2 = 0; i2 <= ny; i2++) {
          var y = 0.11 + 0.87 * i2 / ny, h = 0.19 * Math.pow(Math.max(0, Math.sin(PI * i2 / ny)), 0.32);
          for (j2 = 0; j2 <= na; j2++) { var t = -1 + 2 * j2 / na, an = a + 0.19 * t, r2 = 0.85 - h * Math.cos(t * PI / 2) + 0.004; vs.push(r2 * Math.cos(an), r2 * Math.sin(an), -y); }
        }
        for (i2 = 0; i2 < ny; i2++) for (j2 = 0; j2 < na; j2++) { var q = i2 * (na + 1) + j2; ix.push(q, q + 1, q + na + 2, q, q + na + 2, q + na + 1); }
        var pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(vs, 3)); pg.setIndex(ix); pg.computeVertexNormals(); pads.push(pg);
      }
      mesh(merge(pads), mat([0.16, 0.18, 0.21], 1, 0.45, 0, 0.06, { side: T.DoubleSide }), drum);
    }

    // water: two glowing layers and the bubbles; it turns with the drum (the bubbles twice as fast)
    var water = new T.Group(); M.add(water);
    var layers = [waterLayer(0.62, 0.85, 1, 1), waterLayer(0.36, 0.66, 0, 2)];
    var bub = bubbles(LIGHT ? 90 : 180);
    layers.concat(bub).forEach(function (o) { o.frustumCulled = false; });

    // door on its hinge (left): steel bezel, grey inner ring, white handle, glass bowl and front pane
    var door = new T.Group(); door.position.set(-1.0, 0, 0.02); M.add(door);
    var doorIn = new T.Group(); doorIn.position.set(1.0, 0, -0.02); door.add(doorIn);
    var bez = arc(0.985, -0.055, 0.022, 0.045, 20, -90, 10).concat([[0.95, -0.104], [0.90, -0.100], [0.84, -0.072], [0.805, -0.050]], arc(0.790, -0.036, 0.014, 0.014, -40, -180, 6), [[0.776, 0.03], [0.97, 0.03]]);
    bez.push(bez[0]);
    mesh(lathe(bez), steel, doorIn);
    mesh(lathe([[0.965, 0.032], [0.965, 0.02], [0.774, 0.02], [0.774, 0.040], [0.80, 0.060], [0.93, 0.055], [0.965, 0.032]]), grey, doorIn);
    (function () {                                    // handle: part of a ring with soft tapered ends (Blender's sector())
      var pr = [[1.05, -0.02], [1.062, -0.09]].concat(arc(1.03, -0.135, 0.032, 0.035, 0, -90, 6), [[0.90, -0.165]], arc(0.88, -0.135, 0.030, 0.030, -90, -180, 6), [[0.85, -0.09], [0.87, -0.06]]);
      var np = pr.length, cr = 0, cy = -9, P = [], I = [], seg = LIGHT ? 30 : 60, i, j;
      pr.forEach(function (p) { cr += p[0] / np; cy = Math.max(cy, p[1]); });
      for (i = 0; i <= seg; i++) {
        var t = i / seg, a = (-6 + 46 * t) * PI / 180, e = Math.min(t, 1 - t) / 0.12, k = e >= 1 ? 1 : Math.sqrt(Math.max(0, 1 - (1 - e) * (1 - e)));
        for (j = 0; j < np; j++) { var r = cr + (pr[j][0] - cr) * (0.55 + 0.45 * k), y = cy + (pr[j][1] - cy) * k; P.push(r * Math.cos(a), r * Math.sin(a), -y); }
      }
      for (i = 0; i < seg; i++) for (j = 0; j < np; j++) { var q = (j + 1) % np; I.push(i * np + j, (i + 1) * np + q, i * np + q, i * np + j, (i + 1) * np + j, (i + 1) * np + q); }
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
      mesh(g, hand, doorIn);
    })();
    var bowl = [[0, 0.30]], pane = [[0, -0.075]];
    for (j = 3; j <= 90; j += LIGHT ? 6 : 3) bowl.push([0.774 * Math.sin(j * PI / 180), 0.02 + 0.28 * Math.cos(j * PI / 180)]);
    for (j = 1; j <= 24; j++) pane.push([0.79 * j / 24, -0.075 + 0.045 * (j / 24) * (j / 24)]);
    mesh(LIGHT ? lathe(pane) : merge([lathe(bowl), lathe(pane)]), glass, doorIn, 4);

    // light from the water: blue inside the drum (it lights the seal, the drum and the inner ring) and out of the glass
    var inner = new T.PointLight(new T.Color(0.02, 0.38, 1), 3.2, 2.4, 2); inner.position.set(0, 0, -0.3);
    var out = new T.PointLight(new T.Color(0.10, 0.45, 1), 1.6, 5, 2); out.position.set(0, -0.1, 1.1);
    if (!LIGHT) M.add(inner);                         // the light machine keeps only the outer glow
    M.add(out);

    // floor: a soft shadow under the machine and a pool of blue light in front of the door
    var floor = new T.Group(); floor.name = 'LaundroCare machine floor'; floor.position.copy(M.position);
    if (opts.floor) group.add(floor);
    var sc = canvas(128, 128), sx = sc.getContext('2d');
    sx.shadowColor = 'rgba(0,0,0,0.85)'; sx.shadowBlur = 16; sx.shadowOffsetX = 200; sx.fillStyle = '#000';
    sx.beginPath(); sx.roundRect ? sx.roundRect(26 - 200, 27, 76, 74, 10) : sx.rect(26 - 200, 27, 76, 74); sx.fill();
    var shadow = mesh(new T.PlaneGeometry(2 * W + 1.6, DEP + 1.6), keep(new T.MeshBasicMaterial({ map: ctex(sc), transparent: true, depthWrite: false })), floor);
    shadow.rotation.x = -PI / 2; shadow.position.set(0, FL + 0.004, -DEP / 2);
    var gc = canvas(128, 64), gx = gc.getContext('2d'), gr = gx.createRadialGradient(64, 32, 0, 64, 32, 64);
    gr.addColorStop(0, 'rgba(60,150,255,0.55)'); gr.addColorStop(0.5, 'rgba(25,100,240,0.18)'); gr.addColorStop(1, 'rgba(10,60,200,0)');
    gx.setTransform(1, 0, 0, 0.5, 0, 16); gx.fillStyle = gr; gx.fillRect(0, -32, 128, 128);
    var floorGlow = mesh(new T.PlaneGeometry(5.2, 2.6), keep(new T.MeshBasicMaterial({ map: ctex(gc, true), transparent: true, depthWrite: false, blending: T.AdditiveBlending })), floor);
    floorGlow.rotation.x = -PI / 2; floorGlow.position.set(0, FL + 0.006, 0.9);

    // a key light and a blue rim light, for the stage to add (optional; the reflections do most of the work)
    var lights = new T.Group(); lights.name = 'LaundroCare machine lights';
    var key = new T.DirectionalLight(new T.Color(1, 0.97, 0.92), 1.3); key.position.set(-6, 8, 8);
    var rim = new T.DirectionalLight(new T.Color(0.40, 0.66, 1), 1.6); rim.position.set(7, 4, -7);
    lights.add(key, rim);

    /* ---------- the display: amber like the app's (#ffb41f, weight 600, soft glow) ---------- */
    var shown = null, clockMin = -1, tick = 0;
    function tab(s, size, x0, y, draw) {               // digits as wide as a 0, like the app's tabular numbers
      dx.font = '600 ' + Math.round(size) + 'px ' + FONT;
      var cell = dx.measureText('0').width, sp = -0.02 * size, x = x0, i, w;
      dx.textAlign = 'center';
      for (i = 0; i < s.length; i++) {
        w = /[0-9]/.test(s[i]) ? cell : dx.measureText(s[i]).width;
        if (draw) dx.fillText(s[i], x + w / 2, y);
        x += w + sp;
      }
      return x - x0 - sp;
    }
    function drawDisplay(text) {
      dx.clearRect(0, 0, DW, DH);
      var lines = text.split('\n').slice(0, 2), two = lines.length > 1;
      dx.textBaseline = 'middle'; dx.fillStyle = '#ffb41f'; dx.shadowColor = 'rgba(255,160,10,0.55)';
      lines.forEach(function (s, i) {
        var size = DH * (two ? (i ? 0.40 : 0.27) : 0.52), y = DH * (two ? (i ? 0.68 : 0.28) : 0.53);
        var w = tab(s, size, 0, y, false);
        if (w > DW * 0.86) { size *= DW * 0.86 / w; w = tab(s, size, 0, y, false); }
        dx.shadowBlur = size * 0.22;
        tab(s, size, (DW - w) / 2, y, true);
      });
      dtex.needsUpdate = true;
    }
    function clockText() { var d = new Date(); return (d.getHours() % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, '0'); }
    function setDisplay(text) {
      text = text == null ? null : String(text);
      if (gone || (text === shown && text !== null)) return;
      shown = text; clockMin = new Date().getMinutes();
      drawDisplay(shown == null ? clockText() : shown);
    }
    whenFont(600, function () { drawDisplay(shown == null ? clockText() : shown); });

    /* ---------- every frame ---------- */
    var state = { spin: 1, glow: 1, light: 1 }, ang = 0, was = {};
    function update(dt, t) {
      if (gone) return;
      dt = Math.min(Math.max(dt || 0, 0), 0.1); t = t || 0;
      ang += dt * 0.8727 * state.spin;                  // the film's speed: a third of a turn every 2.4 s
      drum.rotation.z = layers[0].rotation.z = layers[1].rotation.z = -ang;
      bub.rotation.z = -2 * ang;
      uTime.value = t;
      if (was.glow !== state.glow) {
        was.glow = state.glow; uGlow.value = state.glow;
        inner.intensity = 3.2 * state.glow; out.intensity = 1.6 * state.glow;
        floorGlow.material.opacity = Math.min(1, Math.max(0, state.glow));
      }
      if (was.light !== state.light) {
        was.light = state.light;
        lit.forEach(function (p) { p[0][p[2] || 'envMapIntensity'] = p[1] * state.light; });
        key.intensity = 1.3 * state.light; rim.intensity = 1.6 * state.light;
      }
      led.color.setRGB(1, 0.62, 0.05).multiplyScalar(2.2 + 0.9 * Math.sin(t * 2.1));
      if (shown == null && (tick += dt) > 1) { tick = 0; var mn = new Date().getMinutes(); if (mn !== clockMin) { clockMin = mn; drawDisplay(clockText()); } }
    }
    function dispose() {
      gone = true;
      if (group.parent) group.parent.remove(group);
      if (lights.parent) lights.parent.remove(lights);
      if (floor.parent) floor.parent.remove(floor);
      trash.forEach(function (x) { x.dispose(); });
      trash.length = 0;
      if (ownEnv) ownEnv.dispose();
      key.dispose(); rim.dispose(); inner.dispose(); out.dispose();
    }

    function A(x, y, z) { return new T.Vector3(x, y, z).add(M.position); }
    clockMin = new Date().getMinutes();
    update(0, 0);
    return {
      group: group, door: door, drum: drum, water: water, dial: dial, display: display,
      setDisplay: setDisplay, update: update, dispose: dispose, state: state,
      anchors: { door: A(0, 0, 0), glass: A(0, 0, 0.1), display: A(0.67, 1.6775, 0.027), dial: A(0, CZ, 0.18), label: A(-0.8, 1.572, 0.031), top: A(0, ZT, -DEP / 2), floor: A(0, FL, -DEP / 2) },
      floor: floor, lights: lights, shadow: shadow, floorGlow: floorGlow, envMap: envMap, size: { w: 2 * W, h: ZT - FL, d: DEP }
    };
  }

  window.LCMachine = { build: build };
})();

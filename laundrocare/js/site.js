/* LaundroCare download page: the movement (GSAP and ScrollTrigger) and the small helpers of the page.
   On the 3D stage (html.st, see js/head.js) one ScrollTrigger scrubs one timeline over the whole page: it moves
   the camera and the machine from shot to shot (js/stage.js), fades the words of each shot in and out, and
   brings the steps and the screens one after another. Only opacity and transform are animated, so every word
   stays readable by screen readers and reachable by Tab. Without the stage the page stays plain and complete. */
(function () {
  'use strict';
  var html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var motion = html.classList.contains('motion');
  if (gsap && ST) gsap.registerPlugin(ST);

  /* lengths of the stage, in window heights (css/site.css has the same) */
  var FADE = 0.2, BAND = 1.15, TR = 0.15;

  /* ---------------- for every page ---------------- */
  /* the top bar's glass comes in once the page moves; the scroll cue at the bottom of the first screen goes
     once the page has moved a little, and comes back after a moment back at the top */
  var scrolled = false, cueBack = 0;
  function onScroll() {
    var y = window.scrollY, s = y > 8;
    if (s !== scrolled) { scrolled = s; html.classList.toggle('scrolled', s); }
    clearTimeout(cueBack);
    if (y > 24) html.classList.add('cue-off');
    else if (html.classList.contains('cue-off')) cueBack = setTimeout(function () { html.classList.remove('cue-off'); }, 900);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* the section rail on the right edge: the dot of the section in front is lit (aria-current), the dots before
     it are done, and the line fills from dot to dot as the page goes down. A section is in front once its top
     passes 55% of the window, as for the top bar's keys. Phones show the same fill as a thin line. */
  function rail() {
    var nav = $('#rail'), line = $('.progress');
    if (!nav) return;
    var links = $$('a', nav), cur = -1, queued = false;
    var to = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    function update() {
      queued = false;
      var vh = window.innerHeight, y = window.scrollY, n = to.length, i = 0;
      var max = document.documentElement.scrollHeight - vh;
      var at = to.map(function (el, k) { return k && el ? el.getBoundingClientRect().top + y - 0.55 * vh : 0; });
      while (i + 1 < n && y >= at[i + 1]) i++;
      if (y >= max - 2) i = n - 1;
      var f = i + 1 < n ? Math.min(1, Math.max(0, (y - at[i]) / Math.max(1, at[i + 1] - at[i]))) : 0;
      var p = Math.min(1, (i + f) / (n - 1)).toFixed(4);
      nav.style.setProperty('--p', p);
      if (line) line.style.setProperty('--p', p);
      if (i === cur) return;
      cur = i;
      links.forEach(function (a, k) {
        if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        a.classList.toggle('done', k < i);
      });
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    window.addEventListener('load', queue);
    update();
  }

  /* the questions: <details> works by itself (keyboard, no JavaScript, find in page). With movement allowed,
     GSAP only smooths the opening and the closing (opacity and height). */
  function faq() {
    if (!gsap || !motion) return;
    $$('.faq details').forEach(function (d) {
      var sum = $('summary', d), body = $('.a', d), tw = null;
      sum.addEventListener('click', function (e) {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        e.preventDefault();
        if (tw) tw.kill();
        if (!d.open) {
          d.open = true; d.classList.remove('closing');
          tw = gsap.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.5, ease: 'power2.out', clearProps: 'height,opacity', onComplete: function () { tw = null; } });
        } else {
          d.classList.add('closing');
          tw = gsap.to(body, { height: 0, opacity: 0, duration: 0.35, ease: 'power2.inOut', onComplete: function () { d.open = false; d.classList.remove('closing'); gsap.set(body, { clearProps: 'height,opacity' }); tw = null; } });
        }
      });
    });
  }

  /* the top bar shows where you are (made once) */
  var spied = false;
  function spy() {
    if (!ST || !gsap || spied) return;
    spied = true;
    var keys = $$('[data-spy]');
    var groups = { order: ['order', 'screens', 'prices', 'money', 'safe', 'together'], download: ['download'], install: ['install'], faq: ['faq'] };
    Object.keys(groups).forEach(function (k) {
      groups[k].forEach(function (id) {
        var sec = document.getElementById(id);
        if (!sec) return;
        ST.create({ trigger: sec, start: 'top 55%', end: 'bottom 55%', onToggle: function (s) {
          keys.forEach(function (a) { if (a.getAttribute('data-spy') === k) a.classList.toggle('on', s.isActive); });
        } });
      });
    });
  }

  /* ================= the 3D stage ================= */
  var stage = null, tl = null, trig = null, extra = [], secs = [], built = false, counting = null;
  /* the numbers that travel with the camera from shot to shot (phone: the glass phone of "work together") */
  var CAM = ['az', 'el', 'dist', 'fov', 'roll', 'sx', 'sy', 'lx', 'ly', 'lz', 'mx', 'my', 'mz', 'myaw', 'aura', 'cool', 'dark', 'expo', 'bloom', 'bub', 'spin', 'f0', 'f1', 'phone'];
  function camOf(p, more) { var o = {}; CAM.forEach(function (k) { o[k] = p[k]; }); for (var k in more) o[k] = more[k]; return o; }

  function load(src) {
    return new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = src; s.async = false;
      s.onload = function () { ok(); };
      s.onerror = function () { no(new Error('could not load ' + src)); };
      document.head.appendChild(s);
    });
  }
  /* where the visitor is on the stage: the section in front (as on the rail), the stop in front in the steps and
     the screens, and how far into the section. Noted as the page moves, but not while the window is being
     resized (the numbers of the old size would be mixed with the new). */
  var place = null, noting = false;
  function note() {
    noting = false;
    if (!built || window.innerWidth !== lastW || window.innerHeight !== lastH) return;
    var vh = window.innerHeight, y = window.scrollY, s = secs[0];
    secs.forEach(function (x) { if (x.top - 0.55 * vh <= y) s = x; });
    var n = s.stops.length, k = n > 1 ? Math.max(0, Math.min(n - 1, Math.floor((y - s.top - FADE * vh) / (BAND * vh)))) : -1;
    place = { sec: s.el, stop: k >= 0 ? s.stops[k] : null, f: Math.max(0, Math.min(1, (y - s.top) / Math.max(1, s.len))) };
  }
  function noteSoon() { if (!noting) { noting = true; requestAnimationFrame(note); } }
  /* the plain page opens at the same place: the stop or the section at the top (below the top bar), and in a
     long section of words (install, questions) as far into it as before */
  function back(at) {
    var flow = !at.sec.classList.contains('shot'), el = at.stop || at.sec, y = window.scrollY;
    var top = el.getBoundingClientRect().top + y - (at.stop ? 90 : parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
    if (flow) top += at.f * at.sec.offsetHeight;
    window.scrollTo({ top: Math.max(0, Math.round(top)), behavior: 'instant' });
  }
  /* the stage built again at a new size: the same moment of the same section (its length follows the window
     height, so the old scroll number would show another one) */
  function stay(at) {
    var s = null;
    secs.forEach(function (x) { if (x.el === at.sec) s = x; });
    if (!s) return;
    window.scrollTo({ top: Math.round(s.top + at.f * s.len), behavior: 'instant' });
    ST.update();
    var tw = trig && trig.getTween && trig.getTween();
    if (tw) tw.progress(1);
    note();
  }

  /* back to the plain page, whatever happened. It stays plain until the page is loaded again: a later resize
     does not bring the stage back. Mid-page, the plain page opens where the visitor was. */
  function plain(why) {
    var at = built ? place : null;
    html.classList.remove('st', 'st-hi', 'st-lo', 'st-on', 'st-run');
    html.classList.add('opened');
    html.setAttribute('data-stage', 'off');
    window.removeEventListener('resize', onResize); window.removeEventListener('scroll', noteSoon); clearTimeout(resizing);
    if (trig) trig.kill();
    if (tl) tl.kill();
    extra.forEach(function (x) { x.kill(); });
    trig = tl = null; extra = []; built = false;
    if (stage) stage.pause(true);
    if (gsap) gsap.set($$('.shot .panel, .shot .stop, #hero .panel > *'), { clearProps: 'all' });
    if (ST) { ST.refresh(); spy(); }
    if (at) { back(at); requestAnimationFrame(function () { back(at); }); }
    return why;
  }

  /* the part of the frame the words leave free, as parts of the width: the machine goes in its middle */
  function free(s, W) {
    var p = s.panel, gap = 24, R = (W - 64) / W; // R: the section rail is on the right edge
    if (!p || !s.pinned) return [0, 1];
    var x0 = p.offsetLeft, x1 = x0 + p.offsetWidth;
    if (p.classList.contains('trio')) {
      var mac = $('.card.mac', p), side = $('.side-cards', p);
      var a0 = x0 + mac.offsetLeft + mac.offsetWidth, a1 = x0 + side.offsetLeft;
      var b0 = Math.max(a0, x0 + side.offsetLeft + side.offsetWidth);
      if (a1 - a0 > W - b0) return [(a0 + gap) / W, (a1 - gap) / W];
      return [(b0 + gap) / W, R];
    }
    if (p.classList.contains('side-r')) return [0.01, (x0 - gap) / W];
    return [(x1 + gap) / W, R];
  }

  /* the one timeline: time on it is scroll, in pixels */
  function build() {
    var vh = window.innerHeight, W = window.innerWidth, y = window.scrollY, S = stage.state;
    if (trig) trig.kill();
    if (tl) tl.kill();
    extra.forEach(function (x) { x.kill(); }); extra = [];
    secs = $$('[data-shot]').map(function (el) {
      var s = { el: el, name: el.getAttribute('data-shot'), top: el.getBoundingClientRect().top + y, len: el.offsetHeight, pinned: el.classList.contains('shot'),
        panel: $('.panel', el), stops: $$('.stop', el), bar: $$('.bar li', el) };
      s.stuck = s.pinned ? s.len - vh : 0;
      s.p = stage.shot(s.name, { free: free(s, W) });
      return s;
    });
    var max = ST.maxScroll(window), byName = {};
    secs.forEach(function (s) { byName[s.name] = s; });
    stage.place(byName.order ? byName.order.p : secs[0].p);
    tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    var hero = secs[0];
    tl.set(S, camOf(hero.p, { orb: 1, steps: -1, stepsOn: 0, screens: 0, screensOn: 0 }), 0);

    secs.forEach(function (b, i) {
      var a = secs[i - 1];
      var inAt = b.top, outAt = b.top + b.stuck - FADE * vh, hold0 = b.top + FADE * vh;
      /* the camera travels to this shot while the words of the last one leave and these come */
      if (a) {
        var t0 = a.pinned ? a.top + a.stuck - (a.name === 'download' ? 0 : FADE * vh) : a.top + a.len - vh;
        var t1 = b.pinned ? hold0 : b.top - 0.3 * vh;
        t1 = Math.min(t1, max); t0 = Math.min(t0, t1 - 1);
        tl.to(S, camOf(b.p, { duration: t1 - t0, ease: 'power2.inOut' }), t0);
      }
      if (!b.pinned || !b.panel) return;
      /* while the words are held, the camera keeps moving a little; the machine turns in "your records", and the
         camera slowly comes nearer the machine and the phone in "work together" */
      var from = i ? hold0 : 0, hold = Math.max(1, outAt - from);
      tl.to(S, b.name === 'safe' ? { myaw: 18, az: '+=5', duration: hold } : b.name === 'together' ? { az: '-=4', el: '+=1.2', dist: '-=0.12', duration: hold } : { az: '+=3.5', el: '+=0.8', duration: hold }, from);
      /* the words of the shot: in, held, out (opacity and transform only) */
      if (i) tl.fromTo(b.panel, { opacity: 0, y: 46, rotationX: 8, scale: 0.97 }, { opacity: 1, y: 0, rotationX: 0, scale: 1, duration: FADE * vh, ease: 'power2.out', immediateRender: true }, inAt);
      if (b.name !== 'download') tl.to(b.panel, { opacity: 0, y: -40, rotationX: -6, scale: 0.98, duration: FADE * vh, ease: 'power2.in' }, outAt);
      /* the stops: one after another, each held for a whole window height of scroll */
      if (b.stops.length > 1) {
        var key = b.name === 'order' ? 'steps' : 'screens', on = {}, off = {};
        on[key + 'On'] = 1; off[key + 'On'] = 0;
        tl.to(S, assign(on, { duration: FADE * vh + 0.25 * vh, ease: 'power1.out' }), inAt - 0.25 * vh);
        if (key === 'steps') tl.fromTo(S, { steps: -1 }, { steps: 0, duration: FADE * vh + 0.15 * vh, ease: 'power1.inOut', immediateRender: false }, inAt - 0.1 * vh);
        b.stops.forEach(function (st, k) {
          var at = hold0 + k * BAND * vh, to = {};
          if (!k) { tl.fromTo(st, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: FADE * vh, immediateRender: true }, inAt); return; }
          /* the last stop leaves first, then this one comes, so their words never lie on top of each other */
          tl.to(b.stops[k - 1], { opacity: 0, y: -22, duration: TR * vh * 0.45, ease: 'power2.in' }, at);
          tl.fromTo(st, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: TR * vh * 0.55, ease: 'power2.out', immediateRender: true }, at + TR * vh * 0.45);
          to[key] = k;
          tl.to(S, assign(to, { duration: TR * vh + 0.08 * vh, ease: 'power2.inOut' }), at - 0.04 * vh);
        });
        var last = {}; last[key] = b.stops.length - 1 + (key === 'steps' ? 0.6 : 0.5);
        tl.to(S, assign(last, { duration: FADE * vh, ease: 'power1.in' }), outAt);
        tl.to(S, assign(off, { duration: FADE * vh, ease: 'power1.in' }), outAt);
      }
      /* the glass orb on the door: in the hero and again at the download */
      if (b.name === 'hero') tl.to(S, { orb: 0, duration: FADE * vh, ease: 'power1.in' }, outAt);
      if (b.name === 'download') {
        tl.to(S, { orb: 1, duration: FADE * vh, ease: 'power1.out' }, inAt);
        tl.to(S, { orb: 0, duration: 0.4 * vh, ease: 'power1.in' }, b.top + b.stuck);
        var dmg = $('.card.mac .go', b.el);
        extra.push(ST.create({ start: inAt - vh, end: b.top + b.stuck + vh, onToggle: function (st) { stage.orbLink(st.isActive && dmg ? dmg.getAttribute('href') : '#download'); } }));
      }
      /* the prices: the machine's display counts the example up while the words are held */
      if (b.name === 'prices') extra.push(ST.create({ start: hold0 - 0.1 * vh, end: outAt, onToggle: function (st) { if (st.isActive) countUp(); else showTime(); } }));
    });
    tl.set({}, {}, max);
    /* the steps bar follows the stop in front */
    tl.eventCallback('onUpdate', bars);
    trig = ST.create({ start: 0, end: max, scrub: 0.9, animation: tl });
    tl.progress(max ? Math.min(1, y / max) : 0);
    if (trig.getTween && trig.getTween()) trig.getTween().progress(1);
    built = true;
    html.setAttribute('data-stage', 'on');
    note();
  }
  function assign(o, more) { for (var k in more) o[k] = more[k]; return o; }
  var lastBar = {};
  function bars() {
    var S = stage.state;
    secs.forEach(function (s) {
      if (!s.bar.length) return;
      var k = Math.round(s.name === 'order' ? S.steps : S.screens);
      if (lastBar[s.name] === k) return;
      lastBar[s.name] = k;
      s.bar.forEach(function (li, j) { li.classList.toggle('done', j < k); li.classList.toggle('now', j === k); });
      s.stops.forEach(function (st, j) { st.classList.toggle('now', j === k); }); // only the stop in front takes the mouse
    });
  }

  /* the machine's display shows the time (null), like the app; in the prices shot it counts 1 kg Rs 300 up to
     3 kg Rs 700, the example in the words */
  function showTime() { if (counting) { counting.kill(); counting = null; } stage.setDisplay(null); }
  function countUp() {
    if (counting) counting.kill();
    stage.setDisplay('1 kg\nRs 300');
    counting = gsap.timeline({ delay: 0.5 })
      .add(function () { stage.setDisplay('2 kg\nRs 500'); }, 0.9)
      .add(function () { stage.setDisplay('3 kg\nRs 700'); }, 1.8);
  }

  /* the opening, like the app's: black, the aura rises and the machine comes forward out of the dark */
  function opening() {
    var kids = $('#hero .panel').children;
    gsap.set(kids, { opacity: 0 });
    gsap.timeline({ delay: 0.1 })
      .to(stage.state, { intro: 1, duration: 3.4, ease: 'none' }, 0)
      .add(function () { html.classList.add('hero-in'); }, 1.35)
      .fromTo(kids, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08, ease: 'power3.out', immediateRender: false }, 1.35)
      .add(function () { html.classList.add('opened'); }, 2.3);
  }

  /* Tab reaches words that are not in front: the page moves to where they are fully shown */
  function focusing() {
    document.addEventListener('focusin', function (e) {
      if (!built) return;
      var t = e.target, el = t.closest && t.closest('.shot'), s = null;
      secs.forEach(function (x) { if (x.el === el) s = x; });
      if (!s) return;
      var vh = window.innerHeight, y = window.scrollY, lo, hi, at;
      var stop = t.closest('.stop'), k = stop ? s.stops.indexOf(stop) : -1;
      if (s.name === 'hero') { lo = 0; hi = s.stuck - FADE * vh; at = 0; }
      else if (k > 0 || (k === 0 && s.stops.length > 1)) { lo = s.top + FADE * vh + k * BAND * vh + (k ? TR * vh : 0); hi = lo + BAND * vh - TR * vh; at = lo + 0.05 * vh; }
      else { lo = s.top + FADE * vh; hi = s.top + s.stuck - FADE * vh; at = lo + 0.05 * vh; }
      if (y >= lo && y <= hi) return;
      window.scrollTo({ top: Math.round(at), behavior: 'instant' });
      ST.update();
      if (trig && trig.getTween && trig.getTween()) trig.getTween().progress(1);
    });
  }

  /* the camera leans a little toward the mouse */
  function pointer() {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    window.addEventListener('pointermove', function (e) { stage.pointer(e.clientX / window.innerWidth * 2 - 1, e.clientY / window.innerHeight * 2 - 1); }, { passive: true });
    html.addEventListener('pointerleave', function () { stage.pointer(0, 0); });
  }

  /* the smallest window for the stage, as in js/head.js: below it the panels would not fit */
  var MIN_W = 980, MIN_H = 680;
  var resizing = 0, lastW = 0, lastH = 0;
  function onResize() {
    clearTimeout(resizing);
    resizing = setTimeout(function () {
      if (html.getAttribute('data-stage') === 'off' || !html.classList.contains('st')) return;
      if (window.innerWidth === lastW && window.innerHeight === lastH) return;
      lastW = window.innerWidth; lastH = window.innerHeight;
      if (lastW < MIN_W || lastH < MIN_H) { plain('small'); return; }
      var at = place;
      stage.resize(); ST.refresh(); build();
      if (at) stay(at);
    }, 220);
  }

  /* a link to a place on the page (top bar, rail, buttons, the orb): the page jumps there, and so does the
     camera, at once, without racing through every shot in between */
  function jumping() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || !built) return;
      requestAnimationFrame(function () {
        if (!built) return;
        ST.update();
        var tw = trig && trig.getTween && trig.getTween();
        if (tw) tw.progress(1);
      });
    });
  }

  function stageBoot() {
    lastW = window.innerWidth; lastH = window.innerHeight;
    load('js/vendor/three.min.js')
      .then(function () { return load('js/machine.js').catch(function () {}); })
      .then(function () {
        /* js/head.js gave up waiting and showed the plain page: it stays plain */
        if (!html.classList.contains('st')) { plain('the 3D files came too late'); return; }
        var pics = { steps: $$('#order .pic img'), screens: $$('#screens .pic img'), phone: $$('#together .pic img') };
        /* the first picture is slow to come (the graphics card prepares its programs): the opening waits for
           it, and if it never comes the plain page is shown */
        var slow = setTimeout(function () { if (!html.classList.contains('st-on')) plain('the first picture did not come'); }, 5000);
        stage = window.LCStage.start(window.THREE, {
          canvas: $('#gl'), cssEl: $('#css3d'), tier: html.classList.contains('st-hi') ? 'hi' : 'lo', pics: pics,
          onFirst: function () {
            clearTimeout(slow);
            if (!html.classList.contains('st')) { plain('the plain page was already shown'); return; }
            if (html.getAttribute('data-stage') === 'off') return;
            html.classList.add('st-on'); opening();
          },
          onLost: function () { plain('the graphics stopped'); }
        });
        html.classList.add('st-run');
        build(); spy(); pointer(); focusing(); jumping(); showTime();
        window.addEventListener('resize', onResize);
        window.addEventListener('scroll', noteSoon, { passive: true });
        window.LCPage = { stage: stage, secs: function () { return secs.map(function (s) { return { name: s.name, top: s.top, stuck: s.stuck, len: s.len, stops: s.stops.length }; }); }, FADE: FADE, BAND: BAND, TR: TR };
      })
      .catch(function (e) { plain(e && e.message); });
  }

  function boot() {
    faq(); rail();
    if (html.classList.contains('st') && gsap && ST && window.LCStage) stageBoot();
    else { html.classList.remove('st', 'st-hi', 'st-lo'); html.classList.add('opened'); html.setAttribute('data-stage', 'off'); spy(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

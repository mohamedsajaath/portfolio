/* The movement of the page. On the 3D stage one timeline follows the scroll: it moves the camera (js/stage.js) from
   shot to shot and brings the words in and out. Without the stage the page stays plain and complete. */
(function () {
  'use strict';
  var html = document.documentElement, gsap = window.gsap, ST = window.ScrollTrigger;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var FADE = .22, SWAP = .2, MIN_W = 980, MIN_H = 680; // in window heights; the smallest window for the stage
  if (gsap && ST) { gsap.registerPlugin(ST); ST.config({ ignoreMobileResize: true }); }

  /* ---------- every page: top bar, rail, questions ---------- */
  var links = $$('.rail a'), keys = $$('.keys a'), queued = false;
  var targets = links.map(function (a) { return $(a.getAttribute('href')); });
  function where() {
    queued = false;
    var y = scrollY, vh = innerHeight, n = targets.length, i = 0, at = targets.map(function (e, k) { return k ? e.getBoundingClientRect().top + y - .55 * vh : 0; });
    html.classList.toggle('scrolled', y > 8);
    while (i + 1 < n && y >= at[i + 1]) i++;
    if (y >= document.documentElement.scrollHeight - vh - 2) i = n - 1;
    var f = i + 1 < n ? Math.max(0, Math.min(1, (y - at[i]) / Math.max(1, at[i + 1] - at[i]))) : 0;
    $('.rail').style.setProperty('--p', (i + f) / (n - 1));
    links.forEach(function (a, k) { a.classList.toggle('done', k < i); if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    var id = targets[i].id, group = id === 'install' || id === 'faq' ? id : id === 'hero' || id === 'download' ? '' : 'about';
    keys.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + group); });
    $('.rail').classList.toggle('on-paper', !!$('#install') && $('#install').getBoundingClientRect().top < vh * .5);
  }
  function soon() { if (!queued) { queued = true; requestAnimationFrame(where); } }
  addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); addEventListener('load', soon); where();

  if (gsap && html.classList.contains('motion')) $$('details.q').forEach(function (d) {
    var body = $('.a', d), tw;
    $('summary', d).addEventListener('click', function (e) {
      e.preventDefault(); if (tw) tw.kill();
      if (!d.open) { d.open = true; tw = gsap.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: .4, ease: 'power2.out', clearProps: 'height,opacity' }); }
      else tw = gsap.to(body, { height: 0, opacity: 0, duration: .28, ease: 'power2.inOut', onComplete: function () { d.open = false; gsap.set(body, { clearProps: 'height,opacity' }); } });
    });
  });

  /* ---------- the 3D stage ---------- */
  if (!html.classList.contains('st') || !gsap || !ST || !window.Stage) return html.classList.remove('st');
  var secs = [], tl, trig, up = false;
  var S = Stage.state;

  function views() { // the real app pictures, beside the words
    $$('#screens .stop').forEach(function (s, i) {
      var pin = $('#screens .pin'), box = $('.views', pin) || pin.appendChild(Object.assign(document.createElement('div'), { className: 'views' }));
      box.setAttribute('aria-hidden', 'true');
      var img = $('img', s).cloneNode(); img.alt = ''; img.loading = i ? 'lazy' : 'eager'; img.sizes = '60vw';
      var v = document.createElement('div'); v.className = 'view'; v.appendChild(img); box.appendChild(v);
    });
  }
  /* the middle of what the panel leaves free, as an offset from the middle of the window */
  function free(sec) {
    var p = $('.panel', sec), W = innerWidth; if (!p || p.classList.contains('duo')) return 0;
    var x = p.offsetLeft, w = p.offsetWidth;
    return p.classList.contains('side-r') ? (x / 2) / W - .5 : ((x + w + W - 64) / 2) / W - .5;
  }
  function build() {
    var vh = innerHeight, y = scrollY;
    if (trig) trig.kill(); if (tl) tl.kill();
    secs = $$('[data-shot]').map(function (el) {
      var name = el.dataset.shot, top = el.getBoundingClientRect().top + y;
      return { el: el, name: name, top: top, stuck: Math.max(0, el.offsetHeight - vh), panel: $('.panel', el), stops: $$('.stop', el), bar: $$('.bar li', el), views: $$('.view', el),
        shot: Object.assign({}, Stage.shots[name], { off: free(el) }), moves: (Stage.stops && Stage.stops[name]) || [] };
    });
    tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    tl.set(S, Object.assign({}, secs[0].shot), 0);
    secs.forEach(function (b, i) {
      var a = secs[i - 1], first = b.moves[0] || {}, inAt = b.top, hold = b.top + FADE * vh, out = b.top + b.stuck - FADE * vh, last = b.name === 'download';
      if (a) {
        /* what can only jump (which seal, which design, what is filled in) changes half way, while the camera moves */
        var to = Object.assign({}, b.shot, first), t0 = a.top + a.stuck - FADE * vh, len = hold - t0, jump = {}; to.off = b.shot.off;
        ['seal', 'look', 'fill'].forEach(function (k) { if (k in to) { jump[k] = to[k]; delete to[k]; } });
        if (b.name === 'seals') { jump.press = 0; delete to.press; }
        tl.to(S, Object.assign({ duration: len, ease: 'power2.inOut' }, to), t0).set(S, jump, t0 + len * .5);
        tl.fromTo(b.panel, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: FADE * vh, ease: 'power2.out' }, inAt);
      }
      tl.to(b.panel, { opacity: 0, y: last ? 0 : -44, duration: FADE * vh, ease: 'power2.in' }, last ? b.top + b.stuck + .3 * vh : out);
      var n = b.stops.length; if (n < 2) return;
      var step = (out - hold) / n;
      b.stops.forEach(function (s, k) {
        var at = hold + k * step;
        if (k) {
          tl.to(b.stops[k - 1], { opacity: 0, y: -20, duration: SWAP * vh * .45, ease: 'power2.in' }, at).set(b.stops[k - 1], { visibility: 'hidden' }, at + SWAP * vh * .45);
          tl.fromTo(s, { opacity: 0, y: 22, visibility: 'hidden' }, { opacity: 1, y: 0, visibility: 'visible', duration: SWAP * vh * .55, ease: 'power2.out' }, at + SWAP * vh * .45);
          var m = Object.assign({}, b.moves[k]); delete m.off;
          if (b.moves[k]) {
            var j = {}; ['seal', 'look', 'fill'].forEach(function (q) { if (q in m) { j[q] = m[q]; delete m[q]; } });
            if (b.name === 'seals') { j.press = 0; delete m.press; }
            tl.set(S, j, at + SWAP * vh * .4);
            if (Object.keys(m).length) tl.to(S, Object.assign({ duration: b.name === 'seals' ? .36 * vh : Math.min(step * .7, .7 * vh), ease: 'power1.inOut' }, m), at + SWAP * vh * .2);
            if (b.name === 'seals') tl.to(S, { press: 1, duration: step * .5, ease: 'none' }, at + SWAP * vh + .1 * vh);
          }
        }
        var v = b.views[k]; if (!v) return;
        tl.fromTo(v, { opacity: 0, y: k ? 60 : 90, rotationX: 9, rotationY: -12, scale: .93 }, { opacity: 1, y: 0, rotationX: 0, rotationY: -4, scale: 1, duration: FADE * vh, ease: 'power2.out' }, k ? at : inAt);
        tl.to(v, { opacity: 0, y: -46, scale: .97, duration: FADE * vh, ease: 'power2.in' }, k < n - 1 ? at + step : out);
      });
      tl.eventCallback('onUpdate', bars);
    });
    var end = Math.max(1, ST.maxScroll(window)); tl.set({}, {}, end);
    trig = ST.create({ start: 0, end: end, scrub: .8, animation: tl });
    tl.progress(Math.min(1, y / end)); var t = trig.getTween && trig.getTween(); if (t) t.progress(1);
    bars();
  }
  function bars() {
    var vh = innerHeight, y = tl.time();
    secs.forEach(function (s) {
      var n = s.stops.length; if (n < 2) return;
      var hold = s.top + FADE * vh, step = (s.stuck - 2 * FADE * vh) / n, k = Math.max(0, Math.min(n - 1, Math.floor((y - hold - SWAP * vh * .45) / step)));
      if (s.k === k) return; s.k = k;
      s.bar.forEach(function (li, j) { li.classList.toggle('done', j < k); li.classList.toggle('now', j === k); });
    });
  }
  /* Tab to words that are not in front, and the page moves to them (so panels only fade; they are never hidden) */
  document.addEventListener('focusin', function (e) {
    var el = up && e.target.closest('.shot'), s = el && secs.filter(function (x) { return x.el === el; })[0]; if (!s) return;
    var vh = innerHeight, i = s.stops.indexOf(e.target.closest('.stop')), lo = s === secs[0] ? 0 : s.top + FADE * vh, hi = s.top + s.stuck - FADE * vh, n = s.stops.length;
    if (i >= 0 && n > 1) { var step = (hi - lo) / n; lo += i * step + SWAP * vh; hi = lo + step - SWAP * vh; }
    if (scrollY < lo - 1 || scrollY > hi) scrollTo({ top: Math.round(lo + 2), behavior: 'instant' });
  });
  /* a link lands where the words are fully there */
  document.addEventListener('click', function (e) {
    var a = up && e.target.closest('a[href^="#"]'), t = a && a.getAttribute('href').length > 1 && $(a.getAttribute('href')), s = t && secs.filter(function (x) { return x.el === t; })[0]; if (!s) return;
    e.preventDefault(); history.replaceState(null, '', a.getAttribute('href'));
    scrollTo({ top: s === secs[0] ? 0 : Math.round(s.top + (FADE + .03) * innerHeight), behavior: 'smooth' });
  });
  function plain() { // leaves the stage for good, at the same section
    var y = scrollY, now = secs[0]; secs.forEach(function (s) { if (s.top <= y + innerHeight * .5) now = s; });
    up = false; Stage.pause(true); if (trig) trig.kill(); if (tl) tl.kill();
    html.classList.remove('st', 'st-run'); gsap.set($$('.shot .panel,.shot .stop'), { clearProps: 'all' });
    if (now && y > 10) now.el.scrollIntoView({ behavior: 'instant' }); soon();
  }
  var timer, W = innerWidth, H = innerHeight;
  addEventListener('resize', function () {
    if (!up) return; clearTimeout(timer);
    timer = setTimeout(function () {
      if (innerWidth === W && innerHeight === H) return;
      if (innerWidth < MIN_W || innerHeight < MIN_H) return plain();
      var s = secs[0], y = scrollY; secs.forEach(function (x) { if (x.top <= y) s = x; }); var f = (y - s.top) / Math.max(1, s.el.offsetHeight * H / innerHeight), el = s.el;
      W = innerWidth; H = innerHeight; Stage.resize(); build();
      scrollTo({ top: el.getBoundingClientRect().top + scrollY + f * el.offsetHeight, behavior: 'instant' });
    }, 160);
  });
  document.addEventListener('visibilitychange', function () { if (up) Stage.pause(document.hidden); });

  views();
  Stage.start($('#gl'), { lite: html.classList.contains('lite') }).then(function () {
    if (!html.classList.contains('st')) return Stage.pause(true);
    html.classList.add('st-run'); up = true; build();
    if (location.hash && $(location.hash) && scrollY < 10) { var h = secs.filter(function (s) { return '#' + s.el.id === location.hash; })[0]; if (h && h !== secs[0]) scrollTo({ top: h.top + (FADE + .03) * innerHeight, behavior: 'instant' }); else if (!h) $(location.hash).scrollIntoView({ behavior: 'instant' }); }
    addEventListener('pointermove', function (e) { Stage.pointer(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }, { passive: true });
    /* the room is covered by the paper at the end: no need to draw it */
    ST.create({ trigger: '#install', start: 'top top', end: 'max', onToggle: function (t) { Stage.pause(t.isActive); } });
    if (scrollY < 10) { // the opening: the sun rises while the first invoice prints
      var sun = S.sun, hero = $$('#hero .panel > *'); tl.pause();
      gsap.set(hero, { opacity: 0 });
      gsap.fromTo(S, { sun: .02 }, { sun: sun, duration: 2.2, ease: 'power2.inOut' });
      gsap.fromTo(S, { print: 0, press: 0 }, { print: S.print, duration: 1.8, delay: .5, ease: 'none', onComplete: function () { gsap.to(S, { press: Stage.shots.hero.press, duration: 1.5, ease: 'none' }); } });
      gsap.fromTo(hero, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .9, stagger: .07, delay: .7, ease: 'power3.out', clearProps: 'opacity,transform' });
    }
  }).catch(function (e) { console.warn('The 3D room could not start', e); plain(); });
})();

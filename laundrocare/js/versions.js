/* LaundroCare versions page (versions.html). It runs in <head>, before anything is drawn (the strict CSP allows no
   inline script, hence a file), and first only sets classes on <html>: that JavaScript is on, which computer this
   is (for the phone note and the Intel note, the same test as js/head.js), and whether movement is welcome.
   Once the page is read, the top bar's glass follows the scroll, as on index.html. Only when movement is welcome,
   GSAP (js/vendor/gsap.min.js, fetched here) brings each part in gently as it comes into view: opacity and transform
   only. Without JavaScript, or with reduced motion, there is no GSAP at all and everything simply shows. */
(function () {
  'use strict';
  var html = document.documentElement;
  html.classList.remove('no-js');
  html.classList.add('js');

  /* ---- which computer is this? ---- */
  var ua = navigator.userAgent || '';
  var uad = navigator.userAgentData;
  var platform = (uad && uad.platform) || navigator.platform || '';
  var iPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  var handheld = !!(uad && uad.mobile) || iPadOS || /iPhone|iPad|iPod|Android|Mobile|Windows Phone/i.test(ua);
  var os = handheld ? 'phone' : /win/i.test(platform) || /Windows NT/.test(ua) ? 'win' : /mac/i.test(platform) || /Mac OS X/.test(ua) ? 'mac' : 'other';
  html.classList.add('os-' + os);
  // Chrome and Edge can tell an Intel Mac from Apple Silicon; Safari cannot, and then nothing is shown.
  if (os === 'mac' && uad && uad.getHighEntropyValues) {
    uad.getHighEntropyValues(['architecture']).then(function (v) { if (v.architecture === 'x86') html.classList.add('mac-intel'); }, function () {});
  }

  /* ---- movement: only when welcome. Until GSAP has started, the parts marked data-rv wait unseen (html.rv in
     css/versions.css); whatever fails, after 3 s they simply show. ---- */
  var motion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) && 'IntersectionObserver' in window;
  var safety = 0;
  function showAll() { clearTimeout(safety); html.classList.remove('rv'); }
  if (motion) {
    html.classList.add('motion', 'rv');
    safety = setTimeout(showAll, 3000);
    var s = document.createElement('script');
    s.src = 'js/vendor/gsap.min.js';
    s.onload = function () { whenRead(function () { if (window.gsap) reveals(window.gsap); else showAll(); }); };
    s.onerror = showAll;
    document.head.appendChild(s);
  }

  function whenRead(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn();
  }

  /* ---- the reveals. A part comes in once it is in view; parts that come into view together follow one another
     in reading order. A node lights up first, then the line to the next version is drawn down from it. ---- */
  function reveals(gsap) {
    if (!html.classList.contains('rv')) return; // the 3 s safety already showed everything: no movement now
    clearTimeout(safety);
    var parts = Array.prototype.slice.call(document.querySelectorAll('[data-rv]'));
    var FROM = {
      node: { opacity: 0, scale: 0.55 },
      card: { opacity: 0, y: 46, rotationX: 7, transformPerspective: 1400, transformOrigin: '50% 0%' },
      part: { opacity: 0, y: 22 }
    };
    var TO = {
      node: { opacity: 1, scale: 1, duration: 0.9, ease: 'back.out(1.8)' },
      card: { opacity: 1, y: 0, rotationX: 0, duration: 1.1, ease: 'power3.out' },
      part: { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
    };
    function kind(el) { return el.classList.contains('node') ? 'node' : el.classList.contains('vcard') ? 'card' : 'part'; }
    // what is in the window already comes in at once, also in the band at its bottom edge that the observer below
    // leaves out (measured here, before the parts are moved to where they start from)
    var H = window.innerHeight;
    var inView = parts.filter(function (el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < H; });
    parts.forEach(function (el) { gsap.set(el, FROM[kind(el)]); });
    gsap.set(document.querySelectorAll('.rel'), { '--draw': 0 });
    html.classList.remove('rv');

    var io = new IntersectionObserver(function (entries) {
      var now = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
      now.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; }); // reading order
      now.forEach(function (el, i) { show(el, Math.min(i * 0.09, 0.6)); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 }); // 0: a card taller than the window still comes in at once
    inView.forEach(function (el, i) { show(el, Math.min(i * 0.09, 0.6)); });
    parts.forEach(function (el) { if (el.getAttribute('data-rv') !== 'in') io.observe(el); });

    /* at once: no tween, the part simply shows (for the keyboard) */
    function show(el, delay, atOnce) {
      if (el.getAttribute('data-rv') === 'in') return;
      el.setAttribute('data-rv', 'in');
      io.unobserve(el);
      var k = kind(el), line = k === 'node' ? el.parentNode : null;
      if (atOnce) {
        gsap.killTweensOf(el);
        gsap.set(el, { clearProps: 'all' });
        if (line) { gsap.killTweensOf(line); gsap.set(line, { '--draw': 1 }); }
        return;
      }
      var to = { delay: delay, clearProps: 'all' };
      for (var p in TO[k]) to[p] = TO[k][p];
      gsap.to(el, to);
      if (line) gsap.to(line, { '--draw': 1, duration: 1.6, delay: delay + 0.35, ease: 'power2.inOut' });
    }

    /* the end of the page is reached: whatever has not come in yet comes in now (nothing stays unseen below the band) */
    function atEnd() {
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
      window.removeEventListener('scroll', atEnd);
      parts.forEach(function (el) { show(el, 0); });
    }
    window.addEventListener('scroll', atEnd, { passive: true });

    /* the page stops moving: what is in the window by then comes in too, also in the band at its bottom edge.
       48 px allows for the parts still standing lower, where they start from (a card starts 46 px down). */
    var idle = 0;
    function settle() {
      var h = window.innerHeight + 48, k = 0;
      parts.forEach(function (el) {
        if (el.getAttribute('data-rv') === 'in') return;
        var r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < h) show(el, Math.min(k++ * 0.09, 0.6));
      });
    }
    window.addEventListener('scroll', function () { clearTimeout(idle); idle = setTimeout(settle, 400); }, { passive: true });

    /* Tab reaches a version that has not come in yet: all of it shows at once, so the focus ring is never hidden */
    document.addEventListener('focusin', function (e) {
      var box = e.target.closest && e.target.closest('.rel, .v-head');
      if (!box) return;
      Array.prototype.forEach.call(box.querySelectorAll('[data-rv]'), function (el) { show(el, 0, true); });
    });
  }

  /* ---- the top bar's glass comes in once the page moves ---- */
  whenRead(function () {
    var scrolled = false;
    function onScroll() {
      var s = window.scrollY > 8;
      if (s !== scrolled) { scrolled = s; html.classList.toggle('scrolled', s); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  });
})();

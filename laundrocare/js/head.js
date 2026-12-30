/* LaundroCare download page: the first lines, run in <head> before anything is drawn. They say that JavaScript
   is on, which computer this is, whether movement is welcome and whether the 3D stage can run, so the page is
   drawn right the first time. (The strict CSP allows no inline script, hence a file.) */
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

  /* ---- the 3D stage: a computer, movement welcome, not saving data, a big enough window, and WebGL 2 on a
     real graphics chip. Otherwise the plain page (the film still and the CSS aura). ---- */
  var motion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)').matches);
  var conn = navigator.connection;
  var save = !!(conn && conn.saveData);
  if (motion) html.classList.add('motion');
  function webgl2() {
    try {
      var c = document.createElement('canvas');
      var gl = c.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
      if (!gl) return false;
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return true;
    } catch (e) { return false; }
  }
  // (980 × 680: in a narrower or lower window the stage panels would not fit; js/site.js uses the same limits on resize)
  if (motion && !handheld && !save && window.innerWidth >= 980 && window.innerHeight >= 680 && webgl2()) {
    // a lighter stage (no bloom, fewer bubbles, pixel ratio 1) on machines with 4 cores or 4 GB or less
    var cores = navigator.hardwareConcurrency || 8, mem = navigator.deviceMemory || 8;
    html.classList.add('st', cores <= 4 || mem <= 4 ? 'st-lo' : 'st-hi');
  }

  /* ScrollTrigger gives <body> an empty style attribute once if it has none, and the strict CSP would refuse
     that. A style set through the CSSOM is allowed, so the body gets one before the deferred scripts run. */
  document.addEventListener('readystatechange', function once() {
    if (!document.body) return;
    if (!document.body.hasAttribute('style')) document.body.style.setProperty('--ready', '1');
    document.removeEventListener('readystatechange', once);
  });

  /* Safety: whatever fails, after 6 s the top bar and the words show, and if the stage has not started
     (js/site.js sets html.st-run) the plain page takes its place. */
  setTimeout(function () {
    if (html.classList.contains('st') && !html.classList.contains('st-run')) html.classList.remove('st', 'st-hi', 'st-lo', 'st-on');
    html.classList.add('opened');
  }, 6000);
})();

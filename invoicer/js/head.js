/* Runs first: which computer this is, whether movement is welcome, and whether the 3D stage can run. */
(function () {
  'use strict';
  var html = document.documentElement, ua = navigator.userAgent || '', uad = navigator.userAgentData;
  html.classList.remove('no-js'); html.classList.add('js');
  var platform = (uad && uad.platform) || navigator.platform || '';
  var phone = !!(uad && uad.mobile) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || /iPhone|iPad|iPod|Android|Mobile/i.test(ua);
  var os = phone ? 'phone' : /win/i.test(platform) ? 'win' : /mac/i.test(platform) ? 'mac' : 'other';
  html.classList.add('os-' + os);
  if (os === 'mac' && uad && uad.getHighEntropyValues) uad.getHighEntropyValues(['architecture']).then(function (v) { if (v.architecture === 'x86') html.classList.add('mac-intel'); }, function () {});
  var motion = matchMedia('(prefers-reduced-motion: no-preference)').matches, net = navigator.connection;
  if (motion) html.classList.add('motion');
  function webgl() {
    try {
      var gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
      if (!gl) return false;
      var lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
      return true;
    } catch (e) { return false; }
  }
  /* below 980 x 680 the panels would not fit; js/site.js uses the same limits */
  if (motion && !phone && !(net && net.saveData) && innerWidth >= 980 && innerHeight >= 680 && webgl())
    html.classList.add('st', (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 ? 'lite' : 'full');
  /* whatever fails, the plain page is there after 12 seconds */
  setTimeout(function () { if (!html.classList.contains('st-run')) html.classList.remove('st'); }, 12000);
})();

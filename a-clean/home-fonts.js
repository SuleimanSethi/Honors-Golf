// The home page's lettering: Plus Jakarta Sans (the owner's pick, 2026-12-01: "lets go with plus jakarta sans", home page
// only for now). html[data-hf="jakarta"] (home-fonts.css) sets the face; this script marks text of 28 px and up as
// .hf-display (its display weight and tracking), measured at the page's base sizes, and re-marks after a section's
// variation changes. The trial switch (six pairings) is in git history (37bc419).
(function () {
  'use strict';
  function mark() {
    var root = document.documentElement, was = root.getAttribute('data-hf');
    if (was) root.removeAttribute('data-hf');
    document.querySelectorAll('main h1, main h2, main h3, main h4, main p, main strong, main b, main span, main a, footer h2').forEach(function (e) {
      if (e.closest('.hv-vbar')) return;
      var own = [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
      if (!own) return;
      var fs = parseFloat(getComputedStyle(e).fontSize);
      if (fs >= 28) { e.classList.add('hf-display'); e.style.setProperty('--hf-fs', fs + 'px'); }
    });
    if (was) root.setAttribute('data-hf', was);
  }
  function start() { mark(); window.dispatchEvent(new Event('resize')); }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
  document.addEventListener('variantchange', function () { requestAnimationFrame(mark); });
})();

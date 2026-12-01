// Home page polish, agent B: points 4, 10 (carousel arrows in the heading row, Featured picks four at a time). Every behaviour checks html.pl-N when it acts (round 9, 2026-12-01).
// Point 10 (pl-10) lives in home-a-xb.js's arrow click, which reads the class at the click.
(function () {
  'use strict';
  var root = document.documentElement;

  // ---- Point 4 (pl-4): Featured picks' foot (the count and the arrows) moves into the heading row, and back ----
  // home-a-xb.js and home-a4.js listen on the whole section and keep their own references, so the moved nodes still work.
  var feat = document.querySelector('[data-feat]');
  var head = feat && feat.querySelector('.b-head');
  var foot = feat && feat.querySelector('.b-feat-foot');
  if (!head || !foot) return;
  var home = foot.parentNode, after = foot.nextSibling;
  function sync() {
    var on = root.classList.contains('pl-4');
    if (on && foot.parentNode !== head) head.appendChild(foot);
    else if (!on && foot.parentNode !== home) home.insertBefore(foot, after && after.parentNode === home ? after : null);
  }
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
  sync();
})();

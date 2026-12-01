// Home page polish, agent A: points 1, 2, 3 (first screen line, header over the hero, Shop menu). Every behaviour checks html.pl-N when it acts (round 9, 2026-12-01).
//  - 1 (pl-1a, pl-1b, pl-1c): the first screen's second line in one of three wordings that name the buyer's logo; the
//    two lines keep their spans, so their size, place and rise stay; Off puts today's words back exactly;
//  - 2 (pl-2): one condition in home-a3.js (paintHeader);
//  - 3 (pl-3): the Shop menu's hat picture shows YOUR LOGO; the rest of point 3 is home-polish-a.css.
// The switch adds and removes the classes at any time, so one observer on <html> applies and undoes both.
(function () {
  'use strict';
  var root = document.documentElement;

  // ---------- 1. the second line names the logo ----------
  var WORDINGS = {
    'pl-1a': ['Player gifts with your branding,', 'taken off your list.'],
    'pl-1b': ['Your branding on every player gift.', 'We take them off your list.'],
    'pl-1c': ['Honors Golf Supply puts your branding on the', 'player gifts, and takes them off your list.']   // broken where today's line breaks, before "player gifts": broken at the comma, the first line runs 964 px, far wider than the headline
  };
  var lines = [].slice.call(document.querySelectorAll('.r1-hero .r1-second .r1-line > span'));
  var today = lines.map(function (s) { return s.textContent; });
  var shown = null;
  var paintLine = function () {
    if (lines.length !== 2) return;
    var pick = ['pl-1a', 'pl-1b', 'pl-1c'].filter(function (c) { return root.classList.contains(c); })[0] || null;
    if (pick === shown) return;
    shown = pick;
    var words = pick ? WORDINGS[pick] : today;
    lines.forEach(function (s, i) { s.textContent = words[i]; });
  };

  // ---------- 3. the Shop menu's hat with YOUR LOGO (the same navy rope hat the page shows further down) ----------
  var hat = document.querySelector('#hdr-shop img[data-preview-img="hat"]');
  var hatToday = hat && hat.getAttribute('src');
  var paintHat = function () {
    if (!hat) return;
    var src = root.classList.contains('pl-3') ? 'img/home-a/hat-navy.webp' : hatToday;
    if (hat.getAttribute('src') !== src) hat.setAttribute('src', src);
  };

  var paint = function () { paintLine(); paintHat(); };
  paint();
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['class'] });
})();

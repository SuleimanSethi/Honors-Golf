// Home page polish, agent E: points 11, 12 (How it works markers and shorter hold, small fixes). Every behaviour checks html.pl-N when it acts (round 9, 2026-12-01).
// 11 (html.pl-11): the 1-2-3 markers on the hole drawing take a click (or Enter / Space once focused) and scroll the page to
//   where that step shows: the middle of its share of the hold, so a small scroll either way keeps it. The shorter hold
//   itself is CSS (home-polish-e.css). The markers become buttons only while the class is on; their attributes and the
//   drawing's aria-hidden come back exactly when it goes. home-r4.js reads the hold's length on every scroll frame, so a
//   scroll event after the switch is all it needs to follow.
// 12 is CSS only.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var band = document.querySelector('.r4-gdark[data-r4-pin]');
  if (!band) return;
  var run = band.querySelector('[data-r4-run]'), stick = run && run.firstElementChild;
  var svg = band.querySelector('svg.r4-gline');
  if (!run || !stick || !svg) return;
  var steps = Array.prototype.slice.call(band.querySelectorAll('[data-r4-pstep]')), n = steps.length;
  var marks = Array.prototype.slice.call(svg.querySelectorAll('text.r4-mk[data-k]'));
  var shapes = { 'r4-tee': 0, 'r4-disc': 1, 'r4-green': 2, 'r4-flag': 2 };   // the tee, the ball, the green and its flag

  function on() { return root.classList.contains('pl-11'); }
  function stepOf(el) {
    if (!el || !el.classList) return -1;
    if (el.hasAttribute('data-k')) return +el.getAttribute('data-k');
    for (var c in shapes) if (el.classList.contains(c)) return shapes[c];
    return -1;
  }
  function stepName(k) {
    var t = steps[k] && steps[k].querySelector('.r4-t');
    if (!t) return 'Step ' + (k + 1);
    var num = t.querySelector('.r4-n');
    return 'Step ' + (k + 1) + ': ' + t.textContent.slice(num ? num.textContent.length : 0).trim();
  }
  function go(k) {      // the same sums as home-r4.js: the step is floor(p * n), p the share of the hold scrolled
    var r = run.getBoundingClientRect(), top = parseFloat(getComputedStyle(stick).top) || 0;
    var span = r.height - stick.offsetHeight;
    if (span <= 0) return;
    var y = window.scrollY + r.top - top + span * (k + 0.5) / n;
    window.scrollTo({ top: Math.round(y), behavior: reduce.matches ? 'auto' : 'smooth' });
  }
  function hot(k) { if (k < 0) delete svg.dataset.plHot; else svg.dataset.plHot = k; }

  svg.addEventListener('click', function (e) {
    if (!on()) return;
    var k = stepOf(e.target);
    if (k >= 0) go(k);
  });
  svg.addEventListener('keydown', function (e) {
    if (!on() || (e.key !== 'Enter' && e.key !== ' ')) return;
    var k = stepOf(e.target);
    if (k < 0) return;
    e.preventDefault(); go(k);
  });
  svg.addEventListener('pointerover', function (e) { if (on()) hot(stepOf(e.target)); });
  svg.addEventListener('pointerleave', function () { hot(-1); });
  svg.addEventListener('focusin', function (e) {
    if (!on()) return;
    var k = stepOf(e.target);
    hot(k);
    if (k >= 0 && e.target.matches(':focus-visible')) svg.dataset.plFocus = k;
  });
  svg.addEventListener('focusout', function () { hot(-1); delete svg.dataset.plFocus; });

  // the markers as buttons while pl-11 is on; exactly as before when it goes
  var was = { hidden: svg.getAttribute('aria-hidden'), role: svg.getAttribute('role') };
  var applied = false;
  function apply(want) {
    if (want === applied) return;
    applied = want;
    if (want) {
      svg.removeAttribute('aria-hidden'); svg.setAttribute('role', 'group');
      marks.forEach(function (m) {
        m.setAttribute('tabindex', '0'); m.setAttribute('role', 'button');
        m.setAttribute('aria-label', stepName(+m.getAttribute('data-k')));
      });
    } else {
      if (marks.indexOf(document.activeElement) >= 0) document.activeElement.blur();
      marks.forEach(function (m) { m.removeAttribute('tabindex'); m.removeAttribute('role'); m.removeAttribute('aria-label'); });
      if (was.hidden === null) svg.removeAttribute('aria-hidden'); else svg.setAttribute('aria-hidden', was.hidden);
      if (was.role === null) svg.removeAttribute('role'); else svg.setAttribute('role', was.role);
      hot(-1); delete svg.dataset.plFocus;
    }
    window.dispatchEvent(new Event('scroll'));   // home-r4.js re-reads the hold, now longer or shorter
  }
  apply(on());
  new MutationObserver(function () { apply(on()); }).observe(root, { attributes: true, attributeFilter: ['class'] });
})();

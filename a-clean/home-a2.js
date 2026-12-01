// Home page, refinement round 2, agent 2 (task 43.1, 2026-11-30): the little motion in How it works and Your logo handled.
// Try your logo stays in home.js (it fills every [data-try-logo] on the page, so an upload shows in each design here).
//  - [data-a2-reveal]: the items rise in once, one after another, the first time they come into view;
//  - How it works 2: the steps are tabs; the picture beside them crossfades to each step, moving on by itself every few
//    seconds until the viewer picks one, and resting while the pointer is over it.
// Motion runs only with a fine pointer and motion allowed (html.la-motion, set in the page's head); all of it reads complete without.
(function () {
  'use strict';

  var moving = document.documentElement.classList.contains('la-motion');
  var watch = moving && 'IntersectionObserver' in window;
  function $$(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }

  // ---- the reveal ----
  if (watch) {
    var reveal = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        reveal.unobserve(e.target);
      });
    }, { threshold: 0.3 });
    $$('[data-a2-reveal]').forEach(function (el) { el.classList.add('is-waiting'); reveal.observe(el); });
  }

  // ---- How it works 2: one picture, three steps ----
  $$('[data-a2-steps]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box), timer = 0, picked = false, inView = false, over = false;
    function show(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab, pic = document.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        pic.classList.toggle('is-on', on);
      });
      if (focus) tab.focus();
    }
    function next() { var i = tabs.indexOf(box.querySelector('[aria-selected="true"]')); show(tabs[(i + 1) % tabs.length]); }
    function run() {
      clearInterval(timer);
      if (moving && inView && !picked && !over) timer = setInterval(next, 4200);
    }
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[role="tab"]');
      if (!t) return;
      picked = true; run(); show(t);
    });
    box.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(document.activeElement), n = null;
      if (i < 0) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      if (n === null) return;
      e.preventDefault(); picked = true; run(); show(tabs[n], true);
    });
    box.addEventListener('pointerenter', function () { over = true; run(); });
    box.addEventListener('pointerleave', function () { over = false; run(); });
    if (watch) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { inView = e.isIntersecting; run(); });
      }, { threshold: 0.5 }).observe(box);
    }
  });
})();

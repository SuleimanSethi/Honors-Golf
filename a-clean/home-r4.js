// Home page, How it works' moving parts (task 43.1; round 5, agent 4, then round 6, agent 4, 2026-12-01; styles in
// home-r4.css). Nine designs on the section's switch:
// 1 [data-r4-tabs]: tabs across the top that play through by themselves, 6 s a step (the running line's CSS animation
//   ends, the next tab opens), paused out of view and under the pointer or focus; a click, a key or reduced motion stops it.
//   (Round 5's code, unchanged.)
// 2 to 5 [data-r4-play]: the same play-through for the new designs (steps in the box, the golf timeline, the tee-time
//   card, the dark band): [data-r4-tab] buttons pick a step (tabs, or buttons that open their row), [data-r4-pane="k"]
//   elements show for step k; the variation carries data-step and each pane data-at (on/off) and data-rel (0 the open
//   step, 1 the next, 2 the one after) for its styles.
// 6 [data-r4-deck]: cards from the right, as Event packs' deck: the arrows, a click on the waiting card, the arrow keys
//   and a swipe or drag move it; "1 of 3" follows.
// 7 to 9 [data-r4-pin]: pinned while you scroll; the scroll through the tall frame picks the step, and --r4-p (0 to 1)
//   and --r4-pp (0 to 3) follow the scroll for the lines that fill.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var all = function (root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };

  // ---- 1. Tabs across the top ----
  all(document, '[data-r4-tabs]').forEach(function (v) {
    var tabs = all(v, '[role="tab"]'), panels = all(v, '[role="tabpanel"]'), at = 0;
    function show(k, focus) {
      at = (k + tabs.length) % tabs.length;
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === at ? 'true' : 'false'); t.tabIndex = j === at ? 0 : -1; });
      panels.forEach(function (p, j) {
        p.hidden = false; p.dataset.at = j === at ? 'on' : 'off';
        if (j === at) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true');
      });
      if (focus) tabs[at].focus();
    }
    function stop() { v.classList.add('is-manual'); }
    if (reduce.matches) stop();
    tabs.forEach(function (t, j) { t.addEventListener('click', function () { stop(); show(j); }); });
    v.querySelector('[role="tablist"]').addEventListener('keydown', function (e) {
      var k = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault(); stop(); show(k, true);
    });
    v.addEventListener('animationend', function (e) {
      if (e.animationName === 'r4-run' && !v.classList.contains('is-manual')) show(at + 1);
    });
    v.classList.add('is-out');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) { v.classList.toggle('is-out', !en.isIntersecting); });
      }, { threshold: 0.4 }).observe(v.querySelector('.r4-stage'));
    }
    v.addEventListener('pointerenter', function () { v.classList.add('is-held'); });
    v.addEventListener('pointerleave', function () { v.classList.remove('is-held'); });
    v.addEventListener('focusin', function () { v.classList.add('is-held'); });
    v.addEventListener('focusout', function () { v.classList.remove('is-held'); });
    show(0);
  });

  // ---- 2 to 5. The new play-through designs ----
  all(document, '[data-r4-play]').forEach(function (v) {
    var tabs = all(v, '[data-r4-tab]'), panes = all(v, '[data-r4-pane]'), n = tabs.length, at = 0;
    var isTab = tabs[0].getAttribute('role') === 'tab';
    function show(k, focus) {
      at = (k + n) % n;
      v.dataset.step = at;
      tabs.forEach(function (t, j) {
        var on = j === at;
        if (isTab) { t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; }
        else t.setAttribute('aria-expanded', on ? 'true' : 'false');
        t.classList.toggle('is-on', on);
        var row = t.closest('[data-r4-row]'); if (row) row.classList.toggle('is-on', on);
      });
      panes.forEach(function (p) {
        var j = +p.getAttribute('data-r4-pane'), on = j === at;
        p.dataset.at = on ? 'on' : 'off';
        p.dataset.rel = (j - at + n) % n;
        if (on) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true');
      });
      if (focus) tabs[at].focus();
    }
    function stop() { v.classList.add('is-manual'); }
    if (reduce.matches) stop();
    tabs.forEach(function (t, j) { t.addEventListener('click', function () { stop(); show(j); }); });
    v.addEventListener('keydown', function (e) {
      if (!e.target.hasAttribute || !e.target.hasAttribute('data-r4-tab')) return;
      var k = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: n - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault(); stop(); show(k, true);
    });
    v.addEventListener('animationend', function (e) {
      if (/^r4-run/.test(e.animationName) && !v.classList.contains('is-manual')) show(at + 1);
    });
    v.classList.add('is-out');
    var watch = v.querySelector('[data-r4-watch]') || v;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) { v.classList.toggle('is-out', !en.isIntersecting); });
      }, { threshold: 0.4 }).observe(watch);
    }
    v.addEventListener('pointerenter', function () { v.classList.add('is-held'); });
    v.addEventListener('pointerleave', function () { v.classList.remove('is-held'); });
    v.addEventListener('focusin', function () { v.classList.add('is-held'); });
    v.addEventListener('focusout', function () { v.classList.remove('is-held'); });
    show(0);
  });

  // ---- 6. Cards from the right ----
  all(document, '[data-r4-deck]').forEach(function (v) {
    var deck = v.querySelector('[data-r4-frame]'), cards = all(v, '[data-r4-card]'), n = cards.length, at = 0;
    var prev = v.querySelector('[data-r4-step="-1"]'), next = v.querySelector('[data-r4-step="1"]');
    var count = v.querySelector('[data-r4-at]'), live = v.querySelector('[data-r4-live]');
    function name(k) { return cards[k].getAttribute('aria-label').replace(/^\d+ of \d+: /, ''); }
    function measure() {    // the window's width without its scrollbar, and the deck's left edge in it, for the waiting card
      if (v.hidden) return;
      var vw = document.documentElement.clientWidth, r = deck.getBoundingClientRect();
      deck.style.setProperty('--r4-vw', vw + 'px');
      deck.style.setProperty('--r4-in', r.left + 'px');
      deck.style.setProperty('--r4-col', r.width + 'px');
    }
    function go(k, say) {
      at = Math.max(0, Math.min(n - 1, k));
      cards.forEach(function (c, j) {
        c.dataset.at = j === at ? 'on' : j === at + 1 ? 'next' : j > at + 1 ? 'after' : 'before';
        if (j === at) c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true');
      });
      count.textContent = at + 1;
      prev.disabled = at === 0; next.disabled = at === n - 1;
      prev.setAttribute('aria-label', at > 0 ? 'Previous step: ' + name(at - 1) : 'Previous step');
      next.setAttribute('aria-label', at < n - 1 ? 'Next step: ' + name(at + 1) : 'Next step');
      if (say) live.textContent = 'Step ' + (at + 1) + ' of ' + n + ': ' + name(at);
    }
    prev.addEventListener('click', function () { go(at - 1, true); });
    next.addEventListener('click', function () { go(at + 1, true); });
    deck.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1, true); }
    });
    var x0 = null, dx = 0, moved = false;
    deck.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('button')) return;
      x0 = e.clientX; dx = 0; moved = false;
    });
    deck.addEventListener('pointermove', function (e) {
      if (x0 === null) return;
      dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 8) { moved = true; v.classList.add('is-dragging'); try { deck.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } }
      if (moved) deck.style.setProperty('--r4-drag', (dx * ((at === 0 && dx > 0) || (at === n - 1 && dx < 0) ? 0.25 : 0.6)) + 'px');
    });
    function end() {
      if (x0 === null) return;
      x0 = null; v.classList.remove('is-dragging'); deck.style.removeProperty('--r4-drag');
      if (moved && Math.abs(dx) > 60) go(at + (dx < 0 ? 1 : -1), true);
    }
    deck.addEventListener('dragstart', function (e) { e.preventDefault(); });
    deck.addEventListener('pointerup', end);
    deck.addEventListener('pointercancel', end);
    deck.addEventListener('click', function (e) {
      if (moved) { moved = false; return; }
      var c = e.target.closest('[data-r4-card]');
      if (c && c.dataset.at === 'next') go(at + 1, true);
    });
    window.addEventListener('resize', measure);
    document.addEventListener('variantchange', function (e) { if (e.detail && e.detail.key === 'how') measure(); });
    measure(); go(0);
  });

  // ---- 7 to 9. Pinned while you scroll ----
  all(document, '[data-r4-pin]').forEach(function (v) {
    var run = v.querySelector('[data-r4-run]'), stick = run.firstElementChild, list = v.querySelector('[data-r4-list]');
    var steps = all(v, '[data-r4-pstep]'), pics = all(v, '[data-r4-ppic]'), cur = -1, queued = false;
    var plain = v.classList.contains('r4-v3');   // design 7 turns into a plain list with reduced motion
    function set(k) {
      if (k === cur) return;
      cur = k;
      v.dataset.step = k;
      var mark = function (el, j) { el.dataset.at = j === k ? 'on' : j < k ? 'past' : 'off'; };
      steps.forEach(mark); pics.forEach(mark);
      if (list) list.style.setProperty('--y', -steps[k].offsetTop + 'px');
    }
    function update() {
      queued = false;
      if (v.hidden || (plain && reduce.matches)) return;
      var r = run.getBoundingClientRect(), top = parseFloat(getComputedStyle(stick).top) || 0;
      var span = r.height - stick.offsetHeight;
      var p = span > 0 ? Math.min(1, Math.max(0, (top - r.top) / span)) : 0;
      v.style.setProperty('--r4-p', p.toFixed(4));
      v.style.setProperty('--r4-pp', (p * steps.length).toFixed(4));
      set(Math.min(steps.length - 1, Math.floor(p * steps.length)));
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', function () { cur = -1; queue(); });
    document.addEventListener('variantchange', function (e) { if (e.detail && e.detail.key === 'how') { cur = -1; queue(); } });
    update();
  });
})();

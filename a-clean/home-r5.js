// Home page, round 8, agent 5 (task 43.1, 2026-12-01): section 6, "Your branding, handled" (styles in home-r5.css).
//
// 1. The decks ([data-r5-run], designs 1 to 4). Each steps through the three stages. Its pictures and words
// [data-r5-at="i"] get data-at: on, next or before; its pickable steps [data-r5-go="i"] are pressed in turn; its arrows
// [data-r5-move="1" / "-1"], the arrow keys and a click on the waiting card move it; [data-r5-count] reads "2 of 3".
// With data-r5-auto it plays by itself, about five seconds a stage, only while it is in view and showing and not under
// the pointer, from the upload each time it comes back into view. With reduced motion nothing plays by itself.
//
// 2. The parallax ([data-r5-px], designs 1 to 5). Inside a scope, each layer (.r5-l, depth --d in the CSS) moves
// against the pointer (--mx, --my, -1 to 1) and with the scroll (--sy, -1 when the scope's middle is at the window's
// top edge, 1 at its foot); both are eased here frame by frame so nothing jumps. With reduced motion there is none.
(function () {
  'use strict';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR = 5000, N = 3;

  var runs = [].slice.call(document.querySelectorAll('[data-r5-run]')).map(function (root) {
    var auto = root.hasAttribute('data-r5-auto') && !still;
    var goes = [].slice.call(root.querySelectorAll('[data-r5-go]'));
    var items = [].slice.call(root.querySelectorAll('[data-r5-at]'));
    var count = root.querySelector('[data-r5-count]');
    var at = 0, timer = null, inView = false, hovered = false;

    function show(i) {
      at = ((i % N) + N) % N;
      root.setAttribute('data-on', String(at));
      if (count) count.textContent = (at + 1) + ' of ' + N;
      goes.forEach(function (b) { b.setAttribute('aria-pressed', Number(b.getAttribute('data-r5-go')) === at ? 'true' : 'false'); });
      items.forEach(function (el) {
        var d = ((Number(el.getAttribute('data-r5-at')) - at) % N + N) % N;
        var where = d === 0 ? 'on' : d === 1 ? 'next' : 'before';
        // a card going from the left back to the right travels unseen, without its slide
        if (el.getAttribute('data-at') === 'before' && where === 'next') {
          el.classList.add('r5-jump'); el.setAttribute('data-at', where); void el.offsetWidth; el.classList.remove('r5-jump');
        } else el.setAttribute('data-at', where);
        if (d === 0) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', 'true');
      });
      // restart the CSS animations of what just came on
      if (!still) { root.classList.remove('is-playing'); void root.offsetWidth; root.classList.add('is-playing'); }
    }
    function showing() { return !root.closest('[hidden]'); }
    function stop() { clearTimeout(timer); timer = null; }
    function schedule() {
      stop();
      if (!auto || !inView || hovered || !showing()) return;
      timer = setTimeout(function () { show(at + 1); schedule(); }, DUR);
    }
    function play(i) { show(i); schedule(); }

    goes.forEach(function (b) { b.addEventListener('click', function () { play(Number(b.getAttribute('data-r5-go'))); }); });
    [].forEach.call(root.querySelectorAll('[data-r5-move]'), function (b) {
      b.addEventListener('click', function () { play(at + Number(b.getAttribute('data-r5-move'))); });
    });
    items.forEach(function (el) {
      if (el.getAttribute('role') !== 'group') return;
      el.addEventListener('click', function () { if (el.getAttribute('data-at') === 'next') play(at + 1); });
    });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); play(at + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); play(at - 1); }
    });
    root.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') { hovered = true; stop(); } });
    root.addEventListener('pointerleave', function () { hovered = false; schedule(); });

    show(0); root.classList.remove('is-playing');
    function seen(yes) {
      var was = inView; inView = yes;
      if (inView && !was && showing()) { if (auto) play(0); else play(at); }
      if (!inView && was) { stop(); root.classList.remove('is-playing'); }
    }
    return { root: root, play: play, stop: stop, seen: seen, at: function () { return at; }, inView: function () { return inView; } };
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var r = runs.filter(function (x) { return x.root === e.target; })[0];
        if (r) r.seen(e.isIntersecting && e.intersectionRatio >= 0.4);
      });
    }, { threshold: [0, 0.4, 0.7] });
    runs.forEach(function (r) { io.observe(r.root); });
  } else runs.forEach(function (r) { r.seen(true); });

  document.addEventListener('variantchange', function (e) {
    if (!e.detail || e.detail.key !== 'logo') return;
    runs.forEach(function (r) { if (r.root === e.detail.el && r.inView()) r.play(0); else r.stop(); });
  });

  // ---------- the parallax ----------
  if (still) return;
  var clamp = function (v) { return v < -1 ? -1 : v > 1 ? 1 : v; };
  var scopes = [].slice.call(document.querySelectorAll('[data-r5-px]')).map(function (el) {
    var s = { el: el, mx: 0, my: 0, sy: 0, tx: 0, ty: 0, tsy: 0, raf: 0 };
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect();
      s.tx = clamp((e.clientX - r.left) / r.width * 2 - 1);
      s.ty = clamp((e.clientY - r.top) / r.height * 2 - 1);
      kick(s);
    });
    el.addEventListener('pointerleave', function () { s.tx = 0; s.ty = 0; kick(s); });
    return s;
  });
  function kick(s) {
    if (s.raf) return;
    s.raf = requestAnimationFrame(function step() {
      s.mx += (s.tx - s.mx) * 0.08; s.my += (s.ty - s.my) * 0.08; s.sy += (s.tsy - s.sy) * 0.12;
      var left = Math.max(Math.abs(s.tx - s.mx), Math.abs(s.ty - s.my), Math.abs(s.tsy - s.sy));
      if (left < 0.0008) { s.mx = s.tx; s.my = s.ty; s.sy = s.tsy; }
      s.el.style.setProperty('--mx', s.mx.toFixed(4));
      s.el.style.setProperty('--my', s.my.toFixed(4));
      s.el.style.setProperty('--sy', s.sy.toFixed(4));
      s.raf = left < 0.0008 ? 0 : requestAnimationFrame(step);
    });
  }
  function onScroll() {
    var vh = window.innerHeight;
    scopes.forEach(function (s) {
      if (s.el.closest('[hidden]')) return;
      var r = s.el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      s.tsy = clamp(((r.top + r.height / 2) - vh / 2) / ((vh + r.height) / 2));
      kick(s);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  document.addEventListener('variantchange', function (e) { if (e.detail && e.detail.key === 'logo') onScroll(); });
  onScroll();
})();

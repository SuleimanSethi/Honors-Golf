// Look A with four sections from look B (owner, 2026-11-30): look B's own code for them, unchanged except the drift's
// attribute (data-xb-drift, so look A's drift in home-a-motion.js doesn't take these photos). Try your logo stays in home.js.
(function () {
  'use strict';

  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var fine = matchMedia('(hover: hover) and (pointer: fine)');
  var desk = matchMedia('(min-width: 900px)');
  function canMove() { return !reduce.matches && desk.matches; }
  function canLean() { return canMove() && fine.matches; }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function $$(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }

  // ---- 1. Drift: each photo moves at its own share of the scroll while its frame is on screen ----
  var drifts = $$('[data-xb-drift]'), frame = 0;
  function paint() {
    frame = 0;
    var vh = innerHeight;
    drifts.forEach(function (img) {
      if (!canMove()) { img.style.removeProperty('--py'); return; }
      var box = img.parentElement.getBoundingClientRect();
      if (box.bottom < -40 || box.top > vh + 40) return;
      var k = parseFloat(img.getAttribute('data-xb-drift')) || 0.1, max = parseFloat(img.getAttribute('data-drift-max')) || 72;
      img.style.setProperty('--py', clamp((box.top + box.height / 2 - vh / 2) * -k, -max, max).toFixed(1) + 'px');   // never past the picture's spare edge
    });
  }
  function queue() { if (!frame) frame = requestAnimationFrame(paint); }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue, { passive: true });
  reduce.addEventListener('change', queue);
  paint();
  // ---- 2. The lean: a card tilts toward the cursor and its product nudges (--rx / --ry in degrees, --mx / --my -1..1) ----
  function lean(scope, item, target, rx, ry) {
    function parts(el) { var t = target ? el.querySelector(target) : el; return t ? t : null; }
    function reset(el) {
      var t = parts(el); if (!t) return;
      el.classList.remove('is-tilting');
      ['--rx', '--ry', '--mx', '--my'].forEach(function (v) { t.style.removeProperty(v); });
    }
    scope.addEventListener('pointermove', function (e) {
      var el = e.target.closest(item);
      if (!el || !scope.contains(el)) return;
      if (!canLean()) { reset(el); return; }
      var t = parts(el); if (!t) return;
      var r = t.getBoundingClientRect();
      var mx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1), my = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
      el.classList.add('is-tilting');
      t.style.setProperty('--ry', (mx * ry).toFixed(2) + 'deg');
      t.style.setProperty('--rx', (-my * rx).toFixed(2) + 'deg');
      t.style.setProperty('--mx', mx.toFixed(3));
      t.style.setProperty('--my', my.toFixed(3));
    });
    scope.addEventListener('pointerout', function (e) {
      var el = e.target.closest(item);
      if (el && !el.contains(e.relatedTarget)) reset(el);
    });
  }
  // ---- 8. The Origin's colors, as dots (Featured) ----
  var STYLES = window.HonorsHatStyles || {};
  $$('[data-swatches]').forEach(function (box) {
    var list = (STYLES[box.getAttribute('data-swatches')] || {}).colorways || [], max = 7;
    list.slice(0, max).forEach(function (cw) {
      var dot = document.createElement('i'); dot.style.background = cw.swatch; dot.title = cw.name; box.appendChild(dot);
    });
    var more = document.createElement('em');
    more.textContent = list.length + ' colors';
    box.appendChild(more);
    box.setAttribute('aria-label', list.length + ' colors');
  });

  // ---- 3. Featured picks: a new order on each load; Shuffle deals the next; arrows step the row ----
  var feat = document.querySelector('[data-feat]');
  if (feat) {
    var track = feat.querySelector('[data-feat-track]'), live = feat.querySelector('[data-feat-live]');
    var count = feat.querySelector('[data-feat-count]');
    var prev = feat.querySelector('[data-feat-dir="-1"]'), next = feat.querySelector('[data-feat-dir="1"]');
    var items = $$('.b-feat-item', track);
    function shuffled(list) {
      var a = list.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
      return a;
    }
    function place(order) { order.forEach(function (el) { track.appendChild(el); }); }
    place(shuffled(items));
    track.scrollLeft = 0;   // scroll snapping would follow the first card to its new place
    requestAnimationFrame(function () { track.scrollLeft = 0; ends(); });
    lean(track, '.b-feat-item', '.b-feat-stage', 5, 7);

    var busy = false;
    function deal() {
      var order = shuffled(items);
      order.forEach(function (el, i) { el.classList.remove('is-dealt'); el.style.setProperty('--deal', (i * 80) + 'ms'); });
      track.classList.remove('is-out');
      place(order);
      track.scrollTo({ left: 0, behavior: 'instant' });
      if (canMove()) { void track.offsetWidth; order.forEach(function (el) { el.classList.add('is-dealt'); }); }
      if (live) live.textContent = 'Shuffled. ' + order.map(function (el) { return el.querySelector('.b-feat-name').textContent; }).join(', ') + '.';
      ends();
      busy = false;
    }
    feat.querySelector('[data-feat-shuffle]').addEventListener('click', function () {
      if (busy) return;
      busy = true;
      if (!canMove()) { deal(); return; }
      $$('.b-feat-item', track).forEach(function (el, i) { el.style.setProperty('--deal', (i * 80) + 'ms'); });
      track.classList.add('is-out');
      setTimeout(deal, 420);
    });
    function step() { var f = track.firstElementChild; return f ? f.getBoundingClientRect().width : 380; }
    function ends() {
      var first = Math.round(track.scrollLeft / step()) + 1, shown = Math.max(1, Math.floor((track.clientWidth - 64) / step()));
      var last = Math.min(items.length, first + shown - 1);
      if (count) count.textContent = first + '–' + last + ' of ' + items.length + ', one from each category';
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    }
    feat.addEventListener('click', function (e) {
      var b = e.target.closest('[data-feat-dir]'); if (!b) return;
      // Home polish B, point 10 (html.pl-10): four cards a click, never more than the shelf shows whole (four at 1440 px)
      var n = document.documentElement.classList.contains('pl-10') ? Math.max(1, Math.min(4, Math.floor((track.clientWidth - 64) / step()))) : 1;
      track.scrollBy({ left: Number(b.getAttribute('data-feat-dir')) * step() * n, behavior: canMove() ? 'smooth' : 'auto' });
    });
    track.addEventListener('scroll', function () { requestAnimationFrame(ends); }, { passive: true });
    addEventListener('resize', ends, { passive: true });
    ends();
  }
  // ---- 5. Before and after: the slider moves the line ----
  $$('[data-compare]').forEach(function (box) {
    var range = box.querySelector('input[type="range"]');
    function set() { box.style.setProperty('--at', range.value + '%'); }
    range.addEventListener('input', set);
    set();
  });

  // ---- 6. Common questions: one open at a time (details name="faq"); its picture shows beside the list ----
  var faq = document.querySelector('[data-faq]');
  if (faq) {
    var figs = $$('[data-fig]', faq);
    $$('details[data-q]', faq).forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (!d.open) return;
        var q = d.getAttribute('data-q');
        figs.forEach(function (f) { f.classList.toggle('is-shown', f.getAttribute('data-fig') === q); });
      });
    });
  }

})();

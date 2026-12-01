// Home page, look A "Light": the motion, at brawnandfox.com's level, written for Honors (task 43.1, round 2).
//  - drift: the first screen's photo (and the players and closing photos) drift a little with the scroll;
//  - lean: studio cards tilt toward the cursor and their products nudge (--rx, --ry, --mx, --my);
//  - Featured picks: the shelf's arrows, counter and progress line; a random order on each load; Shuffle deals again;
//  - the range is dealt in once, as it first comes into view.
// Drift, lean and the deal-in run only with a fine pointer and motion allowed (html.la-motion, set in the page's head);
// the random order and the shelf's controls work everywhere. The page reads complete with all of it off.
(function () {
  'use strict';

  var moving = document.documentElement.classList.contains('la-motion');
  var clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };

  // ---------- drift: [data-drift="rate"] moves its [data-drift-target] at rate x the distance from the screen's middle ----------
  if (moving) {
    var drifts = [].slice.call(document.querySelectorAll('[data-drift]')).map(function (el) {
      return { el: el, target: el.querySelector('[data-drift-target]'), rate: Number(el.getAttribute('data-drift')) || 0.15 };
    }).filter(function (d) { return d.target; });
    var frame = 0;
    var paint = function () {
      frame = 0;
      var vh = window.innerHeight;
      drifts.forEach(function (d) {
        var r = d.el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var off = (r.top + r.height / 2 - vh / 2) * -d.rate;
        var cap = r.height * 0.08;                          // the photo is drawn 8-10% taller; never show its edge
        d.target.style.setProperty('--py', clamp(off, -cap, cap).toFixed(1) + 'px');
      });
    };
    var queue = function () { if (!frame) frame = requestAnimationFrame(paint); };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue, { passive: true });
    paint();
  }

  // ---------- lean: [data-lean] items inside a [data-lean-scope] tilt toward the cursor ----------
  var RX = 4, RY = 5;
  var reset = function (item) {
    var t = item.querySelector('[data-lean-target]') || item;
    item.classList.remove('is-tilting');
    ['--rx', '--ry', '--mx', '--my'].forEach(function (v) { t.style.removeProperty(v); });
  };
  if (moving) {
    document.querySelectorAll('[data-lean-scope]').forEach(function (scope) {
      scope.addEventListener('pointermove', function (e) {
        var item = e.target.closest('[data-lean]');
        if (!item || !scope.contains(item)) return;
        var t = item.querySelector('[data-lean-target]') || item;
        var r = t.getBoundingClientRect();
        var mx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
        var my = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
        var soft = item.hasAttribute('data-lean-soft') ? 0.5 : 1;   // the big studio set leans less
        item.classList.add('is-tilting');
        t.style.setProperty('--ry', (mx * RY * soft).toFixed(2) + 'deg');
        t.style.setProperty('--rx', (-my * RX * soft).toFixed(2) + 'deg');
        t.style.setProperty('--mx', mx.toFixed(3));
        t.style.setProperty('--my', my.toFixed(3));
      });
      scope.addEventListener('pointerout', function (e) {
        var item = e.target.closest('[data-lean]');
        if (item && !item.contains(e.relatedTarget)) reset(item);
      });
    });
  }

  // ---------- the range, dealt in once ----------
  var deck = document.querySelector('[data-deal]');
  if (deck && moving && 'IntersectionObserver' in window) {
    [].forEach.call(deck.children, function (c, i) { c.style.setProperty('--i', i); });
    deck.classList.add('is-ready');
    var io = new IntersectionObserver(function (entries) {
      if (!entries.some(function (en) { return en.isIntersecting; })) return;
      deck.classList.add('is-in');
      io.disconnect();
      setTimeout(function () { [].forEach.call(deck.children, function (c) { c.style.removeProperty('--i'); }); }, 1600);
    }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(deck);
  }

  // ---------- Featured picks: the shelf ----------
  var track = document.querySelector('[data-rail-track]');
  if (!track) return;
  var count = document.querySelector('[data-rail-count]'), bar = document.querySelector('[data-rail-bar]');
  var prev = document.querySelector('[data-rail-prev]'), next = document.querySelector('[data-rail-next]');
  var shuffleBtn = document.querySelector('[data-shuffle]');

  var step = function () { var a = track.children[0], b = track.children[1]; return a && b ? b.offsetLeft - a.offsetLeft : 396; };
  var update = function () {
    var n = track.children.length, s = step();
    var first = Math.round(track.scrollLeft / s);
    var shown = Math.max(1, Math.floor((track.clientWidth - parseFloat(getComputedStyle(track).paddingLeft)) / s + 0.15));
    var last = Math.min(n, first + shown);
    if (count) count.textContent = (first + 1) + '–' + last + ' of ' + n;
    if (bar) { bar.style.setProperty('--w', (shown / n * 100).toFixed(1) + '%'); bar.style.setProperty('--l', (first / n * 100).toFixed(1) + '%'); }
    var max = track.scrollWidth - track.clientWidth - 2;
    if (prev) prev.disabled = track.scrollLeft <= 2;
    if (next) next.disabled = track.scrollLeft >= max;
  };
  var smooth = moving ? 'smooth' : 'auto';
  if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step() * 2, behavior: smooth }); });
  if (next) next.addEventListener('click', function () { track.scrollBy({ left: step() * 2, behavior: smooth }); });
  track.addEventListener('scroll', function () { requestAnimationFrame(update); }, { passive: true });
  addEventListener('resize', update, { passive: true });

  var mix = function (list) {   // Fisher-Yates
    for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = list[i]; list[i] = list[j]; list[j] = t; }
    return list;
  };
  var order = function () {
    var now = [].slice.call(track.children), out = mix(now.slice());
    if (out.every(function (el, i) { return el === now[i]; })) out.push(out.shift());   // a shuffle always changes something
    return out;
  };
  // Chrome keeps a scroll-snap shelf on the card it was snapped to when the cards move; turn snapping off while reordering
  var reorder = function (hand) {
    track.style.scrollSnapType = 'none';
    track.replaceChildren.apply(track, hand);
    track.scrollLeft = 0;
    requestAnimationFrame(function () { track.scrollLeft = 0; track.style.removeProperty('scroll-snap-type'); update(); });
  };
  reorder(order());                                    // a random order on each load
  update();

  var busy = false;
  var deal = function () {
    var hand = order();
    hand.forEach(function (el, i) { reset(el); el.classList.remove('is-dealt'); el.style.setProperty('--deal', (i * 80) + 'ms'); });
    track.classList.remove('is-out');
    reorder(hand);
    if (moving) hand.forEach(function (el) { void el.offsetWidth; el.classList.add('is-dealt'); });
    update();
    busy = false;
  };
  if (shuffleBtn) shuffleBtn.addEventListener('click', function () {
    if (busy) return;
    busy = true;
    if (!moving) { deal(); return; }
    [].forEach.call(track.children, function (el, i) { el.style.setProperty('--deal', (i * 80) + 'ms'); });
    track.classList.add('is-out');
    setTimeout(deal, 420);
  });
})();

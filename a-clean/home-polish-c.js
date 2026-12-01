// Home page polish, agent C: points 8, 9 (Shop the range pictures, Event packs peek and the verb Build). Every behaviour checks html.pl-N when it acts (round 9, 2026-12-01).
// The switch (home-polish.js) adds and removes pl-8 and pl-9 on <html> at any time, without a reload: one observer
// applies each change when its class appears and puts the original back, exactly, when it goes.
(function () {
  'use strict';
  var html = document.documentElement;

  // 8: Shop the range's Event packs tab shows the pack's own goods (the Shop menu's picture), not Drinkware's tumbler.
  // (The Hats tab's fit is CSS only: home-polish-c.css.)
  var PACK_PIC = 'img/event-pack-items.webp';
  var peek = document.querySelector('.a1-acc-panel.is-packs .a1-acc-peek img'), peekWas = peek && peek.getAttribute('src');

  // 9b: one verb for event packs, Build. The hero's second button here; the range's pack panel in home-a1.js (each
  // step redraws it) and here (the one on show when the class changes); the section's own buttons already say Build.
  var hero = document.querySelector('.r1-btn-glass[data-packs-link]'), heroWas = hero && hero.textContent;

  // 9a: where each card's goods start, in % of its set's width (a ratio, the same whether the set is scaled or not), and
  // how far its set shrinks (at most to 0.6) so all its goods fit between the name's left edge and the window's edge
  // with a margin; home-polish-c.css moves and scales a waiting card's set by them.
  var cards = [].slice.call(document.querySelectorAll('[data-r3-card]'));
  function measure(on) {
    var vw = html.clientWidth, gap = Math.min(24, Math.max(16, vw * .015));   // home-r3.css: --r3-gap
    cards.forEach(function (c) {
      if (!on) { c.style.removeProperty('--pl9-g'); c.style.removeProperty('--pl9-s'); return; }
      var set = c.querySelector('.a4-set'), r = set.getBoundingClientRect(), lo = Infinity, hi = -Infinity;
      [].forEach.call(set.querySelectorAll('.a4-floor .a4-p'), function (p) { var b = p.getBoundingClientRect(); lo = Math.min(lo, b.left); hi = Math.max(hi, b.right); });
      if (!(r.width > 0) || lo === Infinity) return;
      var deck = c.parentNode.getBoundingClientRect(), pad = parseFloat(getComputedStyle(c.querySelector('.r3-card-info')).paddingLeft) || 40;
      var strip = (vw - (deck.left + c.offsetLeft + c.offsetWidth + gap)) / .9;   // what the window shows of a waiting card, in its own px
      var goods = (hi - lo) / r.width * set.offsetWidth;                          // its goods' width at full size
      c.style.setProperty('--pl9-g', ((lo - r.left) / r.width * 100).toFixed(2));
      c.style.setProperty('--pl9-s', Math.max(.36, Math.min(.6, (strip - pad - 28) / goods)).toFixed(3));
    });
  }
  var frame = 0;
  addEventListener('resize', function () {
    if (frame || !html.classList.contains('pl-9')) return;
    frame = requestAnimationFrame(function () { frame = 0; measure(html.classList.contains('pl-9')); });
  }, { passive: true });

  var was9 = null;
  function apply() {
    var on8 = html.classList.contains('pl-8'), on9 = html.classList.contains('pl-9');
    if (peek) { var src = on8 ? PACK_PIC : peekWas; if (peek.getAttribute('src') !== src) peek.setAttribute('src', src); }
    if (on9 !== was9) { was9 = on9; measure(on9); }
    if (hero) { var t = on9 ? 'Build an event pack' : heroWas; if (hero.textContent !== t) hero.textContent = t; }
    [].forEach.call(document.querySelectorAll('[data-pk-go]'), function (a) {
      var w = a.textContent.replace(/^(Start|Build) /, on9 ? 'Build ' : 'Start ');
      if (a.textContent !== w) a.textContent = w;
    });
  }
  new MutationObserver(apply).observe(html, { attributes: true, attributeFilter: ['class'] });
  apply();
})();

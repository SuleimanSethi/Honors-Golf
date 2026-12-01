// Home page, round 4, agent 3 (task 43.1): Event packs, variation 4, "Cards from the right" (owner, 2026-12-01:
// "card number 1 and then card number 2 is on the right, and then like so on and so forth").
// A card per pack, in pack order. The pack on show fills the main place; the next waits on its right, set back
// (smaller, in lower light); moving on slides it into the main place while the one after it arrives on its right, and
// the card that was on show steps back out to the left. Moving back reverses it; after The Eagle comes The First Tee
// again, as in round 3's variations. Arrows, the arrow keys, a drag, a sideways trackpad swipe or a click on the waiting
// card move on. home-a4.js draws each card's studio set (data-a4-fixed) and runs Preview; this file runs the deck.
// The places are CSS (home-r3.css, [data-at]); with reduced motion the cards simply change.
(function () {
  'use strict';
  var v = document.querySelector('[data-r3-cards]');
  var API = window.HonorsPacks;
  if (!v || !API) return;
  var deck = v.querySelector('[data-r3-deck]');
  var cards = [].slice.call(v.querySelectorAll('[data-r3-card]'));
  var N = cards.length, at = 0;
  var BY = {}; API.packs.forEach(function (p) { BY[p.id] = p; });
  var packOf = function (i) { return BY[cards[i].getAttribute('data-r3-card')]; };
  var atOut = v.querySelector('[data-r3-at]'), live = v.querySelector('[data-r3-live]');

  // ---------- the places: on show, waiting on the right, further right, or stepped back to the left ----------
  function place(say) {
    cards.forEach(function (c, i) {
      var d = ((i - at) % N + N) % N; if (d > N / 2) d -= N;
      var where = d === 0 ? 'on' : d === 1 ? 'next' : d === 2 ? 'after' : d > 2 ? 'later' : d === -1 ? 'before' : 'gone';
      c.setAttribute('data-at', where);
      if (d === 0) c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true');
      [].forEach.call(c.querySelectorAll('a, button'), function (el) { if (d === 0) el.removeAttribute('tabindex'); else el.tabIndex = -1; });
    });
    var p = packOf(at), next = packOf((at + 1) % N), prev = packOf((at + N - 1) % N);
    atOut.textContent = at + 1;
    v.querySelector('[data-r3-step="1"]').setAttribute('aria-label', 'Next pack: ' + next.name + ', ' + API.money(next.price) + ' per player');
    v.querySelector('[data-r3-step="-1"]').setAttribute('aria-label', 'Previous pack: ' + prev.name + ', ' + API.money(prev.price) + ' per player');
    if (say) live.textContent = p.name + ', ' + API.money(p.price) + ' per player, ' + (at + 1) + ' of ' + N;
  }
  function step(k) {
    at = (at + k + N) % N;
    var had = document.activeElement, card = had && had.closest && had.closest('[data-r3-card]');
    place(true);
    if (card && card.getAttribute('data-at') !== 'on') deck.focus({ preventScroll: true });   // its buttons just left
  }

  // ---------- the field's total and Build follow the players chosen in Preview ----------
  function fields() {
    var n = API.players();
    cards.forEach(function (c, i) {
      var p = packOf(i);
      c.querySelector('[data-r3-field]').textContent = API.fieldText(p, n);
      c.querySelector('[data-r3-build]').href = API.buildHref(p, n);
    });
  }
  document.querySelector('[data-a4-packs]').addEventListener('a4:show', fields);

  // ---------- moving on: the arrows, the waiting card, the arrow keys ----------
  v.addEventListener('click', function (e) {
    var s = e.target.closest('[data-r3-step]');
    if (s) { step(Number(s.getAttribute('data-r3-step'))); return; }
    var c = e.target.closest('[data-r3-card]');
    if (c && c.getAttribute('data-at') === 'next') step(1);
  });
  v.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return;
    e.preventDefault(); step(k);
  });

  // ---------- a drag with the mouse: the cards follow it, then settle on the next or the last pack ----------
  var drag = null, dragged = false;
  deck.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || e.target.closest('a, button')) return;
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, dx: 0, on: false };
  });
  deck.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      drag.on = true; dragged = true;
      try { deck.setPointerCapture(e.pointerId); } catch (err) { /* the pointer already went */ }
      v.classList.add('is-dragging');
      getSelection().removeAllRanges();
    }
    drag.dx = dx;
    deck.style.setProperty('--r3-drag', (dx * 0.86).toFixed(1) + 'px');
  });
  function endDrag() {
    if (!drag) return;
    var d = drag; drag = null;
    if (!d.on) return;
    v.classList.remove('is-dragging');
    deck.style.setProperty('--r3-drag', '0px');
    if (d.dx < -56) step(1); else if (d.dx > 56) step(-1);
  }
  deck.addEventListener('pointerup', endDrag);
  deck.addEventListener('pointercancel', endDrag);
  deck.addEventListener('click', function (e) {   // the click that ends a drag isn't a click on a card
    if (!dragged) return;
    dragged = false; e.preventDefault(); e.stopPropagation();
  }, true);
  deck.addEventListener('pointerdown', function () { dragged = false; }, true);

  // ---------- a sideways swipe on a trackpad: one card per swipe ----------
  var sum = 0, held = false, quiet = 0;
  deck.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    clearTimeout(quiet); quiet = setTimeout(function () { sum = 0; held = false; }, 240);
    if (held) return;
    sum += e.deltaX;
    if (Math.abs(sum) > 42) { step(sum > 0 ? 1 : -1); held = true; sum = 0; }
  }, { passive: false });

  // ---------- the deck runs to the window's edges; it needs the window's width without a scrollbar ----------
  function width() { v.style.setProperty('--r3-vw', document.documentElement.clientWidth + 'px'); }
  addEventListener('resize', width, { passive: true });
  width();
  place(false);
  fields();
})();

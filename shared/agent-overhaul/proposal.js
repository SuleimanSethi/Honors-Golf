// The proposal page (a-clean/proposal.html; the Honors agent's scene 11, step 1 of the overhaul). It draws the
// proposal from what the buyer and Honors made in this visit (sessionStorage 'honors-overhaul'): the event, each
// design with the picture its page saved (localStorage 'honors-recent-designs'), quantities, the store's prices
// (cart.js), the order discount, the total and the need-by date. "Copy link" gives an address that carries the
// proposal itself (#p=...), so it opens the same anywhere; "Save as PDF" prints the sheet (the browser's Save as PDF).
// A link's data is never trusted: every value is checked against the store's own lists (colourways, patch and towel
// colours) or forced to a whole number or a date, anything else falls back to the story's own, and every value
// written into the page is escaped. Built for this try-out only. Nothing is sent.
(function () {
  'use strict';
  var C = window.HonorsCart, H = (window.HonorsHatStyles || {})['the-origin'];
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]; }); }
  function money(n) { return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function dateOf(iso) { var p = iso.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function words(d) { return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); }
  var LOGO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-70 -70 140 140"><circle r="64" fill="none" stroke="#1F2E55" stroke-width="6"/><polygon points="0,-50 20,-18 11,-18 27,6 -27,6 -11,-18 -20,-18" fill="#1F2E55"/><rect x="-5" y="6" width="10" height="11" fill="#1F2E55"/></svg>');
  // The store's own lists (hat.html's patch and edge swatches, towel.js's colours): only these keys are drawn.
  var PATCH = { offwhite: 'Off-white', forest: 'Forest', navy: 'Navy', black: 'Black', khaki: 'Khaki', grey: 'Grey' };
  var TOWEL = { white: 'White', black: 'Black', 'blue-camo': 'Blue Camo', 'green-camo': 'Green Camo' };
  var TOWEL_PIC = { white: 'img/towel-bf-white-stage.webp', black: 'img/towel-bf-black-stage.webp', 'blue-camo': 'img/towel-bf-blue-camo-stage.webp', 'green-camo': 'img/towel-bf-green-camo-stage.webp' };
  var STORY = { event: 'Charity scramble', place: 'Pebble Beach', players: 120, colours: 'Ocean colours', colorway: '008', patch: 'khaki', edge: 'navy', towel: 'blue-camo', date: '2027-05-15' };

  // ---- Checking what a link (or this visit) carries ----
  function whole(x, fallback) { var n = parseInt(x, 10); return Math.min(9999, Math.max(1, isFinite(n) ? n : fallback)); }
  function day(x, fallback) {
    var m = typeof x === 'string' && /^(\d{4})-(\d{2})-(\d{2})$/.exec(x), d = m && dateOf(x);
    return m && d.getFullYear() === +m[1] && d.getMonth() + 1 === +m[2] && d.getDate() === +m[3] ? x : fallback;   // a real day only
  }
  function words80(x, fallback) { return typeof x === 'string' && x.trim() ? x.trim().slice(0, 80) : fallback; }
  function own(obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); }
  function colorway(num) { return H && typeof num === 'string' && H.colorways.some(function (c) { return c.num === num; }) ? num : STORY.colorway; }
  function check(o) {
    if (!o || typeof o !== 'object') return null;
    var b = o.brief && typeof o.brief === 'object' ? o.brief : {}, h = o.hat && typeof o.hat === 'object' ? o.hat : {}, t = o.towel && typeof o.towel === 'object' ? o.towel : null;
    var codes = {};
    ['hat', 'towel'].forEach(function (k) { var c = o.codes && o.codes[k]; if (typeof c === 'string' && /^HGS-\d{1,8}$/.test(c)) codes[k] = c; });
    return {
      brief: { event: words80(b.event, STORY.event), place: words80(b.place, ''), players: whole(b.players, STORY.players), colours: words80(b.colours, '') },
      hat: { colorway: colorway(h.colorway), patch: own(PATCH, h.patch) ? h.patch : STORY.patch, edge: own(PATCH, h.edge) ? h.edge : STORY.edge, qty: whole(h.qty, 120) },
      towel: t ? { color: own(TOWEL, t.color) ? t.color : STORY.towel, qty: whole(t.qty, 120) } : null,
      codes: codes, date: day(o.date, STORY.date), made: day(o.made, new Date().toISOString().slice(0, 10))
    };
  }
  // UTF-8 base64 (TextEncoder / TextDecoder), for the link's #p=.
  function toB64(str) { var bytes = new TextEncoder().encode(str), bin = ''; for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]); return btoa(bin); }
  function fromB64(b64) { var bin = atob(b64), bytes = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); return new TextDecoder().decode(bytes); }

  // The proposal: from a forwarded link's #p=, else from this visit.
  function fromLink() {
    var m = /[#&]p=([^&]+)/.exec(location.hash);
    if (!m) return null;
    try { return check(JSON.parse(fromB64(decodeURIComponent(m[1])))); } catch (e) { return null; }
  }
  function fromVisit() {
    var s; try { s = JSON.parse(sessionStorage.getItem('honors-overhaul')); } catch (e) { s = null; }
    if (!s || !s.brief || !s.brief.event || !s.hat || !s.hat.colorway) return null;
    return check({ brief: s.brief, hat: s.hat, towel: s.towel && s.towel.color ? s.towel : null, codes: s.codes || {}, date: STORY.date, made: new Date().toISOString().slice(0, 10) });
  }
  // A design's saved picture: only a data: image the designer page saved here.
  function picture(code) {
    if (!code) return null;
    try {
      var r = (JSON.parse(localStorage.getItem('honors-recent-designs')) || []).filter(function (d) { return d && d.code === code; })[0];
      return r && typeof r.preview === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(r.preview) ? r.preview : null;
    } catch (e) { return null; }
  }
  var P = fromLink() || fromVisit();
  var sheet = $('[data-prop-sheet]');
  if (!P) { $('[data-prop-actions]').hidden = true; return; }

  // The lines, priced by cart.js (Chuck's prices), the order discount on the whole order, and the lead time.
  var items = [];
  var cw = H && H.colorways.filter(function (x) { return x.num === P.hat.colorway; })[0];
  var hatEach = C ? C.unitPrice({ product: 'hat', style: 'the-origin' }) : 22;
  items.push({ name: 'The Origin hat', kind: 'Structured 5-panel rope hat', qty: P.hat.qty, unit: 'hats', each: hatEach,
    pic: picture(P.codes.hat) || (cw && cw.still) || 'img/hat-3d-still-008.webp',
    rows: [['Colorway', cw ? cw.num + ' ' + cw.name : P.hat.colorway], ['Front', 'Fabric patch, ' + PATCH[P.hat.patch].toLowerCase() + ', with a ' + PATCH[P.hat.edge].toLowerCase() + ' edge'], ['Logo', 'Your logo on the patch']],
    code: P.codes.hat });
  if (P.towel) {
    var towelEach = C ? C.unitPrice({ product: 'towel' }) : 20;
    items.push({ name: 'Brawn & Fox MagnaTowel', kind: 'Golf towel, embroidered', qty: P.towel.qty, unit: 'towels', each: towelEach,
      pic: picture(P.codes.towel) || TOWEL_PIC[P.towel.color], rows: [['Colour', TOWEL[P.towel.color]], ['Logo', 'The same logo, embroidered']], code: P.codes.towel });
  }
  var sub = items.reduce(function (s, i) { return s + i.each * i.qty; }, 0), d = C && C.discountFor ? C.discountFor(sub) : null;
  var off = d ? Math.round(sub * d.pct) / 100 : 0, total = sub - off;
  var leadDays = C ? C.leadDays([]) : 35, leadText = C ? C.leadText(leadDays) : '5 weeks';
  var need = dateOf(P.date), orderBy = new Date(need.getTime() - leadDays * 864e5), made = dateOf(P.made);
  var b = P.brief;

  sheet.innerHTML =
    '<header class="prop-head">' +
      '<img class="prop-logo" src="' + esc(LOGO) + '" alt="Your logo">' +
      '<div class="prop-title"><h1 id="prop-title">' + esc(b.event) + (b.place ? ' at ' + esc(b.place) : '') + '</h1>' +
      '<p>' + esc(words(need)) + ', for ' + esc(b.players) + ' players' + (b.colours ? ', in ' + esc(b.colours.toLowerCase()) : '') + '.</p></div>' +
    '</header>' +
    '<ol class="prop-items">' + items.map(function (i) {
      return '<li class="prop-item"><figure class="prop-pic"><img src="' + esc(i.pic) + '" alt="' + esc(i.name) + ', as designed"></figure>' +
        '<div class="prop-what"><h2>' + esc(i.name) + '</h2><p class="prop-kind">' + esc(i.kind) + '</p><dl>' +
        i.rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') +
        (i.code ? '<div><dt>Design</dt><dd>' + esc(i.code) + '</dd></div>' : '') + '</dl></div>' +
        '<div class="prop-num"><span class="prop-qty">' + esc(i.qty) + ' ' + esc(i.unit) + '</span><span class="prop-each">' + esc(money(i.each).replace('.00', '')) + ' each</span><strong>' + esc(money(i.each * i.qty)) + '</strong></div></li>';
    }).join('') + '</ol>' +
    '<dl class="prop-sum">' +
      '<div><dt>Subtotal</dt><dd>' + esc(money(sub)) + '</dd></div>' +
      (d ? '<div><dt>Order discount (' + esc(d.pct) + '%)</dt><dd>&minus;' + esc(money(off)) + '</dd></div>' : '') +
      '<div class="prop-total"><dt>Total</dt><dd>' + esc(money(total)) + '</dd></div>' +
    '</dl>' +
    '<section class="prop-when"><h2>When</h2><p>Needed by ' + esc(words(need)) + '. Every product takes ' + esc(leadText) + ' from payment to delivery, shipping included, so paying by ' + esc(words(orderBy)) + ' keeps it on time.</p></section>' +
    '<p class="prop-note">Prices are Honors Golf Supply’s prices on ' + esc(made.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })) + '. Shipping and tax are added at checkout. Prepared with Honors, the store’s assistant.</p>';

  // A link that carries the proposal (checked values only, no pictures: a forwarded copy shows each colour's photo).
  function link() {
    var data = { brief: b, hat: P.hat, towel: P.towel, codes: P.codes, date: P.date, made: P.made };
    return location.origin + location.pathname + '#p=' + encodeURIComponent(toB64(JSON.stringify(data)));
  }
  var note = $('[data-prop-copied]');
  $('[data-prop-link]').addEventListener('click', function () {
    var u = link();
    function done() { note.hidden = false; note.textContent = 'Link copied. Anyone you send it to sees this proposal.'; setTimeout(function () { note.hidden = true; }, 3200); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done, function () { prompt('Copy this link', u); });
    else prompt('Copy this link', u);
  });
  $('[data-prop-pdf]').addEventListener('click', function () { window.print(); });
})();

// The agent's facts layer (UI-17 core). Nothing is typed in by hand: prices, minimums, order discounts and the lead
// time come from shared/cart.js (window.HonorsCart, and its export mode for the minimums), the packs and what is in
// them from shared/pack-flow.js (window.HonorsPack), the hats from shared/hat-colorways.js (window.HonorsHatStyles).
// A page that doesn't load pack-flow.js or hat-colorways.js gets them here, read only (pack-flow.js changes nothing
// on a page without ?pack=). The one exception is PRINTED, the tumbler wording the owner approved (D-234).
(function () {
  'use strict';
  var I = window.__HonorsAgentCore; if (!I) return;

  // D-234 (2026-11-24): the 20 oz tumbler and the water bottle are printed in full color, not engraved (the pages say
  // so too since the combined main). Towels are embroidered (D-221), as the towel page says.
  var PRINTED = 'printed in full color';

  function C() { return window.HonorsCart; }
  function K() { return window.HonorsPack; }
  function H() { return window.HonorsHatStyles || {}; }
  var rules = window.HonorsCartRules || null;

  function script(name, test) {
    if (test()) return Promise.resolve();
    return new Promise(function (res) {
      var s = document.createElement('script');
      s.src = I.shared + name; s.async = false;
      s.onload = s.onerror = function () { res(); };
      document.body.appendChild(s);
    });
  }
  // cart.js in its export mode (as account-designs.html reads it): its PRODUCTS (minimums) without touching the page.
  function loadRules() {
    if (rules) return Promise.resolve();
    return fetch(I.shared + 'cart.js').then(function (r) { if (!r.ok) throw new Error('cart.js ' + r.status); return r.text(); }).then(function (src) {
      var mod = { exports: {} };
      new Function('module', src)(mod);
      rules = mod.exports && mod.exports.PRODUCTS ? mod.exports : null;
    }).catch(function () { rules = null; });
  }
  function ready() {
    return Promise.all([
      script('pack-flow.js', function () { return !!window.HonorsPack; }),
      script('hat-colorways.js', function () { return !!window.HonorsHatStyles; }),
      loadRules()
    ]);
  }

  // ---- Words for numbers and dates ----
  function money(n) { return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function cents(n) { return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function dateOf(iso) { var p = iso.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function isoOf(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dateWords(iso, withYear) {
    var o = { weekday: 'long', month: 'long', day: 'numeric' };
    if (withYear !== false) o.year = 'numeric';
    return dateOf(iso).toLocaleDateString('en-US', o);
  }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }

  // ---- Prices (cart.js) ----
  function price(line) { return C() ? C().unitPrice(line) : 0; }
  function isBall(line) { return !line.product || line.product === 'ball'; }
  function priceText(line) { return money(price(line)) + (isBall(line) ? ' a dozen' : ''); }
  function optPrice(id) { return price(K().OPTIONS[id].line); }
  function discount(amount) {
    var d = C() && C().discountFor(amount);
    if (!d) return null;
    var off = Math.round(amount * d.pct) / 100;
    return { pct: d.pct, from: d.from, off: off, final: amount - off };
  }
  function lead() {
    var c = C(), days = c ? c.leadDays([]) : (rules ? rules.LEAD_DAYS : 35);
    var earliest = c ? c.earliest([]) : isoOf(new Date(today().getTime() + days * 864e5));
    return { days: days, text: c ? c.leadText(days) : (rules ? rules.leadText(days) : days + ' days'), earliest: earliest,
      ok: function (iso) { return c ? c.needByOk(iso, []) : iso >= earliest; } };
  }

  // ---- The packs (pack-flow.js), fitted to a budget per player ----
  // Each pack's products are chosen to fit: the lowest-priced choice in each of its steps (a tie keeps the pack's own
  // first choice). A pack fits when its price per player is no more than about the budget (up to 5% over). The next one
  // up is the lowest-priced pack over that; it adds what it has beyond the pack before it in Chuck's order.
  function packFit(players, budget) {
    var k = K(), ids = Object.keys(k.PACKS).filter(function (id) { return !k.PACKS[id].own; });
    var limit = budget ? budget * 1.05 : Infinity;
    var list = ids.map(function (id, order) {
      var groups = k.PACKS[id].groups;
      var products = groups.map(function (g) {
        var opts = k.GROUPS[g].options, best = opts[0];
        opts.forEach(function (o) { if (optPrice(o) < optPrice(best)) best = o; });
        var line = k.OPTIONS[best].line;
        return { group: g, groupName: k.GROUPS[g].name, noun: k.GROUPS[g].noun, id: best, name: k.OPTIONS[best].name, price: optPrice(best), priceText: priceText(line),
          changed: best !== opts[0], first: opts[0], firstName: k.OPTIONS[opts[0]].name, firstPrice: optPrice(opts[0]), firstPriceText: priceText(k.OPTIONS[opts[0]].line) };
      });
      var each = products.reduce(function (s, p) { return s + p.price; }, 0), total = each * players, d = discount(total);
      return { id: id, name: k.PACKS[id].name, order: order, groups: groups.slice(), products: products, each: each, defaultEach: k.defaultEach(id),
        total: total, discount: d ? { pct: d.pct, off: d.off } : null, final: d ? d.final : total, fits: each <= limit, nextUp: false, adds: [], addsTo: null };
    });
    var fits = list.filter(function (p) { return p.fits; }).sort(function (a, b) { return a.each - b.each || a.order - b.order; });
    var over = list.filter(function (p) { return !p.fits; }).sort(function (a, b) { return a.each - b.each || a.order - b.order; });
    var next = over[0] || null;
    if (next) {
      next.nextUp = true;
      var before = list[next.order - 1];
      if (before) { next.addsTo = before.name; next.adds = next.groups.filter(function (g) { return before.groups.indexOf(g) < 0; }).map(function (g) { return k.GROUPS[g].noun; }); }
    }
    return { players: players, budget: budget || null, limit: limit, packs: list, fits: fits.map(function (p) { return p.id; }), nextUp: next ? next.id : null,
      source: { label: 'the Event packs page', href: 'packs.html' } };
  }

  // ---- The hats (hat-colorways.js) ----
  // A color asked for is the hat's own (crown) color: the first word of the colorway's name ("Navy / White Rope").
  function hats(color) {
    var S = H(), want = String(color || '').toLowerCase();
    return Object.keys(S).map(function (id) {
      var s = S[id], cw = s.colorways.filter(function (c) { return !want || c.name.split('/')[0].trim().toLowerCase() === want; })[0];
      if (!cw) return null;
      var line = { product: 'hat', style: id };
      return { style: id, name: s.name, kind: s.kind, colorway: { num: cw.num, name: cw.name, swatch: cw.swatch }, img: cw.still || cw.photo || '',
        price: price(line), priceText: money(price(line)) + ' a hat', page: 'hat.html?style=' + id + '&colorway=' + cw.num };
    }).filter(Boolean);
  }
  function hatColors() {
    var S = H(), out = {};
    Object.keys(S).forEach(function (id) { S[id].colorways.forEach(function (c) { out[c.name.split('/')[0].trim().toLowerCase()] = 1; }); });
    return Object.keys(out);
  }

  // ---- The products the agent can open (pack-flow.js's list: name, page, picture, cart line) ----
  var PRODUCT_IDS = { ball: 'pro-v1', tumbler: 'tumbler', bottle: 'bottle', towel: 'magna', 'caddy-towel': 'caddy-towel', 'caddy-kit': 'caddy-kit' };
  function product(id) {
    var k = K(), o = k && k.OPTIONS[PRODUCT_IDS[id] || id];
    if (!o) return null;
    var kind = (id === 'tumbler' || id === 'bottle') ? 'Brawn & Fox, ' + PRINTED : o.kind;
    if (o.name.indexOf(kind) === 0) kind = '';   // a ball's kind is its brand, already in its name
    return { id: id, name: o.name, kind: kind, page: o.page, img: o.img, line: o.line, price: price(o.line), priceText: priceText(o.line) };
  }

  // ---- Fact answers, each with the page it comes from ----
  var FAQ = { label: 'the common questions on the home page', href: 'home.html#faq-title' };
  var DECO = {
    hat: function () { return 'Hats are decorated on the front with a fabric patch (soft and flat, sewn on), a rubber (PVC) patch (molded, raised and glossy), or embroidery stitched straight onto the hat.'; },
    ball: function () { return 'Golf balls are printed with your logo, text or monogram.'; },
    tumbler: function () { return 'The tumbler and the water bottle are ' + PRINTED + ' with your logo, text or monogram.'; },
    towel: function () { return 'Towels are embroidered with your logo, text or monogram.'; },
    'caddy-kit': function () { return 'The caddy kit is printed with your logo, text or monogram.'; },
    polo: function () { return 'Polos are embroidered with your logo, text or monogram, on the left chest or the left sleeve, and priced by quote.'; }
  };
  var DECO_SRC = { hat: ['the hat page', 'hat.html'], ball: ['the golf ball page', 'index.html'], tumbler: ['the tumbler page', 'accessory.html?brand=brawn-and-fox'],
    towel: ['the towel page', 'towel.html'], 'caddy-kit': ['the caddy kit page', 'caddy.html'], polo: ['the polo page', 'apparel.html'] };
  function answer(topic, prod) {
    if (topic === 'minimums') {
      var P = rules && rules.PRODUCTS;
      if (!P) return null;
      var rest = Object.keys(P).filter(function (k) { return k !== 'ball'; }), same = rest.every(function (k) { return P[k].min === P[rest[0]].min; });
      return { lines: ['Minimums are per design: ' + P.ball.min + ' dozen for golf balls and ' + (same ? P[rest[0]].min + ' for everything else.' : 'for the rest as each product page says.'),
        'An event pack starts at ' + K().MIN + ' players.'], source: FAQ };
    }
    if (topic === 'discounts') return { lines: [C().discountNote(), 'Each product has one price per piece, and your cart takes the discount off the whole order. Packs get no discount of their own.'], source: FAQ };
    if (topic === 'lead') {
      var L = lead();
      return { lines: ['Every product takes ' + L.text + ' from payment to delivery, shipping included. Today the earliest need-by date you can pick in your cart is ' + dateWords(L.earliest) + '.'],
        source: { label: 'your cart', href: 'cart.html' } };
    }
    if (topic === 'decoration') {
      if (prod && DECO[prod]) return { lines: [DECO[prod]()], source: { label: DECO_SRC[prod][0], href: DECO_SRC[prod][1] } };
      return { lines: Object.keys(DECO).map(function (k) { return DECO[k](); }), source: { label: 'the product pages', href: 'shop.html' } };
    }
    return null;
  }

  I.facts = {
    ready: ready, PRINTED: PRINTED, money: money, cents: cents, dateWords: dateWords, isoOf: isoOf, today: today,
    price: price, priceText: priceText, discount: discount, lead: lead, packFit: packFit, hats: hats, hatColors: hatColors, product: product,
    answer: answer, rules: function () { return rules; },
    api: Object.freeze({
      PRINTED: PRINTED, money: money, dateWords: dateWords, price: price, priceText: priceText, discount: discount, lead: lead,
      packFit: packFit, hats: hats, navyHats: function () { return hats('navy'); }, hatColors: hatColors, product: product, answer: answer
    })
  };
})();

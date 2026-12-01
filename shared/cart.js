// Cart behavior for look A: the cart page (UI-31) and the slide-in cart drawer (UI-30), spec C-3 and C-4.
// Sample data at Chuck's prices (D-181). The cart page and the drawer share one sample cart through sessionStorage.
// Cart page review links: ?state=discount, ?state=below-min, ?state=no-preview, ?state=reprice-failed, ?state=empty, ?state=reset.
// A page gets the drawer with <body data-cart-drawer>; a designer (golf ball or hat) then sends 'honors:add-to-cart'.
(function () {
  'use strict';

  // Chuck's prices per unit (his sheet, 12 Nov; D-181), one price per product, no quantity breaks (D-179). A product sold
  // in several brands or styles is priced by the line's `brand` or `style` (`by`); the first entry is the default, for
  // lines saved before brands or styles existed. A line without a product is a golf ball, counted in dozens; the rest are
  // counted one by one. In the real store Chuck sets these in his price editor (C-16). Minimums are Chuck's: 24 for every
  // product, golf balls 2 dozen (D-201: Chuck, 19 Nov, "lets keep MOQ at 24 units for all for now"; the owner, "golf boll is 2 dozen").
  var PRODUCTS = {
    // Two white balls per brand (D-174), each its own tile and page (D-190), priced per dozen. A line saved before balls
    // existed is its brand's first ball.
    ball: { min: 2, by: 'ball', prices: { 'pro-v1': 65, trufeel: 35, 'chrome-soft': 65, supersoft: 31 } },
    hat: { min: 24, by: 'style', prices: { 'the-origin': 22, 'the-local': 20, 'the-axis': 20, 'the-performance-dad': 16 },
      // Each extra embroidered spot (the side, over the back) with artwork: +$3 a hat (Chuck's sheet: "$3 for second logo
      // placement- Embroidery Only"; a third spot at +$3 too is the reading approved with the design, D-168).
      extraSpot: 3 },
    // Accessories (UI-12) are counted one by one like hats and bring their own picture and description; `own` holds their
    // words and page. Stanley and Corkcicle aren't on Chuck's sheet (on hold, D-194): $19, and +$3 for both sides, are
    // examples.
    tumbler: { min: 24, own: { name: 'Custom tumblers', one: 'tumbler', many: 'tumblers', page: 'accessory.html' }, by: 'brand',
      prices: { 'brawn-and-fox': 15, 'brawn-and-fox-bottle': 22, stanley: 19, corkcicle: 19 }, examples: ['stanley', 'corkcicle'],
      bothSides: 3,
      // Chuck's prices by size, [one side, both sides] (D-243: his form, 24 Nov, "20oz tumbler- single sided is $15, double
      // sided is $18 … 30oz tumbler- single sided is $20, double sided is $24 … 20oz Water Bottle- single sided is $22, double
      // sided is $26"): the water bottle is its own product (D-193). A tumbler line without a size is the 20 oz. No full
      // wrap (D-242).
      sides: { 'brawn-and-fox': { '20oz': [15, 18], '30oz': [20, 24] }, 'brawn-and-fox-bottle': [22, 26] } },
    // Apparel (UI-13) is priced by quote (D-119, D-154) and never reaches the cart; a polo line carries its sizes (A-2).
    polo: { min: 24, own: { name: 'Custom polos', one: 'polo', many: 'polos', page: 'apparel.html' }, price: 0, quoted: true },
    // Towels (UI-14) and caddy kits (UI-15) are Brawn & Fox's, counted one by one (D-118).
    towel: { min: 24, own: { name: 'Brawn & Fox MagnaTowel', one: 'towel', many: 'towels', page: 'towel.html' }, price: 20 },
    // The caddy towel (D-196): its own product on the towel page, $20 like the MagnaTowel (the owner, 19 Nov).
    'caddy-towel': { min: 24, own: { name: 'Brawn & Fox caddy towel', one: 'caddy towel', many: 'caddy towels', page: 'towel.html?towel=caddy' }, price: 20 },
    'caddy-kit': { min: 24, own: { name: 'Brawn & Fox caddy kit', one: 'caddy kit', many: 'caddy kits', page: 'caddy.html' }, price: 25 },
    // The new products from Chuck's sheet of 12 Nov (D-183), each its own page on gear.html (UI-61), printed with the
    // buyer's logo (D-224), counted one by one at Chuck's prices.
    'prism-plus': { min: 24, own: { name: 'Pinned Prism+ rangefinder', one: 'rangefinder', many: 'rangefinders', page: 'gear.html?item=prism-plus' }, price: 240 },
    'sound-stick-pro': { min: 24, own: { name: 'Pinned Sound Stick Pro speaker', one: 'speaker', many: 'speakers', page: 'gear.html?item=sound-stick-pro' }, price: 200 },
    'sound-stick': { min: 24, own: { name: 'Pinned Sound Stick speaker', one: 'speaker', many: 'speakers', page: 'gear.html?item=sound-stick' }, price: 120 },
    'dart-2': { min: 24, own: { name: 'Pinned Dart 2.0 speaker', one: 'speaker', many: 'speakers', page: 'gear.html?item=dart-2' }, price: 65 },
    'grooveit-brush': { min: 24, own: { name: 'Grooveit Brush', one: 'brush', many: 'brushes', page: 'gear.html?item=grooveit-brush' }, price: 31 },
    'minig-plastic': { min: 24, own: { name: 'Grooveit miniG club brush, plastic', one: 'brush', many: 'brushes', page: 'gear.html?item=minig-plastic' }, price: 25 },
    'minig-aluminum': { min: 24, own: { name: 'Grooveit miniG club brush, aluminum', one: 'brush', many: 'brushes', page: 'gear.html?item=minig-aluminum' }, price: 27 },
    'stanley-madeleine': { min: 24, own: { name: 'Stanley Madeleine backpack cooler', one: 'cooler', many: 'coolers', page: 'gear.html?item=stanley-madeleine' }, price: 125 },
    'rtic-backpack': { min: 24, own: { name: 'RTIC backpack cooler', one: 'cooler', many: 'coolers', page: 'gear.html?item=rtic-backpack' }, price: 55 },
    // Brawn & Fox caddy straps (D-183), a pack of 3, no logo (D-224), on their own page (straps.html, UI-62); counted by the
    // pack, 24 packs at least (D-201's "24 for every product", read as 24 packs). `plain`: a product with no design, so its
    // line has no design number, no Edit design link and no design picture (isPlain below); `note` names what's sold.
    'caddy-straps': { min: 24, plain: true, own: { name: 'Brawn & Fox caddy straps', note: 'A pack of 3', one: 'pack', many: 'packs', page: 'straps.html' }, price: 20 }
  };
  // Lead times in days (C-17, D-180): Chuck sets and changes each product's in his admin, never in code; this is the
  // prototype's stand-in for that setting. Every product 5 weeks, payment to delivery, shipping included (D-199: Chuck,
  // 19 Nov, "I would do 5 weeks from payment to delivery"; his sheet of 12 Nov said 4).
  Object.keys(PRODUCTS).forEach(function (k) { PRODUCTS[k].lead = 35; });
  var MIN_DOZEN = PRODUCTS.ball.min;
  function product(name) { return PRODUCTS[name] || PRODUCTS.ball; }
  // The golf balls (D-174, D-190): each ball's brand and name. The first ball of each brand is that brand's default.
  var BALLS = { 'pro-v1': { brand: 'titleist', name: 'Pro V1' }, trufeel: { brand: 'titleist', name: 'TruFeel' },
    'chrome-soft': { brand: 'callaway', name: 'Chrome Soft' }, supersoft: { brand: 'callaway', name: 'Supersoft' } };
  function ballOf(line) {
    if (line && BALLS[line.ball]) return line.ball;
    var brand = line && line.brand === 'callaway' ? 'callaway' : 'titleist';
    return Object.keys(BALLS).filter(function (k) { return BALLS[k].brand === brand; })[0];
  }

  // One price per unit for the line's product, brand or style (D-181).
  function unitPrice(line) {
    var p = product(line && line.product), both = !!(line && Array.isArray(line.areas) && line.areas.length > 1);
    // Brawn & Fox's drinkware: a price for each size, one side or both (D-243); a line saved while the bottle was a
    // tumbler size (D-192) is the bottle.
    var own = p.sides && line && p.sides[line.size === 'bottle' ? 'brawn-and-fox-bottle' : line[p.by]];
    if (own) { if (!Array.isArray(own)) own = own[line.size] || own[Object.keys(own)[0]]; return own[both ? 1 : 0]; }
    var extra = p.bothSides && both ? p.bothSides : 0;   // add-ons raise the unit price (C-3)
    // The hat's extra spots: the line counts them (hat.js, the spots switched on with artwork), a whole number, 0 to 2.
    if (p.extraSpot && line && typeof line.spots === 'number' && isFinite(line.spots)) extra += p.extraSpot * Math.max(0, Math.min(2, Math.floor(line.spots)));
    if (!p.prices) return p.price + extra;
    var key = p === PRODUCTS.ball ? ballOf(line) : line && line[p.by];
    return (p.prices[key] !== undefined ? p.prices[key] : p.prices[Object.keys(p.prices)[0]]) + extra;
  }
  // Event packs (UI-16, D-262, task 27.2): a line from one of the eight packs carries `pack` ({ key, id, name, price }).
  // The pack's products stay their own lines and together charge the pack's price per player, whatever they add up to,
  // plus the extras the buyer added on a product's page (a hat's extra spots, a tumbler's second side or wrap) at their
  // own price. Every line of one pack has the same quantity: its players. Build-your-own lines aren't marked: each is
  // priced as its product. Lines without `pack` are priced exactly as before.
  function packOf(line) { return line && line.pack && line.pack.key && typeof line.pack.price === 'number' ? line.pack : null; }
  // A line's extras: its unit price less the same product's with none (so the pack's price never depends on the products').
  function extraOf(line) { var base = Object.assign({}, line); delete base.spots; delete base.areas; return unitPrice(line) - unitPrice(base); }
  function lineTotal(line) { return line.qty * (packOf(line) ? extraOf(line) : unitPrice(line)); }
  // The packs in a list of lines, each once, in the order its first line comes: its lines and its players.
  function packsIn(lines) {
    var seen = {}, out = [];
    lines.forEach(function (l) {
      var p = packOf(l); if (!p || seen[p.key]) return;
      seen[p.key] = true;
      out.push({ pack: p, qty: l.qty, lines: lines.filter(function (x) { var q = packOf(x); return q && q.key === p.key; }) });
    });
    return out;
  }
  function packTotal(g) { return g.pack.price * g.qty; }
  function subtotal(lines) {
    return lines.reduce(function (sum, l) { return sum + lineTotal(l); }, 0) + packsIn(lines).reduce(function (sum, g) { return sum + packTotal(g); }, 0);
  }
  // Whole-order discounts (C-3, D-179): the order's subtotal sets the discount; Chuck's levels, which he can change (C-16).
  var DISCOUNTS = [{ from: 2500, pct: 2.5 }, { from: 5000, pct: 5 }, { from: 10000, pct: 7.5 }];
  function discountFor(amount) { var d = null; DISCOUNTS.forEach(function (x) { if (amount >= x.from) d = x; }); return d; }
  function orderDiscount(lines) { var sub = subtotal(lines), d = discountFor(sub); return d ? Math.round(sub * d.pct) / 100 : 0; }
  function orderTotal(lines) { return subtotal(lines) - orderDiscount(lines); }
  function discountNote() {
    var part = function (x) { return 'from $' + x.from.toLocaleString('en-US') + ' ' + x.pct + '% off'; };
    var rest = DISCOUNTS.slice(1).map(part), first = 'Orders from $' + DISCOUNTS[0].from.toLocaleString('en-US') + ' get ' + DISCOUNTS[0].pct + '% off';
    return first + (rest.length ? ', ' + rest.slice(0, -1).concat('').join(', ').replace(/, $/, '') + (rest.length > 1 ? ' and ' : '') + rest[rest.length - 1] : '') + '.';
  }

  // Going down stops at the minimum; a design already below it can only go up (C-4).
  function stepQty(qty, delta, name) { var next = qty + delta; return delta < 0 && next < product(name).min ? qty : next; }
  function canCheckout(lines, repriceFailed) {
    return lines.length > 0 && !repriceFailed && lines.every(function (l) { return l.qty >= product(l.product).min; });
  }
  // Adding a design that's already in the cart adds to its one line (C-4) and takes the design's latest
  // version (D-29). Either way the design moves to the top, where the drawer shows it.
  function addLine(lines, design, qty) {
    var found = lines.filter(function (l) { return l.code === design.code; })[0];
    // A pack's design added again from its page (the cart's Edit design) takes its latest version and keeps the pack's count.
    var line = Object.assign({}, found || {}, design, { qty: found && packOf(found) ? found.qty : (found ? found.qty : 0) + qty });
    // A design with sizes adds size by size, so its sizes still sum to its quantity.
    if (found && found.sizes && design.sizes) {
      line.sizes = {};
      Object.keys(found.sizes).concat(Object.keys(design.sizes)).forEach(function (k) { line.sizes[k] = (found.sizes[k] || 0) + (design.sizes[k] || 0); });
    }
    return { lines: [line].concat(lines.filter(function (l) { return l !== found; })), merged: !!found };
  }
  function money(n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  // The need-by date (C-17, D-123, D-180): one per order, and checkout waits for it. The earliest is today plus the longest
  // lead time of the products in the cart (an empty cart: the longest of any product). Dates are the date field's own
  // YYYY-MM-DD, so they compare as text. Kept apart from canCheckout, which stays the minimums rule.
  var LEAD_DAYS = Math.max.apply(null, Object.keys(PRODUCTS).map(function (k) { return PRODUCTS[k].lead; }));
  function leadDays(lines) {
    return lines && lines.length ? Math.max.apply(null, lines.map(function (l) { return product(l.product).lead; })) : LEAD_DAYS;
  }
  function leadText(days) { return days % 7 ? days + (days === 1 ? ' day' : ' days') : (days / 7) + (days === 7 ? ' week' : ' weeks'); }
  function isoDay(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function earliestNeedBy(today, lines) { return isoDay(new Date(today.getFullYear(), today.getMonth(), today.getDate() + leadDays(lines))); }
  function needByOk(value, today, lines) { return /^\d{4}-\d{2}-\d{2}$/.test(value || '') && value >= earliestNeedBy(today, lines); }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PRODUCTS: PRODUCTS, BALLS: BALLS, ballOf: ballOf, MIN_DOZEN: MIN_DOZEN, unitPrice: unitPrice, lineTotal: lineTotal, subtotal: subtotal, extraOf: extraOf, packsIn: packsIn, DISCOUNTS: DISCOUNTS, discountFor: discountFor,
      orderDiscount: orderDiscount, orderTotal: orderTotal, discountNote: discountNote, stepQty: stepQty, canCheckout: canCheckout, addLine: addLine, money: money,
      LEAD_DAYS: LEAD_DAYS, leadDays: leadDays, leadText: leadText, earliestNeedBy: earliestNeedBy, needByOk: needByOk };
    return;
  }

  var FONTS = {
    classic: "'Marcellus', Georgia, serif", block: "'Alfa Slab One', Georgia, serif",
    script: "'Pinyon Script', cursive", clean: "'Figtree', 'Helvetica Neue', sans-serif"
  };
  var FONT_NAMES = { classic: 'Classic', block: 'Block', script: 'Script', clean: 'Clean' };
  var COLORS = {
    black: { name: 'Black', hex: '#1A1B1F' }, navy: { name: 'Navy', hex: '#1F2E55' }, oxblood: { name: 'Oxblood', hex: '#6B1E2A' },
    red: { name: 'Red', hex: '#C8262B' }, green: { name: 'Green', hex: '#1E5B3F' }, gold: { name: 'Gold', hex: '#9A7128' }
  };
  var SAMPLE = [
    { code: 'HGS-10412', kind: 'text', line1: 'Pinecrest Club', line2: 'Club Championship', font: 'classic', color: 'navy', qty: 12 },
    { code: 'HGS-10398', kind: 'logo', logo: { sample: true, name: 'pinecrest-logo.jpg' }, qty: 6 }
  ];
  var KEY = 'honors-sample-cart';

  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  function byId(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var cartPage = !!byId('cart-lines');
  var state = cartPage ? new URLSearchParams(location.search).get('state') || '' : '';
  var lines, repriceFailed = false;
  if (state === 'reset') {
    try { sessionStorage.removeItem(KEY); } catch (e) { /* storage blocked: the sample shows anyway */ }
    state = ''; history.replaceState(null, '', 'cart.html');
  }
  if (state) {
    lines = copy(SAMPLE);                                  // review states always start from the sample, unsaved
    if (state === 'discount') lines[0].qty = 40;            // 46 dozen at $65 = $2,990: the 2.5% order discount
    if (state === 'below-min') lines[1].qty = 1;            // 1 dozen, under the 2-dozen minimum (D-201)
    if (state === 'no-preview') lines[1].noPreview = true;
    if (state === 'reprice-failed') repriceFailed = true;
    if (state === 'empty') lines = [];
  } else {
    try { lines = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { lines = null; }
    if (!Array.isArray(lines)) lines = copy(SAMPLE);
  }
  function save() {
    if (state) return;
    // An uploaded logo only exists in the page that uploaded it, so other pages show the placeholder.
    // A hat's preview is a picture taken when it was added, so it survives.
    var out = lines.map(function (l) {
      if (!l.logo || !l.logo.url) return l;
      return Object.assign({}, l, { logo: Object.assign({}, l.logo, { url: null }), noPreview: ownPicture(l) ? !!l.noPreview : true });
    });
    try { sessionStorage.setItem(KEY, JSON.stringify(out)); } catch (e) { /* storage blocked: the cart lasts for this page */ }
  }

  // The need-by date (UI-32): one for the whole cart, shared by the cart page and the drawer like the lines are.
  var NEED_KEY = 'honors-need-by', TODAY = new Date(), needBy = '';
  if (!state) { try { needBy = sessionStorage.getItem(NEED_KEY) || ''; } catch (e) { /* storage blocked */ } }
  if (!needByOk(needBy, TODAY, lines)) needBy = '';   // a date saved on an earlier day, or for other products, can be too soon now
  // What the date line says: the lead time behind the earliest date, then the earliest date (D-180).
  function needByLine(list) {
    return 'Minimum lead time: ' + leadText(leadDays(list)) + '. The earliest is ' + longDay(earliestNeedBy(TODAY, list)) + '. We confirm the date with you.';
  }
  function saveNeedBy() {
    if (state) return;
    try { if (needBy) sessionStorage.setItem(NEED_KEY, needBy); else sessionStorage.removeItem(NEED_KEY); } catch (e) { /* storage blocked */ }
  }
  function longDay(iso) { var p = iso.split('-'); return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); }
  function needByHtml(id) {
    return '<div class="need-by"><label class="label" for="' + id + '">Need it by</label>' +
      '<input type="date" id="' + id + '" data-c="need-by-input" min="' + earliestNeedBy(TODAY, lines) + '" aria-describedby="' + id + '-hint">' +
      '<p class="hint need-by-hint" id="' + id + '-hint" data-c="need-by-hint" aria-live="polite"></p></div>';
  }
  var QUOTE_BTN = '<button type="button" class="btn btn-secondary btn-block" data-c="quote">Request a quote</button>';
  // Under the subtotal: the order discount and the new total, shown once the order reaches a discount level (C-3, D-179).
  var DISCOUNT_ROWS = '<div class="sum-row sum-discount" data-c="discount-row" hidden><span class="sum-label" data-c="discount-label">Order discount</span>' +
    '<span class="sum-off" data-c="discount"></span></div>' +
    '<div class="sum-row sum-total" data-c="total-row" hidden><span class="sum-label">Total</span><span class="sum-value" data-c="total"></span></div>';

  // The same print layout as the ball designer, on the same rendered ball (D-46).
  function fitSize(text, max) { var len = Math.max(text.length, 1); return Math.round(Math.min(max, 250 / (len * 0.56))); }
  function printSvg(line) {
    if (line.kind === 'logo') {
      if (line.logo && line.logo.url) return '<image href="' + esc(line.logo.url) + '" x="120" y="116" width="160" height="160" preserveAspectRatio="xMidYMid meet"/>';
      return '<g transform="translate(200 196)" fill="#1F2E55">' +
        '<circle r="64" fill="none" stroke="#1F2E55" stroke-width="4"/>' +
        '<polygon points="0,-50 20,-18 11,-18 27,6 -27,6 -11,-18 -20,-18"/><rect x="-5" y="6" width="10" height="11"/>' +
        '<text y="36" font-size="12" font-weight="700" letter-spacing="2" text-anchor="middle" font-family="Figtree, sans-serif">PINECREST</text>' +
        '<text y="50" font-size="8" letter-spacing="2" text-anchor="middle" font-family="Figtree, sans-serif">GOLF CLUB</text></g>';
    }
    var ink = COLORS[line.color] ? COLORS[line.color].hex : COLORS.navy.hex, font = esc(FONTS[line.font] || FONTS.classic);
    if (line.kind === 'monogram') {
      return '<text x="200" y="228" font-size="92" letter-spacing="4" text-anchor="middle" font-family="' + font + '" fill="' + ink + '">' + esc(line.mono || '') + '</text>';
    }
    var s1 = fitSize(line.line1 || '', 46), s2 = line.line2 ? Math.min(Math.round(s1 * 1.25), fitSize(line.line2, 40)) : 0;
    var y1 = Math.round(196 - (s1 + (line.line2 ? 10 + s2 : 0)) / 2 + s1 * 0.8);
    return '<g text-anchor="middle" font-family="' + font + '" fill="' + ink + '">' +
      '<text x="200" y="' + y1 + '" font-size="' + s1 + '">' + esc(line.line1 || '') + '</text>' +
      (line.line2 ? '<text x="200" y="' + (y1 + 10 + s2) + '" font-size="' + s2 + '">' + esc(line.line2) + '</text>' : '') + '</g>';
  }
  function thumbSvg(line) {
    // A product with no design shows no design picture: the words its page's stage shows, as it has no photo yet (UI-62).
    if (isPlain(line)) return '<span class="thumb-missing-label" style="text-align: center">Photo to come</span>';
    if (line.noPreview) {
      return '<svg class="thumb-missing" viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 16l-5-5L6 19.5"/></svg><span class="thumb-missing-label">Preview unavailable</span>';
    }
    if (ownPicture(line)) return '<img class="hat-thumb" src="' + esc(line.preview) + '" alt="">';
    return '<div class="ball"><svg class="ball-svg" viewBox="0 0 400 400" aria-hidden="true">' +
      '<image href="' + BALL_IMAGES[ballOf(line)] + '" width="400" height="400"/>' +
      '<g style="mix-blend-mode: multiply">' + printSvg(line) + '</g></svg></div>';
  }
  function describe(line) {
    if (ownPicture(line)) return esc(line.summary || '');   // the hat and accessory pages write their own description
    var ink = COLORS[line.color] ? COLORS[line.color].name.toLowerCase() : 'navy', font = FONT_NAMES[line.font] || 'Classic';
    if (line.kind === 'logo') return 'Your logo (' + esc(line.logo ? line.logo.name : 'logo') + '), printed in its own colors.';
    if (line.kind === 'monogram') return 'Monogram “' + esc(line.mono || '') + '” in ' + ink + ', ' + font + ' lettering.';
    return '“' + esc(line.line1 || '') + (line.line2 ? ' / ' + esc(line.line2) : '') + '” in ' + ink + ', ' + font + ' lettering.';
  }
  function editHref(line) {
    // A hat goes back to its own style and colorway: the hat page can't switch style (D-137).
    var page = isHat(line) ? 'hat.html?style=' + hatStyle(line) + (line.colorway ? '&colorway=' + encodeURIComponent(line.colorway) : '')
      : line.product === 'tumbler' ? 'accessory.html?brand=' + tumblerBrand(line)   // a tumbler goes back to its own brand
      : words(line) ? words(line).page : './?ball=' + ballOf(line);   // a ball goes back to its own ball's page (D-137, D-190)
    var join = page.indexOf('?') < 0 ? '?' : '&';
    return line.kind === 'logo' ? page + join + 'tab=logo' : line.kind === 'monogram' ? page + join + 'tab=monogram' : page;
  }
  // How a product's quantity reads: golf balls in dozens, hats and accessories one by one, each in its own words.
  function isHat(line) { return line.product === 'hat'; }
  // A hat line is named by its style (D-130); lines saved before styles existed are The Origin, the hat page's default.
  var HAT_STYLES = { 'the-origin': 'The Origin', 'the-local': 'The Local', 'the-axis': 'The Axis', 'the-performance-dad': 'The Performance Dad' };
  function hatStyle(line) { return HAT_STYLES[line.style] ? line.style : 'the-origin'; }
  // A ball line is named by its brand (D-116); lines saved before brands existed are Titleist, the ball page's default.
  var BALL_BRANDS = { titleist: 'Titleist', callaway: 'Callaway' };
  // Each brand's ball picture (session 12): the brand's own white ball photo as a stand-in until Chuck's (D-146, OQ-2);
  // our render where there's none yet. Shared with designer.js and shop.js.
  // Each ball's picture (by ball, then by brand for older lines): the brands' own photos with their stamps removed (tools/balls/,
  // session 20; the Chrome Soft's from session 12), stand-ins until Chuck sends his photos (OQ-2).
  var BALL_IMAGES = window.HonorsBallImages = { titleist: '../shared/ball-titleist.webp', callaway: '../shared/ball-callaway.webp',
    'pro-v1': '../shared/ball-titleist.webp', trufeel: '../shared/ball-trufeel.webp', 'chrome-soft': '../shared/ball-callaway.webp', supersoft: '../shared/ball-supersoft.webp' };
  function ballBrand(line) { return BALLS[ballOf(line)].brand; }
  window.HonorsBalls = BALLS;   // the ball page and Shop all read the same four balls
  // A tumbler line is named by its brand (D-117); lines saved before brands existed are Brawn & Fox, the page's default.
  var TUMBLER_BRANDS = { 'brawn-and-fox': 'Brawn & Fox', 'brawn-and-fox-bottle': 'Brawn & Fox', stanley: 'Stanley', corkcicle: 'Corkcicle' };
  // The water bottle (D-193): its own product, kept with the tumblers' designer; a line saved while it was a tumbler size
  // (D-192, size 'bottle') is a bottle too.
  function isBottle(line) { return line.product === 'tumbler' && (line.brand === 'brawn-and-fox-bottle' || line.size === 'bottle'); }
  function tumblerBrand(line) { return isBottle(line) ? 'brawn-and-fox-bottle' : TUMBLER_BRANDS[line.brand] ? line.brand : 'brawn-and-fox'; }
  // Brawn & Fox's tumbler sizes (D-192); a line without one is a tumbler, as before.
  var TUMBLER_SIZES = { '20oz': '20 oz tumbler', '30oz': '30 oz tumbler' };
  function lineName(line) {
    if (isBottle(line)) return 'Brawn & Fox 20 oz water bottle';
    if (line.product === 'tumbler') return TUMBLER_BRANDS[tumblerBrand(line)] + ' ' + (TUMBLER_SIZES[line.size] || 'tumbler');
    return words(line) ? words(line).name : isHat(line) ? HAT_STYLES[hatStyle(line)] : BALL_BRANDS[ballBrand(line)] + ' ' + BALLS[ballOf(line)].name + ' golf balls';
  }
  function words(line) { var p = PRODUCTS[line.product]; return p && p.own ? p.own : null; }
  // A product sold as it is, with no design (the caddy straps, UI-62): its line says what it is instead of a design number.
  function isPlain(line) { var p = PRODUCTS[line.product]; return !!(p && p.plain); }
  function ownPicture(line) { return isHat(line) || !!words(line); }
  function unitName(line, n) {
    if (isBottle(line)) return n === 1 ? 'water bottle' : 'water bottles';   // D-193
    var w = words(line); return w ? (n === 1 ? w.one : w.many) : n === 1 ? 'hat' : 'hats';
  }
  function count(n, line) { return n + (ownPicture(line) ? ' ' + unitName(line, n) : ' dozen'); }
  function each(price, line) { return price + (ownPicture(line) ? ' each' : ' a dozen'); }

  // One line of the cart. The drawer uses the compact version: smaller picture, no description or edit link.
  function lineHtml(line, compact) {
    if (isPlain(line)) return plainLineHtml(line, compact);
    var thumb = compact
      ? '<div class="line-thumb">' + thumbSvg(line) + '</div>'
      : '<a class="line-thumb" href="' + editHref(line) + '" aria-label="Edit design ' + line.code + '">' + thumbSvg(line) + '</a>';
    var heading = compact ? 'h3' : 'h2', one = ownPicture(line) ? 'One ' + unitName(line, 1) : 'One dozen', pk = packOf(line);
    // A pack's product (D-262): named with its pack; its count is the pack's players, changed on the pack's line above it,
    // and it's removed with the pack.
    return '<li class="cart-line' + (compact ? ' is-compact' : '') + '" data-code="' + line.code + '">' + thumb +
      '<div class="line-body">' +
        '<div class="line-top"><div><' + heading + ' class="line-name">' + esc(lineName(line)) + '</' + heading + '><p class="line-code">Design ' + line.code + (pk ? ', in ' + esc(pk.name) + ' pack' : '') + '</p></div>' +
          '<p class="line-total" data-f="total"></p></div>' +
        (compact ? '' : '<p class="line-desc">' + describe(line) + '</p>') +
        '<div class="line-qty">' +
          (pk ? '' : line.sizes ? '<span class="line-sizes" data-f="sizes"></span>'   // sizes are changed on the design's page
            : '<div class="stepper" role="group" aria-label="Quantity in ' + (ownPicture(line) ? unitName(line, 2) : 'dozens') + ', design ' + line.code + '">' +
            '<button type="button" data-act="dec" aria-label="' + one + ' fewer">&minus;</button><output data-f="qty" aria-live="polite"></output>' +
            '<button type="button" data-act="inc" aria-label="' + one + ' more">+</button></div>') +
          '<span class="line-unit" data-f="unit"></span></div>' +
        '<p class="hint line-min" data-f="min">Minimum ' + count(product(line.product).min, line) + ' per design.</p>' +
        '<div class="notice" data-f="below" role="status"><svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3l10 18H2L12 3z"/><path d="M12 10v5M12 18v.5"/></svg><span data-f="below-text"></span></div>' +
        '<div class="line-actions">' + (compact ? '' : '<a class="text-btn" href="' + editHref(line) + '">Edit design</a>') +
          (pk ? '' : '<button type="button" class="text-btn" data-act="remove">Remove</button>') + '</div>' +
      '</div></li>';
  }
  // A pack's own line, above its products (D-262): its products' pictures together, its name, its players (a stepper that
  // moves every product of the pack at once, 24 players at least, D-201), its price per player and what that comes to.
  var PACK_MIN = 24;
  function packHtml(g, compact) {
    var p = g.pack, heading = compact ? 'h3' : 'h2', n = g.lines.length, cols = n <= 4 ? 2 : 3;
    var pics = '<span style="display: grid; grid-template-columns: repeat(' + cols + ', minmax(0, 1fr)); gap: 4px; width: 86%;" aria-hidden="true">' +
      g.lines.map(function (l) { return '<span style="display: flex; align-items: center; justify-content: center; aspect-ratio: 1; min-width: 0; overflow: hidden;">' + thumbSvg(l) + '</span>'; }).join('') + '</span>';
    return '<li class="cart-line cart-pack' + (compact ? ' is-compact' : '') + '" data-pack-key="' + esc(p.key) + '"><div class="line-thumb">' + pics + '</div>' +
      '<div class="line-body">' +
        '<div class="line-top"><div><' + heading + ' class="line-name">' + esc(p.name) + ' pack</' + heading + '><p class="line-code">' + n + ' products, one of each for every player</p></div>' +
          '<p class="line-total" data-f="pack-total"></p></div>' +
        '<div class="line-qty"><div class="stepper" role="group" aria-label="Players, ' + esc(p.name) + ' pack">' +
            '<button type="button" data-act="dec" aria-label="One player fewer">&minus;</button><output data-f="qty" aria-live="polite"></output>' +
            '<button type="button" data-act="inc" aria-label="One player more">+</button></div>' +
          '<span class="line-unit" data-f="unit"></span></div>' +
        '<div class="line-actions"><button type="button" class="text-btn" data-act="remove">Remove pack</button></div>' +
      '</div></li>';
  }
  function updatePack(li, g) {
    var f = function (name) { return li.querySelector('[data-f="' + name + '"]'); };
    f('pack-total').textContent = money(packTotal(g));
    f('qty').textContent = String(g.qty);
    f('unit').textContent = (g.qty === 1 ? 'player' : 'players') + ' at $' + g.pack.price + ' per player';
    li.querySelector('[data-act="dec"]').disabled = g.qty <= PACK_MIN;
  }
  // The line of a product with no design (UI-62): its name and what's sold ("A pack of 3") in place of a design number, the
  // quantity and price, and the minimum in its own units; no Edit design link and no design picture. The same fields as a
  // design's line (data-f), so updateLine fills it the same way.
  function plainLineHtml(line, compact) {
    var heading = compact ? 'h3' : 'h2', w = words(line), name = esc(lineName(line));
    return '<li class="cart-line' + (compact ? ' is-compact' : '') + '" data-code="' + line.code + '"><div class="line-thumb">' + thumbSvg(line) + '</div>' +
      '<div class="line-body">' +
        '<div class="line-top"><div><' + heading + ' class="line-name">' + name + '</' + heading + '><p class="line-code">' + esc(w.note || '') + '</p></div>' +
          '<p class="line-total" data-f="total"></p></div>' +
        (compact ? '' : '<p class="line-desc">' + describe(line) + '</p>') +
        '<div class="line-qty"><div class="stepper" role="group" aria-label="Quantity in ' + unitName(line, 2) + ', ' + name + '">' +
            '<button type="button" data-act="dec" aria-label="One ' + unitName(line, 1) + ' fewer">&minus;</button><output data-f="qty" aria-live="polite"></output>' +
            '<button type="button" data-act="inc" aria-label="One ' + unitName(line, 1) + ' more">+</button></div>' +
          '<span class="line-unit" data-f="unit"></span></div>' +
        '<p class="hint line-min" data-f="min">Minimum ' + count(product(line.product).min, line) + '.</p>' +
        '<div class="notice" data-f="below" role="status"><svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3l10 18H2L12 3z"/><path d="M12 10v5M12 18v.5"/></svg><span data-f="below-text"></span></div>' +
        '<div class="line-actions"><button type="button" class="text-btn" data-act="remove">Remove</button></div>' +
      '</div></li>';
  }
  function updateLine(li, line) {
    var f = function (name) { return li.querySelector('[data-f="' + name + '"]'); };
    var price = money(unitPrice(line)).replace('.00', ''), min = product(line.product).min;
    f('total').textContent = money(lineTotal(line));
    var pk = packOf(line);
    if (pk) {
      // In the pack's price; an extra shows its own charge (D-262).
      var more = extraOf(line);
      f('total').textContent = more ? '+' + money(lineTotal(line)) : 'In the pack';
      f('total').style.color = more ? '' : 'var(--muted)';
      f('total').style.fontSize = more ? '' : '15px';
      f('unit').textContent = count(line.qty, line) + ', ' + (ownPicture(line) ? 'one' : 'a dozen') + ' for each player' + (more ? ', plus $' + more + (ownPicture(line) ? ' each' : ' a dozen') + ' for extras' : '');
      f('min').hidden = true; f('below').hidden = true;
      return;
    }
    if (!line.sizes) f('qty').textContent = String(line.qty);
    f('unit').textContent = li.classList.contains('is-compact') ? each(price, line) : (ownPicture(line) ? unitName(line, 2) : 'dozen') + ' at ' + each(price, line);
    if (line.sizes) {
      // No stepper: the size split, then the total across sizes and its price.
      f('sizes').textContent = Object.keys(line.sizes).filter(function (k) { return line.sizes[k] > 0; }).map(function (k) { return k + ' ' + line.sizes[k]; }).join(' · ');
      f('unit').textContent = li.classList.contains('is-compact') ? count(line.qty, line) + ', ' + each(price, line) : count(line.qty, line) + ' at ' + each(price, line);
    }
    f('min').hidden = line.qty !== min;
    f('below').hidden = line.qty >= min;
    f('below-text').textContent = isPlain(line) ? 'Minimum ' + count(min, line) + '. Add ' + count(min - line.qty, line).replace(' ', ' more ') + ' or remove them to check out.'
      : 'Minimum ' + count(min, line) + ' per design. Add ' + count(min - line.qty, line).replace(' ', ' more ') + ' or remove this design to check out.';
    if (!line.sizes) li.querySelector('[data-act="dec"]').disabled = line.qty <= min;
  }

  // A view is a list of lines plus its summary (the cart page, or the drawer). Both follow the same cart.
  var views = [];
  function drawList(view) {
    // A pack's products follow its own line, together, where its first product comes in the cart.
    var packs = packsIn(lines), drawn = {};
    view.list.innerHTML = lines.map(function (l) {
      var p = packOf(l); if (!p) return lineHtml(l, view.compact);
      if (drawn[p.key]) return '';
      drawn[p.key] = true;
      var g = packs.filter(function (x) { return x.pack.key === p.key; })[0];
      return packHtml(g, view.compact) + g.lines.map(function (x) { return lineHtml(x, view.compact); }).join('');
    }).join('');
    lines.forEach(function (l) { updateLine(view.list.querySelector('[data-code="' + l.code + '"]'), l); });
    packs.forEach(function (g) { updatePack(view.list.querySelector('[data-pack-key="' + g.pack.key + '"]'), g); });
  }
  function updateView(view) {
    var c = function (name) { return view.root.querySelector('[data-c="' + name + '"]'); };
    var dateOk = needByOk(needBy, TODAY, lines), ok = canCheckout(lines, repriceFailed) && dateOk, note = c('checkout-note');
    // The order discount (C-3, D-179): once the subtotal reaches a level, the discount and the new total show at once.
    var sub = subtotal(lines), level = discountFor(sub), off = orderDiscount(lines);
    if (view.compact) {
      // The drawer stays as short as before, so the design just added stays in view on a 680-px-high screen (D-162):
      // one row, Subtotal, or with a discount "Total after 2.5% off"; the cart page shows the full breakdown.
      c('subtotal-label').textContent = level ? 'Total after ' + level.pct + '% off' : 'Subtotal';
      c('subtotal').textContent = money(sub - off);
    } else {
      c('subtotal').textContent = money(sub);
      c('discount-row').hidden = !level; c('total-row').hidden = !level;
      c('subtotal').closest('.sum-row').classList.toggle('is-before', !!level);
      if (level) {
        c('discount-label').textContent = 'Order discount (' + level.pct + '%)';
        c('discount').textContent = '−' + money(off);
        c('total').textContent = money(sub - off);
      }
    }
    c('checkout').disabled = !ok;
    note.hidden = ok;
    var short = lines.filter(function (l) { return l.qty < product(l.product).min; });
    var oneKind = short.length && short.every(function (l) { return count(1, l) === count(1, short[0]); });
    note.textContent = repriceFailed ? 'Refresh your cart to check out.'
      : short.length === 1 && isPlain(short[0]) ? 'Bring the ' + lineName(short[0]).replace(/^Brawn & Fox /, '') + ' up to ' + count(product(short[0].product).min, short[0]) + ' to check out.'
      : short.length ? 'Bring every design up to ' + (oneKind ? count(product(short[0].product).min, short[0]) : 'its minimum') + ' to check out.'
      : 'Pick the date you need it by to check out.';
    // The date field: the other view follows (never the one being typed in); the earliest moves with the cart's products;
    // a date before it says so.
    var input = c('need-by-input'), hint = c('need-by-hint'), early = !!needBy && !dateOk, earliest = earliestNeedBy(TODAY, lines);
    if (input !== document.activeElement) input.value = needBy;
    input.min = earliest;
    hint.classList.toggle('is-error', early);
    hint.textContent = early ? 'Minimum lead time: ' + leadText(leadDays(lines)) + '. Pick a date from ' + longDay(earliest) + ' on.' : needByLine(lines);
    c('filled').hidden = !lines.length;
    c('empty').hidden = lines.length > 0;
    if (view.onUpdate) view.onUpdate();
  }
  function updateAll() {
    views.forEach(updateView);
    document.querySelectorAll('[data-out="cart-count"]').forEach(function (n) { n.textContent = String(lines.length); });
    document.querySelectorAll('[data-cart-link]').forEach(function (a) { a.setAttribute('aria-label', 'Cart, ' + lines.length + (lines.length === 1 ? ' item' : ' items')); });
  }

  var toastTimer;
  function showToast(text) {
    var t = byId('toast'); if (!t) return;
    t.textContent = text; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
  }

  function addView(view) {
    views.push(view);
    drawList(view);
    view.list.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]'); if (!btn) return;
      var packLi = btn.closest('[data-pack-key]');
      if (packLi) {
        // A pack's line: its players move every product of the pack; Remove takes the whole pack out.
        var key = packLi.getAttribute('data-pack-key'), act = btn.getAttribute('data-act');
        var g = packsIn(lines).filter(function (x) { return x.pack.key === key; })[0]; if (!g) return;
        if (act === 'remove') {
          lines = lines.filter(function (l) { var p = packOf(l); return !p || p.key !== key; });
          save(); views.forEach(drawList); updateAll();
          showToast('Removed ' + g.pack.name + ' pack.');
          var after = view.list.querySelector('[data-act="remove"]'); (after || view.root.querySelector('[data-c="after-empty"]')).focus();
          return;
        }
        var players = act === 'inc' ? g.qty + 1 : Math.max(PACK_MIN, g.qty - 1);
        lines.forEach(function (l) { var p = packOf(l); if (p && p.key === key) l.qty = players; });
        save(); views.forEach(drawList); updateAll();
        var again = view.list.querySelector('[data-pack-key="' + key + '"] [data-act="' + (players <= PACK_MIN ? 'inc' : act) + '"]'); if (again) again.focus();
        return;
      }
      var li = btn.closest('.cart-line'), code = li.getAttribute('data-code');
      var line = lines.filter(function (l) { return l.code === code; })[0];
      if (btn.getAttribute('data-act') === 'remove') {
        lines = lines.filter(function (l) { return l !== line; });
        save();
        views.forEach(function (v) { var gone = v.list.querySelector('[data-code="' + code + '"]'); if (gone) gone.remove(); });
        updateAll();
        showToast(isPlain(line) ? 'Removed the ' + lineName(line).replace(/^Brawn & Fox /, '') + '.' : 'Removed design ' + code + '.');
        var next = view.list.querySelector('[data-act="remove"]'); (next || view.root.querySelector('[data-c="after-empty"]')).focus();
        return;
      }
      line.qty = stepQty(line.qty, btn.getAttribute('data-act') === 'inc' ? 1 : -1, line.product);
      save();
      views.forEach(function (v) { var el = v.list.querySelector('[data-code="' + code + '"]'); if (el) updateLine(el, line); });
      updateAll();
      if (btn.disabled) btn.closest('.stepper').querySelector('[data-act="inc"]').focus();
    });
    view.root.querySelector('[data-c="checkout"]').addEventListener('click', function () {
      showToast('In the real store, this opens Shopify’s checkout.');
    });
    var dateInput = view.root.querySelector('[data-c="need-by-input"]');
    var onDate = function () { needBy = dateInput.value; saveNeedBy(); updateAll(); };
    dateInput.addEventListener('input', onDate);
    dateInput.addEventListener('change', onDate);
    // Request a quote (C-14, D-122, D-186): for any cart, with no minimum and no date needed first. The quote page
    // (UI-18) reads the cart's designs, quantities and date from sessionStorage, as the cart page does.
    view.root.querySelector('[data-c="quote"]').addEventListener('click', function () {
      location.href = 'quote.html?from=cart';
    });
  }

  // The cart page (UI-31).
  if (cartPage) {
    var page = byId('cart');
    byId('subtotal').closest('.sum-row').insertAdjacentHTML('afterend', DISCOUNT_ROWS + '<p class="hint discount-note">' + discountNote() + '</p>');
    byId('checkout').insertAdjacentHTML('beforebegin', needByHtml('need-by-page'));
    byId('checkout-note').insertAdjacentHTML('afterend', QUOTE_BTN);
    addView({
      root: page, list: byId('cart-lines'), compact: false,
      onUpdate: function () {
        var sum = function (test) { return lines.reduce(function (s, l) { return test(l) ? s + l.qty : s; }, 0); };
        var dozens = sum(function (l) { return !ownPicture(l); }), hats = sum(isHat), parts = [];
        if (dozens) parts.push(dozens + ' dozen golf balls');
        if (hats) parts.push(hats + (hats === 1 ? ' hat' : ' hats'));
        Object.keys(PRODUCTS).forEach(function (key) {   // accessories, in their own words
          var w = PRODUCTS[key].own, n = w ? sum(function (l) { return l.product === key; }) : 0;
          if (n) parts.push(n + ' ' + (n === 1 ? w.one : w.many));
        });
        var list = parts.length > 2 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts.join(' and ');
        // Products with no design (UI-62) aren't counted as designs.
        var designs = lines.filter(function (l) { return !isPlain(l); }).length;
        byId('cart-sub').textContent = (designs === lines.length ? lines.length + (lines.length === 1 ? ' design, ' : ' designs, ')
          : designs ? designs + (designs === 1 ? ' design, ' : ' designs, ') : '') + list;
        byId('cart-sub').hidden = !lines.length;
        byId('reprice-notice').hidden = !repriceFailed;
      }
    });
    byId('refresh-cart').addEventListener('click', function () { repriceFailed = false; updateAll(); showToast('Prices updated.'); });
    document.querySelectorAll('.review-switch a[data-state]').forEach(function (a) {
      if (a.getAttribute('data-state') === state) a.setAttribute('aria-current', 'page');
    });
  }

  // The slide-in drawer (UI-30), on pages with <body data-cart-drawer>.
  if (document.body.hasAttribute('data-cart-drawer')) {
    var CHECK = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var wrap = document.createElement('div');
    wrap.innerHTML =
      '<div class="drawer-scrim" data-drawer-close></div>' +
      '<aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" inert>' +
        '<div class="drawer-head"><h2 id="drawer-title" tabindex="-1">' + CHECK + '<span>Added to your cart</span></h2>' +
          '<button type="button" class="icon-btn" data-drawer-close aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
        '<p class="drawer-msg" data-drawer-msg aria-live="polite"></p>' +
        '<div class="drawer-body"><ul class="cart-lines drawer-lines" data-drawer-lines></ul>' +
          '<div class="drawer-empty" data-c="empty" hidden><p>Your cart is empty.</p><button type="button" class="text-btn" data-drawer-close data-c="after-empty">Keep designing</button></div></div>' +
        '<div class="drawer-foot" data-c="filled">' +
          '<div class="sum-row"><span class="sum-label" data-c="subtotal-label">Subtotal</span><span class="sum-value" data-c="subtotal"></span></div>' +
          '<p class="hint">Shipping and tax are added at checkout.</p>' +
          needByHtml('need-by-drawer') +
          '<button type="button" class="btn btn-primary btn-block" data-c="checkout" aria-describedby="drawer-checkout-note">Check out</button>' +
          '<p class="checkout-note" id="drawer-checkout-note" data-c="checkout-note" hidden></p>' +
          '<div class="drawer-pair">' + QUOTE_BTN + '<a class="btn btn-secondary btn-block" href="cart.html">View cart</a></div>' +
          '<p class="hint pay-note">Shop Pay, Apple Pay and Google Pay are offered at checkout.</p>' +
        '</div>' +
      '</aside>';
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
    var drawer = document.querySelector('.drawer'), msg = drawer.querySelector('[data-drawer-msg]'), returnTo = null;
    var drawerView = { root: drawer, list: drawer.querySelector('[data-drawer-lines]'), compact: true };
    addView(drawerView);

    var open = function (trigger) {
      returnTo = trigger || document.activeElement;
      drawer.removeAttribute('inert');
      document.body.classList.add('drawer-open');
      drawer.querySelector('#drawer-title').focus();
    };
    var close = function () {
      if (!document.body.classList.contains('drawer-open')) return;
      document.body.classList.remove('drawer-open');
      drawer.setAttribute('inert', '');
      if (returnTo && returnTo.focus) returnTo.focus();
    };
    document.querySelectorAll('[data-drawer-close]').forEach(function (b) { b.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) {
      if (!document.body.classList.contains('drawer-open')) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      // Keep keyboard focus inside the open drawer.
      var items = Array.prototype.filter.call(drawer.querySelectorAll('button, a[href], [tabindex="-1"]'), function (n) { return !n.disabled && n.offsetParent !== null; });
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    // A designer's Add to cart (golf ball or hat) hands its design over here; cancelling the event tells it the drawer took it.
    document.addEventListener('honors:add-to-cart', function (e) {
      e.preventDefault();
      var d = e.detail, qty = d.qty;
      var r = addLine(lines, d.design, qty);
      lines = r.lines; save();
      drawList(drawerView); updateAll();
      var top = r.lines[0];
      if (r.merged && packOf(top)) {
        msg.textContent = 'Design ' + top.code + ' is updated in ' + packOf(top).name + ' pack.';
      } else if (isPlain(top)) {
        // A product with no design (UI-62) is named, not numbered.
        msg.textContent = r.merged ? 'Added ' + count(qty, top) + '. Now ' + count(top.qty, top) + ' of ' + lineName(top) + '.' : count(qty, top) + ' of ' + lineName(top) + '.';
      } else if (r.merged) {
        msg.textContent = 'Added ' + count(qty, top) + '. Design ' + top.code + ' now has ' + count(top.qty, top) + '.';
      } else {
        msg.textContent = count(qty, top) + ' of design ' + top.code + '.';
      }
      drawerView.list.querySelector('.cart-line').classList.add('is-new');
      open(d.trigger);
    });
  }

  updateAll();
  // What the quote page (UI-18) needs to draw a design the way the cart does, and the cart's need-by rule (C-17).
  window.HonorsCart = { count: function () { return lines.length; }, lines: function () { return copy(lines); }, needBy: function () { return needBy; },
    earliest: function (list) { return earliestNeedBy(TODAY, list); }, needByOk: function (v, list) { return needByOk(v, TODAY, list); },
    leadDays: leadDays, leadText: leadText, needByLine: needByLine, longDay: longDay,
    unitPrice: unitPrice, bothSides: function (name) { return product(name).bothSides || 0; }, discountNote: discountNote, discountFor: discountFor, money: money, examplePrice: function (line) { var p = product(line.product); return !!(p.examples && p.examples.indexOf(line[p.by]) >= 0); },
    thumbSvg: thumbSvg, lineName: lineName, describe: describe, countOf: count, extraOf: extraOf, isPlain: isPlain };
})();

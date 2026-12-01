// UI-60 Chuck's price editor (spec C-16; D-126, D-179, D-180, D-181, D-199, D-201, D-243; tracker task 37).
// Chuck sets each product's price per unit, minimum per design and lead time, the add-ons (an extra embroidered spot on
// hats, a tumbler's second side, a second logo on apparel) and the whole-order discount levels himself, never in code.
// Each product shows its price and minimum as buyers will see them, in Shop all's words, before saving (C-16). Save is
// off, with the reason, while a setting doesn't make sense: a missing price, minimum or lead time, or discount levels that
// overlap or don't rise. In the prototype a save records who (Chuck) and when (now) and adds to the history; nothing on
// the store changes. Review link: ?state=save-failed opens with two unsaved changes and Shopify refusing the update:
// nothing changes and Chuck sees why (C-16), the way the cart has ?state=reprice-failed.
(function () {
  'use strict';
  var A = window.HonorsAdmin, esc = A.esc;
  function out(name) { return document.querySelector('[data-out="' + name + '"]'); }
  var FAILS = new URLSearchParams(location.search).get('state') === 'save-failed';

  // ================= CHUCK'S SETTINGS AS THE STORE HOLDS THEM TODAY =================
  // Copied from design/looks/shared/cart.js, lines 8 to 58 (this page doesn't load cart.js and changes nothing in it):
  // Chuck's prices per unit (his sheet, 12 Nov; D-181), the drinkware's prices per size, one side and both (D-243), each
  // extra embroidered spot on a hat +$3 (`extraSpot: 3`), minimums 24 for every product, golf balls 2 dozen (D-201), and
  // every lead time 35 days, 5 weeks from payment to delivery (D-199). The products, their order and their words are Shop
  // all's (a-clean/shop.js `PRODUCTS`, those on hold left out). Polos are priced by quote (D-119, D-154). The +$3 second
  // logo on apparel is Chuck's (D-181); cart.js has no apparel add-on because polos never reach the cart, so it's set here
  // for the garments whose data has a second spot (the left sleeve, shared/straight-down.js): polos and quarter-zips.
  // A row: `unit` is how its price reads ("$22 each"), `many` names its minimum in the field ("24 hats"), `minWord` and
  // `perDesign` how buyers read the minimum ("Minimum 2 dozen per design", "Minimum 24 packs").
  function P(id, name, sub, price, more) {
    return Object.assign({ type: 'product', id: id, name: name, sub: sub, price: price, unit: 'each', min: 24, many: 'units', lead: 5 }, more || {});
  }
  function part(id, of, name, price, both) { return { type: 'part', id: id, of: of, name: name, price: price, both: both || null }; }
  function addon(id, name, sub, price, unit, note) { return { type: 'addon', id: id, name: name, sub: sub, price: price, unit: unit, note: note || null }; }
  var BALL = { unit: 'a dozen', min: 2, many: 'dozen', minWord: 'dozen' };
  var GROUPS = [
    { name: 'Hats', rows: [
      P('the-origin', 'The Origin', 'Structured 5-panel rope hat', 22, { many: 'hats' }),
      P('the-local', 'The Local', 'Unstructured 5-panel rope hat', 20, { many: 'hats' }),
      P('the-axis', 'The Axis', 'Structured 6-panel hat', 20, { many: 'hats' }),
      P('the-performance-dad', 'The Performance Dad', 'Unstructured low-profile hat', 16, { many: 'hats' }),
      addon('hat-spot', 'Each extra embroidered spot', 'The side or the back, on every hat', 3, 'a hat')] },
    { name: 'Golf balls', rows: [
      P('pro-v1', 'Titleist Pro V1 golf balls', 'Titleist', 65, BALL),
      P('trufeel', 'Titleist TruFeel golf balls', 'Titleist', 35, BALL),
      P('chrome-soft', 'Callaway Chrome Soft golf balls', 'Callaway', 65, BALL),
      P('supersoft', 'Callaway Supersoft golf balls', 'Callaway', 31, BALL)] },
    { name: 'Drinkware', rows: [
      // Priced by size (D-243): Shop all shows the 20 oz's one-side price.
      P('brawn-and-fox', 'Brawn & Fox tumbler', 'Brawn & Fox', null, { many: 'tumblers', bySize: 'bf-20oz' }),
      part('bf-20oz', 'brawn-and-fox', '20 oz, one side', 15),
      part('bf-20oz-both', 'brawn-and-fox', '20 oz, both sides', 18, 'bf-20oz'),
      part('bf-30oz', 'brawn-and-fox', '30 oz, one side', 20),
      part('bf-30oz-both', 'brawn-and-fox', '30 oz, both sides', 24, 'bf-30oz'),
      P('brawn-and-fox-bottle', 'Brawn & Fox 20 oz water bottle', 'Brawn & Fox', 22, { many: 'bottles' }),
      part('bottle-both', 'brawn-and-fox-bottle', 'Both sides', 26, 'brawn-and-fox-bottle')] },
    { name: 'Apparel', rows: [
      P('del-mar-polo', 'Straight Down Del Mar polo', 'Stripe polo', null, { quote: true, many: 'polos' }),
      P('sullivan-polo', 'Straight Down Sullivan polo', 'Polo', null, { quote: true, many: 'polos' }),
      P('delta-vest', 'Straight Down Delta 2.0 vest', 'Vest', null, { quote: true, many: 'vests' }),
      P('zephyr-vest', 'Straight Down Zephyr vest', 'Vest', null, { quote: true, many: 'vests' }),
      P('montecito-quarter-zip', 'Straight Down Montecito quarter-zip', 'Quarter-zip', null, { quote: true, many: 'quarter-zips' }),
      P('optic-quarter-zip', 'Straight Down Optic quarter-zip', 'Quarter-zip', null, { quote: true, many: 'quarter-zips' }),
      addon('apparel-logo', 'Second embroidered logo', 'The left sleeve, on polos and quarter-zips', 3, 'a garment', 'Not shown: polos are priced by quote')] },
    { name: 'Towels', rows: [
      P('magnatowel', 'Brawn & Fox MagnaTowel', 'Brawn & Fox', 20, { many: 'towels' }),
      P('caddy-towel', 'Brawn & Fox caddy towel', 'Brawn & Fox', 20, { many: 'towels' })] },
    { name: 'Caddy Kit', rows: [
      P('caddy-kit', 'Brawn & Fox caddy kit', 'Brawn & Fox', 25, { unit: 'a kit', many: 'kits' })] },
    { name: 'Gear', rows: [
      P('prism-plus', 'Pinned Prism+ rangefinder', 'Pinned', 240, { many: 'rangefinders' }),
      P('sound-stick-pro', 'Pinned Sound Stick Pro speaker', 'Pinned', 200, { many: 'speakers' }),
      P('sound-stick', 'Pinned Sound Stick speaker', 'Pinned', 120, { many: 'speakers' }),
      P('dart-2', 'Pinned Dart 2.0 speaker', 'Pinned', 65, { many: 'speakers' }),
      P('grooveit-brush', 'Grooveit Brush', 'Golf club brush', 31, { many: 'brushes' }),
      P('minig-plastic', 'Grooveit miniG club brush, plastic', 'Grooveit', 25, { many: 'brushes' }),
      P('minig-aluminum', 'Grooveit miniG club brush, aluminum', 'Grooveit', 27, { many: 'brushes' }),
      P('caddy-straps', 'Brawn & Fox caddy straps', 'Pack of 3', 20, { unit: 'a pack', many: 'packs', minWord: 'packs', perDesign: false })] }
  ];
  // Whole-order discounts (C-3, D-179), cart.js line 108: from each amount, a percent off the order.
  var DISCOUNTS = [{ from: 2500, pct: 2.5 }, { from: 5000, pct: 5 }, { from: 10000, pct: 7.5 }];

  // Past saves (sample entries for the prototype): who saved and when, and what changed.
  var HISTORY = [
    { who: 'Chuck', at: '2026-11-25 15:05', lines: ['Brawn & Fox tumbler, 30 oz: $20 one side, $24 both sides', 'Brawn & Fox 20 oz water bottle: $22 one side, $26 both sides'] },
    { who: 'Chuck', at: '2026-11-19 22:41', lines: ['Lead time: 4 weeks to 5 weeks, every product'] },
    { who: 'Chuck', at: '2026-11-19 22:36', lines: ['Minimum: 24 per design for every product, golf balls 2 dozen'] },
    { who: 'Chuck', at: '2026-11-12 14:20', lines: ['Prices per unit for every product', 'Whole-order discounts: 2.5% from $2,500, 5% from $5,000, 7.5% from $10,000'] }
  ];
  // What Shopify answers in the review state (a placeholder until the real update exists).
  var SHOPIFY_REPLY = 'Shopify didn’t answer within 30 seconds, so the update was stopped.';
  // =====================================================================================

  // ---- Settings: every editable value by key ("the-origin.price", "d1.pct"); `saved` holds what the store has ----
  var ROWS = [], BY_ID = {};
  GROUPS.forEach(function (g) { g.rows.forEach(function (r) { r.group = g; ROWS.push(r); BY_ID[r.id] = r; }); });
  var saved = {};
  ROWS.forEach(function (r) {
    if (r.price !== null) saved[r.id + '.price'] = r.price;
    if (r.type === 'product') { saved[r.id + '.min'] = r.min; saved[r.id + '.lead'] = r.lead; }
  });
  DISCOUNTS.forEach(function (d, i) { saved['d' + i + '.from'] = d.from; saved['d' + i + '.pct'] = d.pct; });
  var cur = {};   // the fields' text, as typed
  function resetToSaved() { Object.keys(saved).forEach(function (k) { cur[k] = fmtInput(k, saved[k]); }); }
  function fmtInput(key, v) { return v === null ? '' : /\.from$/.test(key) ? v.toLocaleString('en-US') : String(v); }
  function num(text) {
    var t = String(text == null ? '' : text).replace(/[$,%\s]/g, '');
    if (t === '' || !/^\d*\.?\d+$/.test(t)) return null;
    return Number(t);
  }
  function val(key) { return num(cur[key]); }
  function changed(key) { return val(key) !== saved[key]; }
  function dirtyKeys() { return Object.keys(saved).filter(changed); }

  // ---- Words: as buyers read them on Shop all and in the cart ----
  function money(n) {
    var whole = Math.round(n * 100) % 100 === 0;
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 });
  }
  function priceWords(r, p) { return money(p) + ' ' + r.unit; }
  function minWords(r, m) { return 'Minimum ' + m + (r.minWord ? ' ' + r.minWord : '') + (r.perDesign === false ? '' : ' per design'); }
  function productPrice(r, from) {   // the price buyers see: its own, or its first size's (Shop all's "$15 each")
    var src = from || val;
    return r.bySize ? src(r.bySize + '.price') : src(r.id + '.price');
  }
  function savedOf(key) { return saved[key]; }
  function label(r) { return r.type === 'part' ? BY_ID[r.of].name + ', ' + r.name.charAt(0).toLowerCase() + r.name.slice(1) : r.name; }

  // ---- Checks: what makes Save go off, each with its reason (C-16) ----
  function problems() {
    var list = [], fields = {};
    function bad(key, text, where) { fields[key] = where || text; list.push(text); }
    var tiers = DISCOUNTS.map(function (d, i) { return { from: val('d' + i + '.from'), pct: val('d' + i + '.pct'), i: i }; });
    tiers.forEach(function (t) {
      if (!t.from) bad('d' + t.i + '.from', 'A discount level needs the amount it starts from', 'Needs an amount');
      if (!t.pct) bad('d' + t.i + '.pct', 'A discount level needs a percent', 'Needs a percent');
      else if (t.pct >= 100) bad('d' + t.i + '.pct', 'A discount can’t be 100% or more', 'Less than 100%');
    });
    for (var i = 1; i < tiers.length; i++) {
      var a = tiers[i - 1], b = tiers[i];
      if (a.from && b.from && b.from <= a.from) { bad('d' + i + '.from', 'Discount levels overlap: each has to start above the one before', 'Starts at or below the level above'); break; }
    }
    for (i = 1; i < tiers.length; i++) {
      a = tiers[i - 1]; b = tiers[i];
      if (a.pct && b.pct && b.pct <= a.pct) { bad('d' + i + '.pct', 'Discount levels don’t rise: each has to take more off than the one before', 'Not more than the level above'); break; }
    }
    ROWS.forEach(function (r) {
      if (r.price !== null && !val(r.id + '.price')) bad(r.id + '.price', label(r) + ' needs a price', 'Needs a price');
      if (r.type !== 'product') return;
      var m = val(r.id + '.min');
      if (!m || m % 1) bad(r.id + '.min', r.name + ' needs a minimum', m ? 'A whole number' : 'Needs a minimum');
      if (!val(r.id + '.lead')) bad(r.id + '.lead', r.name + ' needs a lead time', 'Needs a lead time');
    });
    return { list: list, fields: fields };
  }

  // ---- The products table ----
  function field(key, opts) {
    return '<label class="pr-field' + (opts.cls ? ' ' + opts.cls : '') + '">' +
      (opts.pre ? '<span class="pr-affix">' + opts.pre + '</span>' : '') +
      '<input type="text" inputmode="decimal" autocomplete="off" data-key="' + key + '" value="' + esc(cur[key]) + '" aria-label="' + esc(opts.label) + '">' +
      (opts.suf ? '<span class="pr-affix">' + esc(opts.suf) + '</span>' : '') + '</label>';
  }
  function renderRows() {
    out('rows').innerHTML = GROUPS.map(function (g) {
      var products = g.rows.filter(function (r) { return r.type === 'product'; }).length;
      return '<tr class="pr-group"><th scope="rowgroup" colspan="5"><span>' + esc(g.name) + '</span><span class="pr-count">' + products + (products === 1 ? ' product' : ' products') + '</span></th></tr>' +
        g.rows.map(function (r) {
          var price, min = '', lead = '';
          if (r.type === 'product') {
            price = r.quote ? '<span class="pr-quiet">Priced by quote</span>' : r.bySize ? '<span class="pr-quiet">By size, below</span>' :
              field(r.id + '.price', { pre: '$', suf: r.unit, label: r.name + ', price per unit', cls: 'is-price' });
            min = field(r.id + '.min', { suf: r.many, label: r.name + ', minimum per design', cls: 'is-min' });
            lead = field(r.id + '.lead', { suf: 'weeks', label: r.name + ', lead time in weeks', cls: 'is-lead' });
          } else {
            price = field(r.id + '.price', { pre: r.type === 'addon' ? '+$' : '$', suf: r.type === 'addon' ? r.unit : 'each', label: label(r) + ', price', cls: 'is-price' });
          }
          return '<tr class="pr-row is-' + r.type + '" data-row="' + r.id + '">' +
            '<td><div class="cell-2"><span class="pr-name">' + esc(r.name) + '</span>' + (r.sub ? '<span class="subdued">' + esc(r.sub) + '</span>' : '') + '</div></td>' +
            '<td>' + price + '</td><td>' + min + '</td><td>' + lead + '</td><td data-see="' + r.id + '"></td></tr>';
        }).join('');
    }).join('');
  }

  // What buyers see, beside each row: Shop all's words in the store's own type; a changed value shows the saved one struck.
  function was(key, words) { return changed(key) && saved[key] !== null ? ' <s>' + esc(words(saved[key])) + '</s>' : ''; }
  function seeCell(r, bad) {
    var keys = r.type === 'product' ? [r.bySize ? r.bySize + '.price' : r.id + '.price', r.id + '.min'] : [r.id + '.price'];
    var errs = keys.filter(function (k) { return bad[k]; }).map(function (k) { return bad[k]; });
    if (errs.length) return '<span class="pr-err">' + ALERT + esc(errs[0]) + '</span>';
    if (r.type === 'product') {
      var priceLine = r.quote ? 'Priced by quote' : esc(priceWords(r, productPrice(r))) + (r.bySize ? was(r.bySize + '.price', function (v) { return money(v); }) : was(r.id + '.price', function (v) { return money(v); }));
      return '<span class="pr-tag"><span class="pr-tag-price">' + priceLine + '</span>' +
        '<span class="pr-tag-min">' + esc(minWords(r, val(r.id + '.min'))) + was(r.id + '.min', String) + '</span></span>';
    }
    if (r.note) return '<span class="pr-quiet pr-small">' + esc(r.note) + '</span>';
    if (r.type === 'addon') return '<span class="pr-tag is-line"><span class="pr-tag-price">+' + esc(money(val(r.id + '.price'))) + ' ' + esc(r.unit) + was(r.id + '.price', function (v) { return '+' + money(v); }) + '</span></span>';
    if (r.both) {   // both sides: the step up over one side, as the tumbler page puts it
      var one = val(r.both + '.price'), two = val(r.id + '.price');
      if (one === null) return '<span class="pr-quiet pr-small">Set the one-side price first</span>';
      var step = two - one;
      return '<span class="pr-tag is-line"><span class="pr-tag-price">' + (step >= 0 ? '+' + esc(money(step)) : '−' + esc(money(-step))) + ' for both sides</span></span>';
    }
    return '<span class="pr-tag is-line"><span class="pr-tag-price">' + esc(money(val(r.id + '.price'))) + ' each' + was(r.id + '.price', money) + '</span></span>';
  }

  // ---- Whole-order discounts ----
  function renderTiers() {
    out('tiers').innerHTML = DISCOUNTS.map(function (d, i) {
      return '<div class="pr-tier" data-tier="' + i + '"><span class="pr-tier-word">' + (i ? 'From' : 'Orders from') + '</span>' +
        field('d' + i + '.from', { pre: '$', label: 'Discount level ' + (i + 1) + ', from amount', cls: 'is-from' }) +
        '<span class="pr-tier-word">get</span>' +
        field('d' + i + '.pct', { suf: '% off', label: 'Discount level ' + (i + 1) + ', percent off', cls: 'is-pct' }) +
        '<span class="pr-tier-range" data-range="' + i + '"></span></div>';
    }).join('');
  }
  function tierRanges(bad) {
    DISCOUNTS.forEach(function (d, i) {
      var cell = document.querySelector('[data-range="' + i + '"]'), from = val('d' + i + '.from');
      var next = i + 1 < DISCOUNTS.length ? val('d' + (i + 1) + '.from') : null;
      var err = bad['d' + i + '.from'] || bad['d' + i + '.pct'];
      if (err) { cell.innerHTML = '<span class="pr-err">' + ALERT + esc(err) + '</span>'; return; }
      cell.textContent = !from ? '' : i + 1 === DISCOUNTS.length ? money(from) + ' and up' : next && next > from ? money(from) + ' to ' + money(next - 1) : '';
    });
    var ok = DISCOUNTS.every(function (d, i) { return !bad['d' + i + '.from'] && !bad['d' + i + '.pct']; });
    // The cart's sentence (cart.js discountNote), built from what's typed.
    var parts = DISCOUNTS.map(function (d, i) { return { from: val('d' + i + '.from'), pct: val('d' + i + '.pct') }; });
    var rest = parts.slice(1).map(function (x) { return 'from ' + money(x.from) + ' ' + x.pct + '% off'; });
    var sentence = 'Orders from ' + money(parts[0].from || 0) + ' get ' + parts[0].pct + '% off' +
      (rest.length ? (rest.length > 1 ? ', ' + rest.slice(0, -1).join(', ') + ' and ' : ' and ') + rest[rest.length - 1] : '') + '.';
    out('tiers-foot').innerHTML = '<span class="pr-see-label">Buyers see, in the cart</span>' +
      (ok ? '<span class="pr-tag is-line is-wide"><span class="pr-tag-price">' + esc(sentence) + '</span></span>' : '<span class="pr-quiet pr-small">Shown once the levels make sense</span>');
  }

  // ---- History: who saved and when ----
  function when(t) {
    var now = new Date(), same = t.toDateString() === now.toDateString();
    var time = t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    if (same) return 'Today at ' + time;
    var day = t.getDate() + ' ' + t.toLocaleString('en-US', { month: 'short' }) + (t.getFullYear() !== now.getFullYear() ? ' ' + t.getFullYear() : '');
    return day + ' at ' + time;
  }
  var log = HISTORY.map(function (h) { return { who: h.who, at: A.at(h.at), lines: h.lines }; });
  var showAll = false;   // the three latest saves, the rest behind Show all
  function renderHistory(fresh) {
    out('last-saved').textContent = 'Last saved by ' + log[0].who + ', ' + when(log[0].at).replace(/^Today/, 'today');
    out('history').innerHTML = log.slice(0, showAll ? log.length : 3).map(function (h, i) {
      var shown = h.lines.slice(0, 3), more = h.lines.length - shown.length;
      return '<li class="pr-entry' + (fresh && i === 0 ? ' is-fresh' : '') + '"><span class="avatar avatar-chuck" aria-hidden="true">' + esc(h.who.charAt(0)) + '</span>' +
        '<div><p class="pr-entry-head"><span class="strong">' + esc(h.who) + '</span> saved <span class="subdued">' + esc(when(h.at)) + '</span></p>' +
        '<ul class="pr-entry-lines">' + shown.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') +
        (more ? '<li class="subdued">and ' + more + ' more ' + (more === 1 ? 'change' : 'changes') + '</li>' : '') + '</ul></div></li>';
    }).join('') + (log.length > 3 ? '<li class="pr-log-more"><button type="button" class="btn-plain" data-history>' + (showAll ? 'Show the latest only' : 'Show all ' + log.length + ' saves') + '</button></li>' : '');
  }
  // What a save changed, in a line each.
  function changeLines() {
    var lines = [];
    ROWS.forEach(function (r) {
      var k = r.id + '.price';
      if (k in saved && changed(k)) {
        var o = saved[k], n = val(k), unit = r.type === 'addon' ? r.unit : r.type === 'part' ? 'each' : r.unit;
        lines.push(label(r) + ': ' + (r.type === 'addon' ? '+' : '') + money(o) + ' to ' + (r.type === 'addon' ? '+' : '') + money(n) + ' ' + unit);
      }
      if (r.type !== 'product') return;
      if (changed(r.id + '.min')) lines.push(r.name + ': minimum ' + saved[r.id + '.min'] + ' to ' + val(r.id + '.min'));
      if (changed(r.id + '.lead')) lines.push(r.name + ': lead time ' + saved[r.id + '.lead'] + ' to ' + val(r.id + '.lead') + ' weeks');
    });
    var tiersChanged = DISCOUNTS.some(function (d, i) { return changed('d' + i + '.from') || changed('d' + i + '.pct'); });
    if (tiersChanged) lines.unshift('Whole-order discounts: ' + DISCOUNTS.map(function (d, i) { return val('d' + i + '.pct') + '% from ' + money(val('d' + i + '.from')); }).join(', '));
    return lines;
  }

  // ---- Save: the contextual save bar (Shopify's, over the top bar) and the page's own Save at the bottom ----
  var busy = false, failed = FAILS;
  var ALERT = '<svg class="ic" width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M10 6.5v4.2M10 13.4v.1"/></svg>';
  var CHECK = '<svg class="ic" width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="m5.5 10.5 3 3 6-7"/></svg>';
  function saveButton(cls, on) {
    return '<button type="button" class="btn ' + cls + '" data-save' + (on ? '' : ' disabled') + '>' + (busy ? 'Saving…' : failed ? 'Save again' : 'Save') + '</button>';
  }
  function refresh() {
    var p = problems(), bad = p.fields, dirty = dirtyKeys(), canSave = dirty.length > 0 && !p.list.length && !busy;
    // fields and rows
    document.querySelectorAll('[data-key]').forEach(function (input) {
      var k = input.getAttribute('data-key'), wrap = input.parentNode;
      wrap.classList.toggle('is-invalid', !!bad[k]);
      wrap.classList.toggle('is-changed', !bad[k] && changed(k));
      input.setAttribute('aria-invalid', bad[k] ? 'true' : 'false');
    });
    ROWS.forEach(function (r) {
      var row = document.querySelector('[data-row="' + r.id + '"]');
      var keys = Object.keys(saved).filter(function (k) { return k.indexOf(r.id + '.') === 0; });
      row.classList.toggle('is-edited', keys.some(changed));
      document.querySelector('[data-see="' + r.id + '"]').innerHTML = seeCell(r, bad);
    });
    tierRanges(bad);
    // the reason Save is off
    var reason = p.list.length ? p.list[0] + (p.list.length > 1 ? ', and ' + (p.list.length - 1) + ' more ' + (p.list.length === 2 ? 'setting needs' : 'settings need') + ' fixing' : '') : '';
    var bar = out('savebar');
    bar.hidden = !dirty.length;
    document.body.classList.toggle('pr-has-bar', !!dirty.length);
    bar.innerHTML = '<div class="pr-savebar-in">' +
      '<p class="pr-savebar-msg' + (reason ? ' is-off' : '') + '" role="status">' + (reason ? ALERT + '<span>Save is off: ' + esc(reason) + '</span>' : '<span>Unsaved changes</span>') + '</p>' +
      '<button type="button" class="btn pr-btn-dark" data-discard' + (busy ? ' disabled' : '') + '>Discard</button>' + saveButton('pr-btn-light', canSave) + '</div>';
    out('actions').innerHTML =
      (reason ? '<p class="pr-off" role="status">' + ALERT + '<span><strong>Save is off.</strong> ' + esc(p.list.join('. ')) + '.</span></p>' :
        dirty.length ? '<p class="pr-pending">' + dirty.length + (dirty.length === 1 ? ' unsaved change' : ' unsaved changes') + '</p>' : '<p class="pr-pending">No unsaved changes</p>') +
      (dirty.length ? '<button type="button" class="btn" data-discard' + (busy ? ' disabled' : '') + '>Discard</button>' : '') + saveButton('btn-primary', canSave);
    renderFailed();
  }
  function renderFailed() {
    var box = out('failed');
    if (!failed || !dirtyKeys().length) { box.innerHTML = ''; return; }
    box.innerHTML = '<div class="pr-banner" role="alert"><span class="review-note">Review state: Shopify refuses the save</span>' +
      '<span class="pr-banner-icon">' + ALERT + '</span><div>' +
      '<h2>Prices weren’t saved</h2>' +
      '<p>Shopify didn’t take the update, so nothing changed: the store and Shopify still have the prices from the last save (' + esc(when(log[0].at)) + ').</p>' +
      '<p><strong>Why:</strong> ' + esc(SHOPIFY_REPLY) + '</p>' +
      '<p>Your ' + (dirtyKeys().length === 1 ? 'change is' : dirtyKeys().length + ' changes are') + ' still on this page.</p>' +
      '<div class="pr-banner-foot">' + saveButton('', !problems().list.length && !busy) + '</div></div></div>';
  }
  function toast(text) {
    var old = document.querySelector('.admin-toast'); if (old) old.remove();
    var t = document.createElement('div');
    t.className = 'admin-toast'; t.setAttribute('role', 'status');
    t.innerHTML = CHECK + '<span>' + esc(text) + '</span>';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 4000);
  }
  function save() {
    if (busy || !dirtyKeys().length || problems().list.length) return;
    busy = true; refresh();
    setTimeout(function () {
      busy = false;
      if (FAILS) { failed = true; refresh(); return; }   // the review state: Shopify refuses every time, nothing changes
      var lines = changeLines();
      Object.keys(saved).forEach(function (k) { saved[k] = val(k); cur[k] = fmtInput(k, saved[k]); });
      log.unshift({ who: 'Chuck', at: new Date(), lines: lines });
      failed = false;
      renderTiers(); renderRows(); renderHistory(true); refresh();
      toast('Prices saved');
    }, 700);
  }
  function discard() {
    if (busy) return;
    resetToSaved(); failed = false;
    renderTiers(); renderRows(); refresh();
  }

  // ---- Wire up ----
  document.addEventListener('input', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-key');
    if (!k) return;
    cur[k] = e.target.value;
    refresh();
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-save]')) save();
    else if (e.target.closest('[data-discard]')) discard();
    else if (e.target.closest('[data-history]')) { showAll = !showAll; renderHistory(false); }
  });
  document.querySelectorAll('.review-switch [data-state]').forEach(function (a) {
    if (a.getAttribute('data-state') === (FAILS ? 'save-failed' : '')) a.setAttribute('aria-current', 'page');
  });

  resetToSaved();
  // The review state opens on a save Shopify refused: two prices changed, still unsaved.
  if (FAILS) { cur['the-origin.price'] = '24'; cur['the-local.price'] = '22'; }
  renderTiers(); renderRows(); renderHistory(false); refresh();
})();

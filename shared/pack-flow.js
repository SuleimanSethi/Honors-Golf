// Event packs, the walk-through through the real product pages (UI-16 second version, task 27.1; eight packs, task 27.2;
// PK-1, D-182, D-202, D-246, D-262, D-263). A pack is designed product by product on each product's own page, opened in
// "pack mode" (?pack=<step>): a bar under the header shows the pack, the step and the steps done; the page's Add to cart
// becomes "Next: <product>" (the last step: "See your pack") and keeps the design for the pack instead of adding it to the
// cart. Which product (a hat style and colorway, a ball, a towel) is chosen before its page opens, on pack.html (D-137).
// The buyer's logo, added once at the start, rides along in sessionStorage as a data URL and is put on every product
// through the page's own upload field; a logo too big to keep leaves the sample on (nothing is said).
// Without ?pack= (or without a pack in progress) this file changes nothing on a product page.
// The eight packs are D-263's contents (examples for Chuck, OQ-18), one of each per player, golf balls by the dozen. Each
// costs its own price per player (D-262: "The pack's price"), whatever its products add up to; an extra the buyer adds on
// a product's page (a hat's extra spots, a tumbler's second side or wrap) costs its own price on top. Build your own is
// priced by the products it picks, at cart.js's prices.
(function () {
  'use strict';
  var KEY = 'honors-pack', VERSION = 2, MIN = 24, MAX_LOGO = 1500000;   // the logo's data URL: about 1.1 MB of file, past that it's shrunk

  // ---- What the packs are made of ----
  // Eight packs by price per player, small to big (D-246, D-262), each its products in order (D-263); build-your-own
  // takes the buyer's own picks.
  var PACKS = {
    'first-tee': { name: 'The First Tee', price: 50, groups: ['trufeel', 'tumbler-20'] },
    turn: { name: 'The Turn', price: 75, groups: ['hat', 'trufeel', 'towel'] },
    looper: { name: 'The Looper', price: 100, groups: ['hat', 'trufeel', 'towel', 'caddy'] },
    member: { name: 'The Member', price: 125, groups: ['hat', 'ball', 'towel', 'tumbler-30'] },
    honor: { name: 'The Honor', price: 150, groups: ['hat', 'ball', 'towel', 'tumbler-30', 'minig'] },
    founder: { name: 'The Founder', price: 175, groups: ['hat', 'ball', 'dart', 'caddy'] },
    clubhouse: { name: 'The Clubhouse', price: 200, groups: ['hat', 'trufeel', 'sound-stick', 'caddy'] },
    eagle: { name: 'The Eagle', price: 250, groups: ['hat', 'ball', 'sound-stick', 'caddy', 'towel'] },
    own: { name: 'Your own pack', own: true }
  };
  // A step offers these products; the first is the one it starts on. `kind` names a step with a chooser (pack.js).
  // In the eight packs the buyer picks only between products at the same price (D-263): the Pro V1 or the Chrome Soft,
  // the MagnaTowel or the caddy towel; and the hat: The Origin, The Local or The Axis, The Origin's $2 more taken into
  // the pack's price (owner, 26 Nov, D-264).
  var GROUPS = {
    hat: { name: 'Hat', noun: 'hat', kind: 'hat', options: ['the-origin', 'the-local', 'the-axis'] },
    ball: { name: 'Golf balls', noun: 'golf balls', kind: 'ball', options: ['pro-v1', 'chrome-soft'] },
    trufeel: { name: 'Golf balls', noun: 'golf balls', kind: 'ball', options: ['trufeel'] },
    towel: { name: 'Towel', noun: 'towel', kind: 'towel', options: ['magna', 'caddy-towel'] },
    'tumbler-20': { name: 'Tumbler', noun: 'tumbler', options: ['tumbler-20'] },
    'tumbler-30': { name: 'Tumbler', noun: 'tumbler', options: ['tumbler-30'] },
    caddy: { name: 'Caddy kit', noun: 'caddy kit', options: ['caddy-kit'] },
    minig: { name: 'Club brush', noun: 'club brush', options: ['minig-plastic'] },
    dart: { name: 'Speaker', noun: 'speaker', options: ['dart-2'] },
    'sound-stick': { name: 'Speaker', noun: 'speaker', options: ['sound-stick'] },
    // Build your own (the owner, 23 Nov; D-263): every hat and golf ball, the tumbler, the water bottle, both towels, the
    // caddy kit, and the new products: Pinned's four, Grooveit's three and the caddy straps (no logo: its step has no
    // design, only its count). Not the coolers (hidden, D-253, D-259) and not polos (priced by quote on their own page).
    // Each product it picks is its own step, in this order.
    hats: { name: 'Hat', noun: 'hat', kind: 'hat', options: ['the-origin', 'the-local', 'the-axis', 'the-performance-dad'] },
    balls: { name: 'Golf balls', noun: 'golf balls', kind: 'ball', options: ['pro-v1', 'trufeel', 'chrome-soft', 'supersoft'] },
    magna: { name: 'MagnaTowel', noun: 'towel', options: ['magna'] },
    'caddy-towel': { name: 'Caddy towel', noun: 'caddy towel', options: ['caddy-towel'] },
    tumbler: { name: 'Tumbler', noun: 'tumbler', options: ['tumbler'] },
    bottle: { name: 'Water bottle', noun: 'water bottle', options: ['bottle'] },
    'prism-plus': { name: 'Rangefinder', noun: 'rangefinder', options: ['prism-plus'] },
    'sound-stick-pro': { name: 'Sound Stick Pro', noun: 'speaker', options: ['sound-stick-pro'] },
    'own-sound-stick': { name: 'Sound Stick', noun: 'speaker', options: ['sound-stick'] },
    'own-dart': { name: 'Dart 2.0', noun: 'speaker', options: ['dart-2'] },
    'grooveit-brush': { name: 'Grooveit Brush', noun: 'club brush', options: ['grooveit-brush'] },
    'own-minig': { name: 'miniG, plastic', noun: 'club brush', options: ['minig-plastic'] },
    'minig-aluminum': { name: 'miniG, aluminum', noun: 'club brush', options: ['minig-aluminum'] },
    'caddy-straps': { name: 'Caddy straps', noun: 'caddy straps', options: ['caddy-straps'] }
  };
  var OWN = ['hats', 'balls', 'magna', 'caddy-towel', 'tumbler', 'bottle', 'caddy', 'prism-plus', 'sound-stick-pro', 'own-sound-stick', 'own-dart',
    'grooveit-brush', 'own-minig', 'minig-aluminum', 'caddy-straps'];
  // Each product: its name, its page (as Shop all links it; a pack's tumbler opens at its size), its picture and the cart
  // line that prices it. The new products' pictures are their Shop all tiles' (img/gear-*); the caddy straps have none yet.
  var OPTIONS = {
    'the-origin': { name: 'The Origin', kind: 'Structured 5-panel rope hat', page: 'hat.html?style=the-origin', line: { product: 'hat', style: 'the-origin' }, img: 'img/pack-hat.webp' },
    'the-local': { name: 'The Local', kind: 'Unstructured 5-panel rope hat', page: 'hat.html?style=the-local', line: { product: 'hat', style: 'the-local' }, img: 'img/hat-local-001.webp' },
    'the-axis': { name: 'The Axis', kind: 'Structured 6-panel hat', page: 'hat.html?style=the-axis', line: { product: 'hat', style: 'the-axis' }, img: 'img/hat-axis-001.webp' },
    'the-performance-dad': { name: 'The Performance Dad', kind: 'Unstructured low-profile hat', page: 'hat.html?style=the-performance-dad', line: { product: 'hat', style: 'the-performance-dad' }, img: 'img/hat-dad-001.webp' },
    'pro-v1': { name: 'Titleist Pro V1', kind: 'Titleist', page: './?ball=pro-v1&tab=logo', line: { product: 'ball', ball: 'pro-v1' }, img: '../shared/ball-titleist.webp' },
    trufeel: { name: 'Titleist TruFeel', kind: 'Titleist', page: './?ball=trufeel&tab=logo', line: { product: 'ball', ball: 'trufeel' }, img: '../shared/ball-trufeel.webp' },
    'chrome-soft': { name: 'Callaway Chrome Soft', kind: 'Callaway', page: './?ball=chrome-soft&tab=logo', line: { product: 'ball', ball: 'chrome-soft' }, img: '../shared/ball-callaway.webp' },
    supersoft: { name: 'Callaway Supersoft', kind: 'Callaway', page: './?ball=supersoft&tab=logo', line: { product: 'ball', ball: 'supersoft' }, img: '../shared/ball-supersoft.webp' },
    magna: { name: 'MagnaTowel', kind: 'Brawn & Fox golf towel', page: 'towel.html', line: { product: 'towel' }, img: 'img/towel-bf-white-tile.webp' },
    'caddy-towel': { name: 'Caddy towel', kind: 'Brawn & Fox, white with a stripe', page: 'towel.html?towel=caddy', line: { product: 'caddy-towel' }, img: 'img/towel-caddy-black-stripe-tile.webp' },
    tumbler: { name: 'Tumbler', kind: 'Brawn & Fox, printed in full color', page: 'accessory.html?brand=brawn-and-fox', line: { product: 'tumbler', brand: 'brawn-and-fox' }, img: 'img/tumbler-brawn-and-fox-white-tile.webp' },
    'tumbler-20': { name: '20 oz tumbler', kind: 'Brawn & Fox, printed in full color', page: 'accessory.html?brand=brawn-and-fox&size=20oz', line: { product: 'tumbler', brand: 'brawn-and-fox', size: '20oz' }, img: 'img/tumbler-brawn-and-fox-white-tile.webp' },
    'tumbler-30': { name: '30 oz tumbler', kind: 'Brawn & Fox, printed in full color', page: 'accessory.html?brand=brawn-and-fox&size=30oz', line: { product: 'tumbler', brand: 'brawn-and-fox', size: '30oz' }, img: 'img/tumbler-brawn-and-fox-30oz-white-tile.webp' },
    bottle: { name: '20 oz water bottle', kind: 'Brawn & Fox, printed in full color', page: 'accessory.html?brand=brawn-and-fox-bottle', line: { product: 'tumbler', brand: 'brawn-and-fox-bottle' }, img: 'img/bottle-brawn-and-fox-white-tile.webp' },
    'caddy-kit': { name: 'Caddy kit', kind: 'Brawn & Fox hard zip case', page: 'caddy.html', line: { product: 'caddy-kit' }, img: 'img/caddy-bf-white-tile.webp' },
    'prism-plus': { name: 'Pinned Prism+ rangefinder', kind: 'Pinned', page: 'gear.html?item=prism-plus', line: { product: 'prism-plus' }, img: 'img/gear-prism-plus-black-thumb.webp' },
    'sound-stick-pro': { name: 'Pinned Sound Stick Pro', kind: 'Pinned speaker', page: 'gear.html?item=sound-stick-pro', line: { product: 'sound-stick-pro' }, img: 'img/gear-sound-stick-pro-black-thumb.webp' },
    'sound-stick': { name: 'Pinned Sound Stick', kind: 'Pinned speaker', page: 'gear.html?item=sound-stick', line: { product: 'sound-stick' }, img: 'img/gear-sound-stick-black-front-thumb.webp' },
    'dart-2': { name: 'Pinned Dart 2.0', kind: 'Pinned speaker', page: 'gear.html?item=dart-2', line: { product: 'dart-2' }, img: 'img/gear-dart-2-black-thumb.webp' },
    'grooveit-brush': { name: 'Grooveit Brush', kind: 'Golf club brush', page: 'gear.html?item=grooveit-brush', line: { product: 'grooveit-brush' }, img: 'img/gear-grooveit-brush-black-thumb.webp' },
    'minig-plastic': { name: 'Grooveit miniG, plastic', kind: 'Club brush', page: 'gear.html?item=minig-plastic', line: { product: 'minig-plastic' }, img: 'img/gear-minig-black-thumb.webp' },
    'minig-aluminum': { name: 'Grooveit miniG, aluminum', kind: 'Club brush', page: 'gear.html?item=minig-aluminum', line: { product: 'minig-aluminum' }, img: 'img/gear-minig-black-thumb.webp' },
    'caddy-straps': { name: 'Caddy straps', kind: 'Brawn & Fox, a pack of 3, no logo', page: 'straps.html', line: { product: 'caddy-straps' }, img: '', plain: true }
  };

  // ---- The pack in progress (sessionStorage, like the cart) ----
  // A pack saved before the eight packs (or with a product no longer offered) is dropped: the page starts afresh.
  function valid(s) {
    return !!s && s.v === VERSION && !!PACKS[s.pack] && Array.isArray(s.steps) &&
      s.steps.every(function (st) { return GROUPS[st.id] && GROUPS[st.id].options.indexOf(st.pick) >= 0; });
  }
  function read() { try { var s = JSON.parse(sessionStorage.getItem(KEY)); return valid(s) ? s : null; } catch (e) { return null; } }
  // A full store drops what it can rebuild: stitch files first, then the pictures (the summary falls back to the product's).
  function write(s) {
    var tries = [function (x) { return x; },
      function (x) { x.steps.forEach(function (st) { if (st.design) delete st.design.stitch; }); return x; },
      function (x) { x.steps.forEach(function (st) { if (st.design) { st.design.preview = null; st.design.noPreview = true; } }); return x; }];
    for (var i = 0; i < tries.length; i++) {
      s = tries[i](s);
      try { sessionStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { /* full: try smaller */ }
    }
    return false;
  }
  function clampPlayers(n) { n = parseInt(n, 10); return isFinite(n) ? Math.max(MIN, Math.min(9999, n)) : 72; }
  function stepFor(gid) { var g = GROUPS[gid]; return { id: gid, name: g.name, noun: g.noun, kind: g.kind || '', options: g.options.slice(), pick: g.options[0], colorway: '001', design: null }; }
  // A fresh pack: the logo from a pack already in progress carries over, its designs don't.
  function start(packId, players, ownPicks) {
    var p = PACKS[packId] ? packId : 'member', old = read();
    var groups = PACKS[p].own ? OWN.filter(function (g) { return (ownPicks || []).indexOf(g) >= 0; }) : PACKS[p].groups;
    // `key` tells this pack's lines apart in the cart (cart.js), so the same pack added twice stays two packs.
    var s = { v: VERSION, key: 'PK' + Date.now().toString(36), pack: p, players: clampPlayers(players), logo: old && old.logo || null, steps: groups.map(stepFor) };
    write(s); return s;
  }
  function setOwnPicks(s, picks) {
    var keep = {}; s.steps.forEach(function (st) { keep[st.id] = st; });
    s.steps = OWN.filter(function (g) { return picks.indexOf(g) >= 0; }).map(function (g) { return keep[g] || stepFor(g); });
    return s;
  }

  // ---- Prices (D-262: a pack's own price; build-your-own at cart.js's, D-181; no pack discount, only the whole-order one, D-202) ----
  function C() { return window.HonorsCart; }
  // A designed step is priced as its cart line would be (a hat's extra spots, a tumbler's second side); otherwise its pick.
  function lineOf(st) { return st.design ? Object.assign({}, st.design) : Object.assign({}, OPTIONS[st.pick].line); }
  function unit(st) { return C() ? C().unitPrice(lineOf(st)) : 0; }
  // A step's extras, per player: what its design adds to its product's price (cart.js's extraOf), 0 before it's designed.
  function extra(st) { return st.design && C() && C().extraOf ? C().extraOf(lineOf(st)) : 0; }
  function extras(s) { return s.steps.reduce(function (sum, st) { return sum + extra(st); }, 0); }
  function fixed(s) { return !PACKS[s.pack].own; }
  // A pack's price per player and its extras; build your own adds up its products.
  function perPlayer(s) { return fixed(s) ? PACKS[s.pack].price + extras(s) : s.steps.reduce(function (sum, st) { return sum + unit(st); }, 0); }
  function totals(s) {
    var each = perPlayer(s), all = each * s.players, level = C() && C().discountFor(all), off = level ? Math.round(all * level.pct) / 100 : 0;
    return { each: each, price: fixed(s) ? PACKS[s.pack].price : each, extra: fixed(s) ? extras(s) : 0, all: all, level: level, off: off, total: all - off };
  }
  function money(n) { return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: n % 1 ? 2 : 0 }); }
  function cents(n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function ballPick(st) { return OPTIONS[st.pick].line.product === 'ball'; }

  // ---- The screens, in order: the start (logo), then per step its chooser (when it has a choice) and its page ----
  function hrefOf(s, sc) {
    if (sc.kind === 'intro') return 'pack.html?step=0';
    if (sc.kind === 'choose') return 'pack.html?step=' + (sc.i + 1);
    if (sc.kind === 'summary') return 'pack.html?step=done';
    return designerHref(s, sc.i);
  }
  function screens(s) {
    var out = [{ kind: 'intro' }];
    s.steps.forEach(function (st, i) { if (st.options.length > 1) out.push({ kind: 'choose', i: i }); out.push({ kind: 'design', i: i }); });
    out.push({ kind: 'summary' });
    return out;
  }
  function screenIndex(s, kind, i) {
    var list = screens(s);
    for (var k = 0; k < list.length; k++) if (list[k].kind === kind && (i === undefined || list[k].i === i)) return k;
    return 0;
  }
  function prevHref(s, kind, i) { var list = screens(s), k = screenIndex(s, kind, i); return k > 0 ? hrefOf(s, list[k - 1]) : 'packs.html'; }
  // A step's own page: its product as Shop all links it, its colorway, its design (reopened from the recent designs,
  // designer.js) and the step. ?edit=1 comes from the summary's "Edit design": its Next goes back to the summary.
  function designerHref(s, i, edit) {
    var st = s.steps[i], url = OPTIONS[st.pick].page, add = [];
    if (OPTIONS[st.pick].line.product === 'hat') add.push('colorway=' + encodeURIComponent(st.colorway || '001'));
    if (st.design && st.design.code) add.push('design=' + encodeURIComponent(st.design.code));
    add.push('pack=' + (i + 1));
    if (edit) add.push('edit=1');
    return url + (url.indexOf('?') < 0 ? '?' : '&') + add.join('&');
  }
  function nextHref(s, i, edit) { return edit || i + 1 >= s.steps.length ? 'pack.html?step=done' : hrefOf(s, s.steps[i + 1].options.length > 1 ? { kind: 'choose', i: i + 1 } : { kind: 'design', i: i + 1 }); }

  // ---- The pack bar: the pack, where the buyer is, the steps (done ones show what was designed), the price, Back ----
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var CHECK = '<svg class="pk-check" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-5"/></svg>';
  function doneImg(st) { return st.design && st.design.preview ? st.design.preview : OPTIONS[st.pick].img; }
  // where: { kind: 'intro' | 'choose' | 'design' | 'summary', i }
  function barHtml(s, where) {
    var n = s.steps.length, cur = where.kind === 'choose' || where.kind === 'design' ? where.i : -1;
    var line = where.kind === 'intro' ? 'Your logo first, then ' + (n ? n + (n === 1 ? ' product' : ' products') : 'your products')
      : where.kind === 'summary' ? (n === 1 ? 'Your product is designed' : 'All ' + n + ' products designed')
      : 'Step ' + (cur + 1) + ' of ' + n + ': ' + s.steps[cur].noun;
    var trail = s.steps.map(function (st, i) {
      var done = !!st.design && i !== cur, label = '<span class="pk-step-name">' + esc(st.name) + '</span>';
      if (i === cur) return '<li class="is-current" aria-current="step"><span class="pk-chip"><span class="pk-dot">' + (i + 1) + '</span>' + label + '</span></li>';
      if (done) return '<li class="is-done"><a class="pk-chip" href="' + esc(designerHref(s, i)) + '" aria-label="' + esc(st.name) + ', designed: open it"><span class="pk-dot"><img src="' + esc(doneImg(st)) + '" alt="">' + CHECK + '</span>' + label + '</a></li>';
      return '<li><span class="pk-chip"><span class="pk-dot">' + (i + 1) + '</span>' + label + '</span></li>';
    }).join('');
    return '<div class="pk-bar-in">' +
      '<p class="pk-where"><strong class="pk-name">' + esc(PACKS[s.pack].name) + '</strong><span class="pk-at" data-pk-at>' + esc(line) + '</span></p>' +
      '<ol class="pk-trail" aria-label="Steps in your pack">' + trail + '</ol>' +
      '<div class="pk-side">' + (n ? '<p class="pk-price"><span><strong data-pk-each>' + money(perPlayer(s)) + '</strong> per player</span><span class="pk-players-n">' + s.players + ' players</span></p>' : '') +
      '<a class="btn btn-ghost pk-back" href="' + esc(prevHref(s, where.kind, where.i)) + '" data-pk-back>Back</a></div></div>';
  }

  // ---- The logo: kept as a data URL; a big picture is shrunk to 1024 px (as designer.js keeps recent logos) ----
  function readAsData(blob, done) { var r = new FileReader(); r.onload = function () { done(String(r.result)); }; r.onerror = function () { done(null); }; r.readAsDataURL(blob); }
  function keepableLogo(blob, name, done) {
    readAsData(blob, function (data) {
      if (!data) return done(null);
      if (data.length <= MAX_LOGO || /svg/.test(blob.type)) return done(data.length <= MAX_LOGO * 2 ? { name: name, data: data } : null);
      var img = new Image();
      img.onload = function () {
        var k = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var small = c.toDataURL('image/png');
        done(small.length <= MAX_LOGO ? { name: name, data: small } : null);
      };
      img.onerror = function () { done(null); };
      img.src = data;
    });
  }
  function dataToFile(logo) {
    var m = /^data:([^;,]+)?(;base64)?,(.*)$/.exec(logo.data || '');
    if (!m) return null;
    var bytes = m[2] ? atob(m[3]) : decodeURIComponent(m[3]), buf = new Uint8Array(bytes.length);
    for (var i = 0; i < bytes.length; i++) buf[i] = bytes.charCodeAt(i) & 255;
    return new File([buf], logo.name || 'logo.png', { type: m[1] || 'image/png' });
  }

  window.HonorsPack = { KEY: KEY, MIN: MIN, PACKS: PACKS, GROUPS: GROUPS, OPTIONS: OPTIONS, OWN: OWN, read: read, write: write, start: start,
    setOwnPicks: setOwnPicks, clampPlayers: clampPlayers, lineOf: lineOf, unit: unit, perPlayer: perPlayer, totals: totals, money: money, cents: cents,
    screens: screens, hrefOf: hrefOf, prevHref: prevHref, designerHref: designerHref, nextHref: nextHref, barHtml: barHtml, esc: esc,
    keepableLogo: keepableLogo, ballPick: ballPick, extra: extra, fixed: fixed,
    // A pack's price per player before its designs exist (the pack cards): its own price (D-262).
    defaultEach: function (packId) { return PACKS[packId].price || 0; } };

  // ---- Pack mode on a product page ----
  var q = new URLSearchParams(location.search), n = parseInt(q.get('pack'), 10), s = read();
  var addBtn = document.getElementById('add-to-cart');
  if (!addBtn || !s || !(n >= 1) || !s.steps[n - 1]) return;          // not a pack step: the page as it always is
  var i = n - 1, st = s.steps[i], page = OPTIONS[st.pick].page.split('?')[0].replace(/^\.\//, '');
  var here = location.pathname.split('/').pop();
  if ((page || 'index.html') !== (here || 'index.html')) return;      // a pack link to another product's page: leave it be
  var edit = q.get('edit') === '1';
  // Embedded (the one-page pack, pack.html, task 27.1 third try): the page runs inside the pack page's frame, without the
  // store's header, footer, breadcrumb or review bar and without the pack bar (the pack page's step list replaces it);
  // Next hands the design to the pack page instead of opening the next page.
  var embed = q.get('embed') === '1' && window.parent !== window;

  // Before designer.js reads them: every product is ordered one per player (golf balls: a dozen per player), and the
  // button that adds to the cart moves the pack on instead (designer.js keeps this label for Try again).
  var P = window.HonorsProduct || (window.HonorsProduct = {});
  if (P.state) P.state.qty = s.players; else P.state = { qty: s.players };
  addBtn.textContent = edit || i + 1 >= s.steps.length ? 'See your pack' : 'Next: ' + s.steps[i + 1].noun;
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '../shared/pack-flow.css'; document.head.appendChild(css);
  document.body.classList.add('in-pack');
  if (embed) document.body.classList.add('in-embed');
  function tell(what, more) { try { window.parent.postMessage(Object.assign({ honorsPack: what, step: i, edit: edit }, more || {}), location.origin); } catch (err) { /* no parent */ } }

  // The design the button hands over is kept for the pack; cart.js (listening on document) never sees it, and the
  // designer reads the cancelled event as taken (no toast). An uploaded logo is a blob: URL that dies with the page, so
  // it's kept as data first.
  window.addEventListener('honors:add-to-cart', function (e) {
    e.preventDefault(); e.stopPropagation();
    var d = JSON.parse(JSON.stringify(e.detail.design || {}));
    function save(logoData) {
      if (logoData !== undefined && d.logo) d.logo.url = logoData;
      var now = read() || s;
      if (!now.steps[i]) return;
      now.steps[i].design = d;
      if (d.colorway) now.steps[i].colorway = d.colorway;
      write(now);
      if (embed) return tell('done');
      location.href = nextHref(now, i, edit);
    }
    var url = d.logo && d.logo.url;
    if (!url || !/^blob:/.test(url)) return save();
    if (s.logo && d.logo.name === s.logo.name) return save(s.logo.data);
    fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
      keepableLogo(b, d.logo.name, function (kept) { save(kept ? kept.data : null); });
    }).catch(function () { save(null); });
  }, true);

  function afterLoad() {
    // The bar under the header, never over the product (not when embedded: the pack page shows the steps).
    var header = document.querySelector('header'), main = document.querySelector('main');
    if (!embed) {
      var bar = document.createElement('nav');
      bar.className = 'pk-bar'; bar.setAttribute('aria-label', 'Your pack');
      bar.innerHTML = barHtml(s, { kind: 'design', i: i });
      if (header && header.parentNode) header.parentNode.insertBefore(bar, header.nextSibling); else if (main) main.parentNode.insertBefore(bar, main);
    }
    // The quantity is the players count: the stepper gives way to a plain line (the caddy straps' page: #block-qty).
    var left = document.querySelector('#block-3 .qty-left, #block-qty .qty-left');
    if (left && window.HonorsCart) {
      var note = document.createElement('p'); note.className = 'pk-qty';
      var count = window.HonorsCart.countOf(s.players, OPTIONS[st.pick].line);
      note.innerHTML = '<strong>' + esc(count) + '</strong>, ' + (ballPick(st) ? 'a dozen' : 'one') + ' for each of your ' + s.players + ' players';
      left.appendChild(note);
    }
    // The logo the buyer added at the start (or this step's own, when a design is reopened) goes on through the page's
    // own upload field, so the page checks and draws it exactly as an upload.
    var logo = st.design && st.design.logo ? (st.design.logo.sample ? null : st.design.logo.url ? { name: st.design.logo.name, data: st.design.logo.url } : null) : s.logo;
    var input = document.getElementById('logo-file');
    if (logo && logo.data && input && typeof DataTransfer === 'function') {
      try {
        var file = dataToFile(logo), dt = new DataTransfer();
        if (file) { dt.items.add(file); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); }
      } catch (err) { /* the sample stays on */ }
    }
    if (fixed(s)) packPrice();
  }
  // One of the eight packs (D-262): the product's own price gives way to the pack's, per player, in the price line and in
  // the bottom bar; an extra the buyer adds here (the page's unit price going up: a hat's extra spot, a tumbler's second
  // side) shows as its own charge on top. The page's own price stays the one it works out (read from its unit price).
  function packPrice() {
    var C0 = window.HonorsCart, unitEl = document.querySelector('[data-out="unit-price"]'), line = unitEl && unitEl.closest('.unit-price');
    var sum = document.querySelector('.bar-summary'), pk = PACKS[s.pack];
    if (!C0 || !unitEl || !line) return;
    document.body.classList.add('in-pack-price');
    var base = C0.unitPrice(OPTIONS[st.pick].line), per = ballPick(st) ? ' a dozen' : ' a ' + st.noun;
    var mine = document.createElement('p'); mine.className = 'unit-price pk-unit';
    line.parentNode.insertBefore(mine, line.nextSibling);
    var bar = null;
    if (sum) { bar = document.createElement('div'); bar.className = 'bar-summary pk-bar-sum'; sum.parentNode.insertBefore(bar, sum); }
    function show() {
      var now = parseFloat((unitEl.textContent || '').replace(/[^0-9.]/g, '')), more = isFinite(now) ? Math.max(0, now - base) : 0;
      mine.innerHTML = '<span class="unit-price-value">$' + pk.price + '</span> <span class="unit-price-unit">per player for ' + esc(pk.name) + ', ' + (s.steps.length === 2 ? 'both' : 'all ' + s.steps.length) + ' products</span>' +
        (more ? '<span class="unit-price-note">Your extras here add $' + more + per + '.</span>' : '');
      var all = more + s.steps.reduce(function (t, x, k) { return k === i ? t : t + extra(x); }, 0);   // with the other products' extras
      if (bar) bar.innerHTML = '<span class="bar-total">' + money(pk.price + all) + ' per player</span><span class="bar-sub">' + esc(pk.name) + (all ? ', with ' + money(all) + ' of extras' : '') + ', for ' + s.players + ' players</span>';
    }
    new MutationObserver(show).observe(unitEl, { childList: true, characterData: true, subtree: true });
    show();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', afterLoad); else afterLoad();
  // Embedded: the pack page shows the frame once the page is drawn with its own styles (no flash of the store's header).
  if (embed) {
    var shown = false, ready = function () { if (shown) return; shown = true; tell('ready'); };
    var whenDrawn = function () { requestAnimationFrame(function () { requestAnimationFrame(ready); }); };
    css.addEventListener('load', function () { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', whenDrawn); else whenDrawn(); });
    setTimeout(ready, 4000);
  }
})();

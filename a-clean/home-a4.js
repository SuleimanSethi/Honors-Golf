// Home page refinement, agent 4 (task 43.1): Featured picks' counter, and Event packs in three variations with a
// preview of each pack.
//  - Featured picks: home-a-xb.js deals the shelf (random order, Shuffle, the arrows); this file keeps the counter
//    ("1–5 of 20") from the cards that are fully in view.
//  - Event packs: the eight packs as shared/pack-flow.js defines them (D-263; names, prices per player, what each holds,
//    the choices in each line), copied here because the home page doesn't load pack-flow.js. One wide studio set,
//    its pieces joining as the price grows; the pack's name, price, Preview and Build beside it (the owner's pick,
//    design 2). Round 3 (owner, 2026-12-01: the switcher "is not very prominent") gives three ways to step through the
//    eight packs: 1 the eight sets in small pictures under the stage; 2 large arrows on the set's edges naming the
//    packs either side; 3 a large pack number over an eight-step track. Arrow keys step in each. Round 4 adds
//    variation 4, a card per pack coming in from the right (home-r3.js): its sets are fixed (data-a4-fixed).
//    In every set each product carries a label, joined to it by a hairline. Preview opens a drawer with the pack's
//    products large, their choices, the price per player and the total for a field (with the order discount from
//    shared/cart.js when it applies), and Build, which opens pack.html as packs.html does.
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function $$(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function money(n) { return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: n % 1 ? 2 : 0 }); }

  // ---------- Featured picks: the counter ----------
  (function () {
    var feat = document.querySelector('.a4-feat'); if (!feat) return;
    var track = feat.querySelector('[data-feat-track]'), out = feat.querySelector('[data-a4-count]');
    if (!track || !out) return;
    var frame = 0;
    function count() {
      frame = 0;
      var items = $$('.b-feat-item', track), box = track.getBoundingClientRect(), seen = [];
      items.forEach(function (el, i) { var r = el.getBoundingClientRect(); if (r.left >= box.left - 2 && r.right - 20 <= box.right + 2) seen.push(i); });
      if (!seen.length) { out.textContent = items.length + ' picks'; return; }
      out.textContent = (seen[0] + 1) + '–' + (seen[seen.length - 1] + 1) + ' of ' + items.length;
    }
    function queue() { if (!frame) frame = requestAnimationFrame(count); }
    track.addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue, { passive: true });
    var shuffle = feat.querySelector('[data-feat-shuffle]');
    if (shuffle) shuffle.addEventListener('click', function () { setTimeout(queue, 520); setTimeout(queue, 1100); });
    addEventListener('load', queue);
    queue();
  })();

  // ---------- Event packs ----------
  var root = document.querySelector('[data-a4-packs]');
  if (!root) return;

  // The pictures: [file, width, height, pin x, pin y] (the pin: where a label's line meets the product, as fractions of
  // the picture: on the product near its top, clear of the logo). Pictures: img/home-a (look A), img/home-a4 (agent 4's,
  // tools/home-pictures-a4; a1-* are agent 1's caddy kits).
  var PIC = {
    hat: ['img/home-a/hat-white-green.webp', 1000, 695, 0.4, 0.2],
    'hat-local': ['img/home-a4/local-navy.webp', 567, 429, 0.5, 0.4],
    'hat-axis': ['img/home-a4/axis-stone.webp', 554, 463, 0.48, 0.3],
    trufeel: ['img/home-a4/ball-trufeel.webp', 895, 900, 0.5, 0.16],
    prov1: ['img/home-a/ball-titleist-yourlogo.webp', 900, 905, 0.5, 0.16],
    chrome: ['img/home-a/ball-callaway-yourlogo.webp', 900, 905, 0.5, 0.46],
    magna: ['img/home-a4/magna-camo.webp', 371, 1000, 0.5, 0.3],
    'caddy-towel': ['img/home-a4/caddy-towel-black.webp', 778, 940, 0.6, 0.6],
    t20: ['img/home-a/tumbler-white-yourlogo.webp', 479, 1009, 0.5, 0.22],
    t30: ['img/home-a/tumbler30-steel-yourlogo.webp', 692, 1433, 0.5, 0.2],
    caddy: ['img/home-a4/a1-caddy-white.webp', 459, 880, 0.5, 0.2],   // agent 1's, the logo on the lid
    minig: ['img/home-a4/minig-black.webp', 1082, 1000, 0.56, 0.62],
    dart: ['img/home-a4/dart-green.webp', 928, 1000, 0.3, 0.3],
    stick: ['img/home-a4/sound-stick-green.webp', 357, 1000, 0.5, 0.42]
  };

  // A pack's lines (pack-flow.js's groups): the set's picture and label, its kind (row: one place per kind in variation
  // 3's set), and the preview's words. Facts from shop.js, cart.js, accessory.js and gear.js; the choices are pack-flow.js's.
  var LINE = {
    hat: { row: 'hat', pic: 'hat', h: 42, z: 2, tag: ['The Origin', 'Your patch, stitched'],
      qty: '1 hat', how: 'A woven patch, or your logo embroidered on the front.',
      picks: [['The Origin', 'hat', 'Rope hat, 25 colorways'], ['The Local', 'hat-local', 'Rope hat, 4 colorways'], ['The Axis', 'hat-axis', '6-panel hat, 11 colorways']] },
    ball: { row: 'balls', pic: 'prov1', pic2: 'chrome', h: 16, z: 4, tag: ['A dozen balls', 'Pro V1 or Chrome Soft'],
      qty: '1 dozen golf balls', how: 'Your logo printed on every ball.',
      picks: [['Titleist Pro V1', 'prov1', 'White'], ['Callaway Chrome Soft', 'chrome', 'White']] },
    trufeel: { row: 'balls', pic: 'trufeel', pic2: 'trufeel', h: 16, z: 4, tag: ['A dozen TruFeel', 'Printed with your logo'],
      qty: '1 dozen golf balls', how: 'Your logo printed on every ball.',
      picks: [['Titleist TruFeel', 'trufeel', 'White']] },
    towel: { row: 'towel', pic: 'magna', h: 64, z: 1, hang: true, tag: ['MagnaTowel', 'Embroidered'],
      qty: '1 golf towel', how: 'Your logo embroidered.',
      picks: [['MagnaTowel', 'magna', '4 colors'], ['Caddy towel', 'caddy-towel', 'White, 2 stripe colors']] },
    'tumbler-20': { row: 'tumbler', pic: 't20', h: 50, z: 1, tag: ['20 oz tumbler', 'Printed in full color'],
      qty: '1 tumbler', how: 'Your logo printed in full color.',
      picks: [['Brawn & Fox, 20 oz', 't20', 'Steel, black or white']] },
    'tumbler-30': { row: 'tumbler', pic: 't30', h: 58, z: 1, tag: ['30 oz tumbler', 'Printed in full color'],
      qty: '1 tumbler', how: 'Your logo printed in full color.',
      picks: [['Brawn & Fox, 30 oz', 't30', 'Stainless steel']] },
    caddy: { row: 'caddy', pic: 'caddy', h: 54, z: 1, tag: ['Caddy kit', 'Hard zip case'],
      qty: '1 caddy kit', how: 'A hard zip case with a glove holder, printed with your logo.',
      picks: [['Brawn & Fox caddy kit', 'caddy', '4 colors']] },
    minig: { row: 'brush', pic: 'minig', h: 30, z: 3, tag: ['miniG brush', 'Clips to the bag'],
      qty: '1 club brush', how: 'Your logo printed on the badge on its handle.',
      picks: [['Grooveit miniG, plastic', 'minig', 'Black']] },
    dart: { row: 'speaker', pic: 'dart', h: 30, z: 3, tag: ['Dart 2.0 speaker', 'Printed with your logo'],
      qty: '1 speaker', how: 'Your logo printed in the middle of the front.',
      picks: [['Pinned Dart 2.0', 'dart', '6 colors']] },
    'sound-stick': { row: 'speaker', pic: 'stick', h: 56, z: 1, tag: ['Sound Stick', 'Printed with your logo'],
      qty: '1 speaker', how: 'Your logo printed across the top, above its buttons.',
      picks: [['Pinned Sound Stick', 'stick', '6 colors']] }
  };
  // The eight packs (pack-flow.js PACKS, D-263; the lines under each name are packs.html's).
  var PACKS = [
    { id: 'first-tee', name: 'The First Tee', price: 50, line: 'Golf balls and a tumbler for every player.', lines: ['trufeel', 'tumbler-20'] },
    { id: 'turn', name: 'The Turn', price: 75, line: 'A hat, golf balls and a towel for every player.', lines: ['hat', 'trufeel', 'towel'] },
    { id: 'looper', name: 'The Looper', price: 100, line: 'The Turn, with a caddy kit.', lines: ['hat', 'trufeel', 'towel', 'caddy'] },
    { id: 'member', name: 'The Member', price: 125, line: 'A hat, golf balls, a towel and a big tumbler for every player.', lines: ['hat', 'ball', 'towel', 'tumbler-30'] },
    { id: 'honor', name: 'The Honor', price: 150, line: 'The Member, with a club brush.', lines: ['hat', 'ball', 'towel', 'tumbler-30', 'minig'] },
    { id: 'founder', name: 'The Founder', price: 175, line: 'A hat, golf balls, a speaker and a caddy kit for every player.', lines: ['hat', 'ball', 'dart', 'caddy'] },
    { id: 'clubhouse', name: 'The Clubhouse', price: 200, line: 'A hat, golf balls, a bigger speaker and a caddy kit.', lines: ['hat', 'trufeel', 'sound-stick', 'caddy'] },
    { id: 'eagle', name: 'The Eagle', price: 250, line: 'Everything a player carries, with your logo on each piece.', lines: ['hat', 'ball', 'towel', 'sound-stick', 'caddy'] }
  ];
  var BY = {}; PACKS.forEach(function (p, i) { p.i = i; BY[p.id] = p; });
  // The set keeps one place per kind of product (in % of its width).
  var SLOT = { towel: 9, hat: 24, balls: 37, tumbler: 49, speaker: 60, caddy: 71, brush: 83 };
  var FIELDS = [24, 72, 144];
  var state = { pack: 'honor', players: 72 };

  function discountFor(all) {
    var C = window.HonorsCart;
    if (C && C.discountFor) return C.discountFor(all);
    var d = null; [{ from: 2500, pct: 2.5 }, { from: 5000, pct: 5 }, { from: 10000, pct: 7.5 }].forEach(function (x) { if (all >= x.from) d = x; });
    return d;
  }
  function fieldText(p, n) {   // packs.js's wording
    var all = p.price * n, level = discountFor(all);
    return n + ' players: ' + (level ? money(all - Math.round(all * level.pct) / 100) + ' in all, after the ' + level.pct + '% order discount' : money(all) + ' in all');
  }
  function buildHref(p, n) { return 'pack.html?pack=' + p.id + '&players=' + (n || state.players); }
  function pieces(p) { return p.lines.length + ' pieces'; }

  // ---------- a studio set: products standing on the floor, each joined to its label ----------
  // items: [{ line, x (%), b (%), h (%) }]; the labels sit on a rail above the set, or below it for the short pieces,
  // spread so they never overlap, each joined to its product's pin by a hairline.
  function productHtml(key, x, b, h, z, extra) {
    var P = PIC[key];
    return '<span class="a4-p' + (extra || '') + '" data-pic="' + key + '" style="--x:' + x + '%;--b:' + b + '%;--h:' + h + '%;--ar:' + P[1] + '/' + P[2] + ';--z:' + z + '">' +
      '<img src="' + P[0] + '" alt="" width="' + P[1] + '" height="' + P[2] + '" decoding="async"></span>';
  }
  function lineItemHtml(id, x, b, extra, k) {   // k: a size for the pieces (a fixed set with few pieces shows them larger)
    var L = LINE[id], out = ''; k = k || 1;
    if (L.pic2) out += productHtml(L.pic2, x - 4.2 * k, b, (L.h * 0.84 * k).toFixed(1), L.z - 1, ' is-ball is-second' + (extra || ''));
    out += productHtml(L.pic, x, b, +(L.h * k).toFixed(1), L.z, (L.row === 'balls' ? ' is-ball' : '') + (L.hang ? ' is-hang' : '') + (extra || ''));
    return out;
  }
  function tagsFor(set, items) {
    var floor = set.querySelector('.a4-floor');
    var old = floor.querySelector('.a4-ann'); if (old) old.remove();
    var ann = document.createElement('div'); ann.className = 'a4-ann'; if (set.closest('button')) ann.setAttribute('aria-hidden', 'true');
    ann.innerHTML = '<svg class="a4-lines" aria-hidden="true"></svg>' + items.map(function (it, k) {
      var L = LINE[it.line];
      return '<span class="a4-tag" data-k="' + k + '" style="--d:' + (k * 70 + 180) + 'ms">' + esc(L.tag[0]) + '<small>' + esc(L.tag[1]) + '</small></span>';
    }).join('');
    floor.appendChild(ann);
    layoutTags(set, items);
  }
  function layoutTags(set, items) {
    var floor = set.querySelector('.a4-floor'), ann = floor.querySelector('.a4-ann');
    if (!ann || !floor.offsetWidth) return;
    var W = floor.offsetWidth, H = floor.offsetHeight, lo = (parseFloat(set.getAttribute('data-lo')) || 0) / 100 * W,
      hi = set.hasAttribute('data-hi') ? parseFloat(set.getAttribute('data-hi')) / 100 * W : W - 14;
    var pins = items.map(function (it) {
      var L = LINE[it.line], P = PIC[L.pic], h = it.h / 100 * H, w = h * P[1] / P[2];
      return { x: it.x / 100 * W + (P[3] - 0.5) * w, y: H - it.b / 100 * H - h + P[4] * h, top: H - it.b / 100 * H - h };
    });
    var tags = $$('.a4-tag', ann), gap = 10, low = H * 0.6;
    // labels go above the set, unless the piece is short (balls, a brush): then below the floor
    var rails = { up: [], down: [] };
    pins.forEach(function (p, k) { rails[p.y > low ? 'down' : 'up'].push(k); });
    // a rail too full for one line of labels takes two, alternating
    var room = hi - lo;
    Object.keys(rails).forEach(function (r) {
      var all = rails[r].sort(function (a, b) { return pins[a].x - pins[b].x; });
      var need = all.reduce(function (sum, k) { return sum + tags[k].offsetWidth + gap; }, 0);
      var levels = need > room && all.length > 1 ? [all.filter(function (k, i) { return i % 2 === 0; }), all.filter(function (k, i) { return i % 2 === 1; })] : [all];
      levels.forEach(function (ks, lv) {
        var w = ks.map(function (k) { return tags[k].offsetWidth; });
        var left = ks.map(function (k, i) { return Math.max(lo, Math.min(hi - w[i], pins[k].x - w[i] / 2)); });
        for (var i = 1; i < ks.length; i++) left[i] = Math.max(left[i], left[i - 1] + w[i - 1] + gap);   // push right
        if (ks.length && left[ks.length - 1] + w[ks.length - 1] > hi) {                                   // then back left
          left[ks.length - 1] = hi - w[ks.length - 1];
          for (var j = ks.length - 2; j >= 0; j--) left[j] = Math.min(left[j], left[j + 1] - w[j] - gap);
        }
        ks.forEach(function (k, i) {
          var t = tags[k], th = t.offsetHeight, step = (th + 8) * lv, y;
          if (r === 'up') y = Math.max(8, Math.min(pins[k].top - th - 22, H * 0.06)) + step;
          else y = H - th - 8 - step;
          t.style.left = left[i] + 'px'; t.style.top = y + 'px';
          pins[k].tx = left[i] + w[i] / 2; pins[k].ty = r === 'up' ? y + th : y;
        });
      });
    });
    var svg = ann.querySelector('svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.innerHTML = pins.map(function (p, k) {
      return '<g style="--d:' + (k * 70 + 120) + 'ms"><path d="M' + p.tx.toFixed(1) + ' ' + p.ty.toFixed(1) + ' L' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + '"/>' +
        '<circle class="a4-pin-ring" cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4.5"/><circle class="a4-pin" cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="2.4"/></g>';
    }).join('');
  }

  // ---------- the set: one place per kind of product, so a piece stays put as the packs grow round it ----------
  // Each variation has its own set (the same pack in each); a piece the last pack didn't have is set down as it joins.
  // A set with data-a4-fixed always shows that one pack (round 4's cards, home-r3.js); the others follow the pack on show.
  var sets = $$('[data-a4-set]', root).map(function (el) { return { el: el, items: [], fixed: el.getAttribute('data-a4-fixed') }; });
  // A set may draw its places across a narrower span (data-span="from to", in %), to keep its edges free.
  function slotOf(id) { return SLOT[LINE[id].row]; }
  var SPAN = [SLOT.towel, SLOT.brush];
  function spanned(x, span) { return span ? span[0] + (x - SPAN[0]) * (span[1] - span[0]) / (SPAN[1] - SPAN[0]) : x; }
  function drawSet(S, animate) {
    var p = BY[S.fixed] || BY[state.pack], floor = S.el.querySelector('.a4-floor');
    var prev = floor.getAttribute('data-pack'), had = prev ? BY[prev].lines : [];
    var span = S.el.hasAttribute('data-span') ? S.el.getAttribute('data-span').split(' ').map(Number) : null;
    var xs = p.lines.map(function (id) { return spanned(slotOf(id), span); }), size = 1;
    if (S.fixed) {   // a card's own set: its pieces kept in order but centred, and larger when there are few
      size = { 2: 1.3, 3: 1.16, 4: 1.05 }[p.lines.length] || 1;
      var mid = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2, c = span ? (span[0] + span[1]) / 2 : 50;
      xs = xs.map(function (x) { return c + (x - mid) * size; });
    }
    S.items = p.lines.map(function (id, j) { return { line: id, x: xs[j], b: 20, h: LINE[id].h * 1.02 * size }; });
    floor.innerHTML = S.items.map(function (it, k) {
      var joins = animate && had.indexOf(it.line) < 0;
      return lineItemHtml(it.line, it.x, it.b, (joins ? ' is-new' : '') + '" data-k="' + k, size);
    }).join('');
    floor.setAttribute('data-pack', p.id);
    $$('.a4-p.is-new', floor).forEach(function (el, k) { el.style.setProperty('--d', (k * 90) + 'ms'); });
    tagsFor(S.el, S.items);
  }

  // ---------- the pack on show: the sets, the words beside them and each chooser ----------
  function show(id, animate) {
    if (!BY[id]) return;
    var changed = id !== state.pack; state.pack = id;
    var p = BY[id];
    $$('[data-a4-info]', root).forEach(function (box) {
      var set = function (sel, text) { var el = box.querySelector(sel); if (el) el.textContent = text; };
      set('[data-a4-name]', p.name);
      set('[data-a4-price]', money(p.price));
      set('[data-a4-field]', fieldText(p, state.players));
      set('[data-a4-at]', 'Pack ' + (p.i + 1) + ' of ' + PACKS.length);
      var b = box.querySelector('[data-a4-build]'); b.href = buildHref(p); b.textContent = 'Build ' + p.name;
    });
    var before = PACKS[(p.i + PACKS.length - 1) % PACKS.length], after = PACKS[(p.i + 1) % PACKS.length];
    var text = function (sel, t) { $$(sel, root).forEach(function (el) { el.textContent = t; }); };
    text('[data-a4-prev-name]', before.name); text('[data-a4-prev-price]', money(before.price));
    text('[data-a4-next-name]', after.name); text('[data-a4-next-price]', money(after.price));
    $$('[data-a4-num]', root).forEach(function (el) {   // the large number turns over to the new one
      var was = Number(el.textContent);
      el.textContent = p.i + 1;
      if (was !== p.i + 1 && animate && !reduce.matches) {
        el.style.setProperty('--from', was > p.i + 1 ? '-1' : '1');
        el.classList.remove('is-turning'); void el.offsetWidth; el.classList.add('is-turning');
      }
    });
    $$('[data-a4-choose] [data-pack]', root).forEach(function (t) {
      var on = t.getAttribute('data-pack') === id;
      t.setAttribute('aria-pressed', String(on)); t.tabIndex = on ? 0 : -1;
    });
    $$('[data-a4-dir]', root).forEach(function (b) {
      var up = Number(b.getAttribute('data-a4-dir')) > 0, n = up ? after : before;
      b.setAttribute('aria-label', (up ? 'Next pack: ' : 'Previous pack: ') + n.name + ', ' + money(n.price) + ' per player');
    });
    sets.forEach(function (S) {
      if (S.fixed && S.items.length) return;   // a fixed set is drawn once
      drawSet(S, !S.fixed && animate && changed && !reduce.matches);
    });
    root.dispatchEvent(new CustomEvent('a4:show', { detail: { pack: id, players: state.players } }));
  }

  // ---------- the eight sets in small pictures (variation 1): each pack's pieces in their places, no labels ----------
  $$('[data-a4-mini]', root).forEach(function (box) {
    var p = BY[box.getAttribute('data-a4-mini')]; if (!p) return;
    box.innerHTML = '<span class="r3-mini-floor">' + p.lines.map(function (id) {
      return lineItemHtml(id, spanned(slotOf(id), [16, 82]), 11);
    }).join('') + '</span>';
  });

  // choosing: a click on a pack (a picture, a mark on the track) or on an arrow; the arrow keys along the pictures and
  // the track (the focus moves with the pack), and on the arrows (the focus stays on the arrow)
  root.addEventListener('click', function (e) {
    var t = e.target.closest('[data-a4-choose] [data-pack]'); if (t) { show(t.getAttribute('data-pack'), true); return; }
    var d = e.target.closest('[data-a4-dir]');
    if (d) show(PACKS[(BY[state.pack].i + Number(d.getAttribute('data-a4-dir')) + PACKS.length) % PACKS.length].id, true);
  });
  $$('[data-a4-choose]', root).forEach(function (box) {
    box.addEventListener('keydown', function (e) {
      var list = $$('[data-pack]', box), i = list.indexOf(document.activeElement); if (i < 0) return;
      var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key], n;
      if (k) n = (i + k + list.length) % list.length; else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = list.length - 1; else return;
      e.preventDefault(); list[n].focus(); show(list[n].getAttribute('data-pack'), true);
    });
  });
  root.addEventListener('keydown', function (e) {
    if (!e.target.closest || !e.target.closest('[data-a4-dir]')) return;
    var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return;
    e.preventDefault(); show(PACKS[(BY[state.pack].i + k + PACKS.length) % PACKS.length].id, true);
  });

  // ---------- Preview: the pack in detail ----------
  var pv = root.querySelector('[data-a4-pv]'), pvPack = state.pack;
  function pvDraw() {
    var p = BY[pvPack], prev = PACKS[(p.i + PACKS.length - 1) % PACKS.length], next = PACKS[(p.i + 1) % PACKS.length];
    pv.querySelector('[data-pv-name]').textContent = p.name;
    pv.querySelector('[data-pv-line]').textContent = p.line + ' ' + p.lines.length + ' pieces per player.';
    pv.querySelector('[data-pv-prev]').textContent = prev.name;
    pv.querySelector('[data-pv-next]').textContent = next.name;
    pv.querySelector('[data-pv-step="-1"]').setAttribute('aria-label', 'Previous pack: ' + prev.name);
    pv.querySelector('[data-pv-step="1"]').setAttribute('aria-label', 'Next pack: ' + next.name);
    pv.querySelector('[data-pv-price]').textContent = money(p.price);
    var goods = pv.querySelector('[data-pv-goods]');
    goods.style.setProperty('--n', p.lines.length);
    goods.innerHTML = p.lines.map(function (id, k) {
      var L = LINE[id], P = PIC[L.pic];
      var picks = L.picks.length > 1 ? '<p class="a4-pv-choose">Choose one</p>' : '';
      return '<li class="a4-pv-good" style="--d:' + (k * 60) + 'ms">' +
        '<span class="a4-pv-pic"><span class="a4-pv-p' + (L.row === 'balls' ? ' is-ball' : '') + '" style="--ar:' + P[1] + '/' + P[2] + ';--h:' + Math.min(86, L.h * 1.5 + 22) + '%"><img src="' + P[0] + '" alt=""></span></span>' +
        '<h4>' + esc(L.qty) + '</h4><p class="a4-pv-how">' + esc(L.how) + '</p>' + picks +
        '<ul class="a4-pv-picks">' + L.picks.map(function (c) {
          var Q = PIC[c[1]];
          return '<li><span class="a4-pv-thumb"><img src="' + Q[0] + '" alt=""></span><span><strong>' + esc(c[0]) + '</strong><small>' + esc(c[2]) + '</small></span></li>';
        }).join('') + '</ul></li>';
    }).join('');
    pvField();
  }
  function pvField() {
    var p = BY[pvPack];
    $$('[data-pv-field] [data-n]', pv).forEach(function (b) {
      var on = Number(b.getAttribute('data-n')) === state.players;
      b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1;
    });
    var all = p.price * state.players, level = discountFor(all);
    pv.querySelector('[data-pv-total]').innerHTML = esc(state.players + ' players at ' + money(p.price) + ': ' + money(all)) +
      (level ? '<br>' + esc('Less the ' + level.pct + '% order discount: ') + '<strong>' + esc(money(all - Math.round(all * level.pct) / 100)) + ' in all</strong>' : '<br><strong>' + esc(money(all) + ' in all') + '</strong>');
    var b = pv.querySelector('[data-pv-build]'); b.href = buildHref(p); b.textContent = 'Build ' + p.name;
  }
  function pvOpen(id, from) {
    if (!pv) return;
    pvPack = BY[id] ? id : state.pack; pvDraw();
    pv._from = from || null;
    if (typeof pv.showModal === 'function') pv.showModal(); else pv.setAttribute('open', '');
    pv.classList.remove('is-closing');
    document.documentElement.classList.add('a4-pv-open');
  }
  function pvClose() {
    if (!pv || !pv.open) return;
    var done = function () { pv.classList.remove('is-closing'); if (pv.open) pv.close(); };
    if (reduce.matches) { done(); return; }
    pv.classList.add('is-closing'); setTimeout(done, 260);
  }
  if (pv) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a4-open]'); if (!b) return;
      pvOpen(b.getAttribute('data-pack') || state.pack, b);
    });
    pv.addEventListener('click', function (e) {
      if (e.target === pv) { pvClose(); return; }   // the dimmed page round the drawer
      if (e.target.closest('[data-pv-close]')) { pvClose(); return; }
      var s = e.target.closest('[data-pv-step]');
      if (s) { pvPack = PACKS[(BY[pvPack].i + Number(s.getAttribute('data-pv-step')) + PACKS.length) % PACKS.length].id; pvDraw(); return; }
      var f = e.target.closest('[data-pv-field] [data-n]');
      if (f) { state.players = Number(f.getAttribute('data-n')); pvField(); show(state.pack, false); }
    });
    pv.querySelector('[data-pv-field]').addEventListener('keydown', function (e) {
      var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return;
      e.preventDefault();
      var i = Math.max(0, Math.min(FIELDS.length - 1, FIELDS.indexOf(state.players) + k));
      state.players = FIELDS[i]; pvField(); show(state.pack, false);
      pv.querySelector('[data-pv-field] [data-n="' + FIELDS[i] + '"]').focus();
    });
    pv.addEventListener('cancel', function (e) { e.preventDefault(); pvClose(); });   // Esc: close with the slide
    pv.addEventListener('close', function () {
      document.documentElement.classList.remove('a4-pv-open');
      if (pv._from && document.contains(pv._from)) pv._from.focus();
    });
  }

  // ---------- first draw, and again when a variation shows or the window changes ----------
  show(state.pack, false);
  var frame = 0;
  function relayout() { frame = 0; sets.forEach(function (S) { if (S.el.offsetWidth) layoutTags(S.el, S.items); }); }
  addEventListener('resize', function () { if (!frame) frame = requestAnimationFrame(relayout); }, { passive: true });
  document.addEventListener('variantchange', function (e) { if (e.detail && e.detail.key === 'packs') requestAnimationFrame(relayout); });
  addEventListener('load', relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

  // for round 4's cards (home-r3.js): the packs, their words, and the players in the field (the preview can change it)
  window.HonorsPacks = { packs: PACKS, money: money, fieldText: fieldText, buildHref: buildHref,
    players: function () { return state.players; } };
})();

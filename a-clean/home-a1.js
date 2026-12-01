// Home page refinement, agent 1 (task 43.1, owner's notes 1 to 3, 2026-11-30): Shop the range.
// Second round (owner, 2026-11-30: "both feel too cluttered", "Declutter both, then pick"): two variations, calm at rest.
//  - Variation 1, "Studio cards": all eight categories on one screen; at rest only the goods, the name and the price;
//    what it is and how it's decorated show on hover, while the goods move (home-a1.css).
//  - Variation 2, "Panels that open": the eight as panels in a row, one open at a time (hover, focus or click); a closed
//    panel shows only its name and one of its goods.
//  - The Event packs card steps through the eight packs (two arrows, or the keyboard's arrow keys): each pack's name, its
//    price per player and its goods; what's in it and a link that starts it (pack.html?pack=…). The packs and their
//    contents are pack-flow.js's (D-262, D-263); the pictures are the store's own and the AI hats.
// Motion (the panels' slide, the packs' deal-in) runs only with motion allowed; everything works without it.
(function () {
  'use strict';

  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var A = 'img/home-a/', B = 'img/home-a1/';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var GO = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11l6-6M6 5h5v5"/></svg>';
  var PREV = '<svg width="18" height="18" aria-hidden="true"><use href="#i-prev"/></svg>', NEXT = '<svg width="18" height="18" aria-hidden="true"><use href="#i-next"/></svg>';

  // ---------- The eight packs (pack-flow.js, D-262, D-263), one of each per player, golf balls by the dozen ----------
  // A piece: its picture, its width in stage units (u = the smaller of 1% of the stage's width and 2.3% of its height),
  // and where it stands: the hat at the front left, the tall goods in a row behind, the balls and the brush in front.
  var PIECE = {
    hat: { src: B + 'hat-origin-navy.webp', w: 30, photo: true, alt: 'The Origin in navy with a YOUR LOGO patch' },
    trufeel: { src: A + 'ball-titleist-yourlogo.webp', src2: A + 'ball-titleist-yourlogo.webp', w: 10.5, ball: true, alt: 'Golf balls printed with YOUR LOGO' },
    ball: { src: A + 'ball-titleist-yourlogo.webp', src2: A + 'ball-callaway-yourlogo.webp', w: 10.5, ball: true, alt: 'Golf balls printed with YOUR LOGO' },
    towel: { src: A + 'cut-towel-bf-white-hanging.webp', w: 14, hang: true, alt: 'A white MagnaTowel' },
    t20: { src: A + 'tumbler-white-yourlogo.webp', w: 11.5, alt: 'A white 20 oz tumbler printed with YOUR LOGO' },
    t30: { src: A + 'tumbler30-steel-yourlogo.webp', w: 12.5, alt: 'A 30 oz steel tumbler printed with YOUR LOGO' },
    caddy: { src: B + 'caddy-black-yourlogo.webp', w: 12.5, alt: 'A black caddy kit with YOUR LOGO on its lid' },
    minig: { src: A + 'cut-gear-minig-black-plain.webp', w: 14, front: true, alt: 'A Grooveit miniG club brush' },
    dart: { src: A + 'cut-gear-dart-2-green.webp', w: 17, alt: 'A Pinned Dart 2.0 speaker' },
    stick: { src: A + 'cut-gear-sound-stick-green.webp', w: 8.2, alt: 'A Pinned Sound Stick speaker' }
  };
  var PACKS = [
    { id: 'first-tee', name: 'The First Tee', price: 50, line: 'A dozen Titleist TruFeel and a 20 oz tumbler.', items: ['trufeel', 't20'] },
    { id: 'turn', name: 'The Turn', price: 75, line: 'A hat, a dozen TruFeel and a golf towel.', items: ['hat', 'trufeel', 'towel'] },
    { id: 'looper', name: 'The Looper', price: 100, line: 'The Turn, with a caddy kit.', items: ['hat', 'trufeel', 'towel', 'caddy'] },
    { id: 'member', name: 'The Member', price: 125, line: 'A hat, a dozen Pro V1 or Chrome Soft, a towel and a 30 oz tumbler.', items: ['hat', 'ball', 'towel', 't30'] },
    { id: 'honor', name: 'The Honor', price: 150, line: 'The Member, with a Grooveit miniG club brush.', items: ['hat', 'ball', 'towel', 't30', 'minig'] },
    { id: 'founder', name: 'The Founder', price: 175, line: 'A hat, a dozen Pro V1 or Chrome Soft, a Pinned Dart 2.0 speaker and a caddy kit.', items: ['hat', 'ball', 'dart', 'caddy'] },
    { id: 'clubhouse', name: 'The Clubhouse', price: 200, line: 'A hat, a dozen TruFeel, a Pinned Sound Stick and a caddy kit.', items: ['hat', 'trufeel', 'stick', 'caddy'] },
    { id: 'eagle', name: 'The Eagle', price: 250, line: 'A hat, a dozen Pro V1 or Chrome Soft, a Pinned Sound Stick, a caddy kit and a towel.', items: ['hat', 'ball', 'stick', 'caddy', 'towel'] }
  ];
  var START = 4;   // The Honor, the pack today's page shows

  // Lay a pack's goods out, centred on the stage: the hat at the front left, the tall goods in a row behind it, a dozen
  // balls (two shown) and the brush in front. x is a centre in % of the stage's width, b the floor in % of its height.
  function layout(items) {
    var out = [], hat = items.indexOf('hat') >= 0, gap = 1.6;
    var back = items.filter(function (k) { return k !== 'hat' && !PIECE[k].ball && !PIECE[k].front; });
    var balls = items.filter(function (k) { return PIECE[k].ball; }), front = items.filter(function (k) { return PIECE[k].front; });
    var backW = back.reduce(function (s, k) { return s + PIECE[k].w; }, 0) + gap * Math.max(0, back.length - 1);
    var ballW = balls.length ? PIECE[balls[0]].w * 1.7 : 0;
    var total = (hat ? PIECE.hat.w * 0.86 : ballW) + gap * 2 + backW;   // the hat's brim tucks under the balls
    var x = Math.max(2, 50 - total / 2);
    if (hat) { out.push({ k: 'hat', x: x + PIECE.hat.w / 2, b: 2, z: 2 }); x += PIECE.hat.w * 0.86 + gap * 2; }
    else x += ballW + gap * 2;
    var bx = hat ? x - PIECE.hat.w * 0.1 : x - ballW + PIECE.trufeel.w * 0.3;
    back.forEach(function (k) { out.push({ k: k, x: x + PIECE[k].w / 2, b: 8, z: 1 }); x += PIECE[k].w + gap; });
    balls.forEach(function (k) { var w = PIECE[k].w; out.push({ k: k, x: bx - w * 0.2, b: 0, z: 3, n: 1 }); out.push({ k: k, x: bx + w * 0.62, b: 2.5, z: 3, n: 2 }); });
    front.forEach(function (k) { out.push({ k: k, x: x - PIECE[k].w * 0.55, b: 0, z: 4 }); });
    return out;
  }
  function setHtml(pack) {
    return layout(pack.items).map(function (p, i) {
      var P = PIECE[p.k], src = p.n === 2 ? P.src2 : P.src;
      var cls = 'a1-pc' + (P.photo ? ' is-photo' : '') + (P.ball ? ' is-ball' : '') + (P.hang ? ' is-hang' : '');
      return '<span class="' + cls + '" style="--x:' + p.x.toFixed(1) + '%;--b:' + p.b + '%;--w:' + (P.ball && p.n === 2 ? P.w * 0.86 : P.w) + ';--z:' + p.z + ';--i:' + i + '">' +
        '<img src="' + src + '" alt="' + (p.n === 2 ? '' : esc(P.alt)) + '"></span>';
    }).join('');
  }

  // A pack stepper, rendered into each [data-a1-packs]: the pack's name and price per player, its goods, two arrows and a
  // count; what's in it and the link that starts it show on hover in a card (always in an open panel).
  function stepper(root) {
    var at = START, busy = 0;
    root.innerHTML =
      '<div class="a1-pk-text"><h3 class="a1-pk-title">Event packs</h3>' +
        '<p class="a1-pk-now" aria-live="polite"><span class="a1-pk-name" data-pk-name></span> <span class="a1-pk-price"><strong data-pk-price></strong> per player</span></p>' +
        '<p class="a1-pk-line" data-pk-line></p></div>' +
      '<div class="a1-pk-stage" aria-hidden="true"><div class="a1-set" data-pk-set data-k="2.3"></div></div>' +
      '<div class="a1-pk-nav">' +
        '<button type="button" class="a1-round" data-pk-dir="-1" aria-label="Previous pack">' + PREV + '</button>' +
        '<button type="button" class="a1-round" data-pk-dir="1" aria-label="Next pack">' + NEXT + '</button>' +
        '<span class="a1-pk-count" data-pk-count></span></div>' +
      '<a class="a1-pk-go" data-pk-go href="#"></a>';
    var set = root.querySelector('[data-pk-set]');
    function paint(first) {
      var p = PACKS[at];
      root.querySelector('[data-pk-name]').textContent = p.name;
      root.querySelector('[data-pk-line]').textContent = p.line;
      root.querySelector('[data-pk-price]').textContent = '$' + p.price;
      root.querySelector('[data-pk-count]').textContent = (at + 1) + ' of ' + PACKS.length;
      var go = root.querySelector('[data-pk-go]');
      go.href = 'pack.html?pack=' + p.id;
      go.textContent = (document.documentElement.classList.contains('pl-9') ? 'Build ' : 'Start ') + p.name;   // pl-9: one verb for packs (home-polish-c.js)
      set.innerHTML = setHtml(p);
      if (!first && !reduce.matches) { set.classList.remove('is-dealt'); void set.offsetWidth; set.classList.add('is-dealt'); }
    }
    function go(n) {
      at = (n + PACKS.length) % PACKS.length;
      if (reduce.matches) { paint(); return; }
      set.classList.add('is-out');
      clearTimeout(busy);
      busy = setTimeout(function () { set.classList.remove('is-out'); paint(); }, 200);
    }
    root.addEventListener('click', function (e) {
      var d = e.target.closest('[data-pk-dir]');
      if (d) { e.preventDefault(); e.stopPropagation(); go(at + Number(d.getAttribute('data-pk-dir'))); }
    });
    root.addEventListener('keydown', function (e) {
      if (!e.target.closest('.a1-pk-nav')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); }
    });
    paint(true);
  }

  // ---------- The categories (the same facts as Shop all: shop.js, cart.js) ----------
  // from: the price at rest. line and facts: what shows when a panel opens (and on the wide Hats card); hint and short:
  // the same, shorter, on a narrow card's hover. card: the goods on a studio card;
  // pieces: the goods in an open panel. x, b in % of the stage; w in stage units; m = how a piece moves on hover.
  var CATS = [
    { id: 'hats', name: 'Hats', from: 'From $16', line: 'The Origin, The Axis, The Local and The Performance Dad.', facts: 'A woven patch or direct embroidery, minimum 24 per design',
      price: '<strong>From $16</strong> each', href: 'shop.html?c=hats', go: 'Shop hats',
      dots: ['#232B40', '#F4F4F6', '#8E9587', '#A9C8E8', '#262626', '#E8DFD5'], note: '52 colorways',
      photo: { a: B + 'hats-trio-lift.webp', b: B + 'hats-trio-b-lift.webp', alt: 'The Axis with YOUR LOGO embroidered, The Origin with a round YOUR LOGO patch and The Performance Dad with a rectangular YOUR LOGO patch' } },
    { id: 'balls', name: 'Golf balls', hint: 'Titleist and Callaway', short: 'Printed, 2 dozen minimum',  from: 'From $31 a dozen', line: 'Titleist Pro V1 and TruFeel, Callaway Chrome Soft and Supersoft.', facts: 'Printed with your logo, minimum 2 dozen per design',
      price: '<strong>From $31</strong> a dozen', href: 'shop.html?c=balls', go: 'Shop golf balls', note: 'Sold by the dozen',
      card: [{ src: A + 'ball-callaway-yourlogo.webp', x: 37, b: 10, w: 36, m: 'roll-l', ball: true }, { src: A + 'ball-titleist-yourlogo.webp', x: 63, b: 5, w: 46, z: 2, m: 'roll-r', ball: true, alt: 'A golf ball printed with YOUR LOGO' }],
      pieces: [{ src: A + 'ball-callaway-yourlogo.webp', x: 36, b: 12, w: 24, m: 'roll-l', ball: true }, { src: A + 'ball-titleist-yourlogo.webp', x: 62, b: 6, w: 32, z: 2, m: 'roll-r', ball: true, alt: 'A golf ball printed with YOUR LOGO' }] },
    { id: 'drinkware', name: 'Drinkware', hint: 'Tumblers and a water bottle', short: 'Printed, 24 minimum',  from: 'From $15', line: 'Tumblers in 20 and 30 oz and a water bottle, from Brawn & Fox.', facts: 'Printed in full color, minimum 24 per design',
      price: '<strong>From $15</strong> each', href: 'shop.html?c=tumblers', go: 'Shop drinkware', dots: ['#B5B0AA', '#242227', '#F2F2F0'], note: '3 colors',
      card: [{ src: A + 'tumbler30-steel-yourlogo.webp', x: 31, b: 7, w: 21, m: 'part-l', alt: 'A 30 oz steel tumbler printed with YOUR LOGO' }, { src: A + 'tumbler-white-yourlogo.webp', x: 53, b: 7, w: 22, z: 2, m: 'lift' }, { src: A + 'cut-bottle-brawn-and-fox-white-flip-tile.webp', x: 73, b: 7, w: 14, m: 'part-r' }],
      pieces: [{ src: A + 'tumbler30-steel-yourlogo.webp', x: 33, b: 8, w: 15, m: 'part-l', alt: 'A 30 oz steel tumbler printed with YOUR LOGO' }, { src: A + 'tumbler-white-yourlogo.webp', x: 52, b: 8, w: 16, z: 2, m: 'lift' }, { src: A + 'cut-bottle-brawn-and-fox-white-flip-tile.webp', x: 70, b: 8, w: 10, m: 'part-r' }] },
    { id: 'apparel', name: 'Apparel', hint: 'Polos, vests, quarter-zips', short: 'Embroidered, 24 minimum',  from: 'Priced by quote', line: 'Polos, vests and quarter-zips from Straight Down.', facts: 'Embroidered, minimum 24 per design',
      price: '<strong>Priced by quote</strong>', href: 'shop.html?c=apparel', go: 'Shop apparel', dots: ['#A2B2A8', '#384247', '#50638C', '#B7D3CF', '#1E263C', '#FC7277'], note: '54 colors',
      card: [{ src: B + 'cut-sd-optic-quarter-zip-carolina-tile.webp', x: 27, b: 9, w: 40, m: 'fan-l' }, { src: B + 'cut-sd-zephyr-vest-black-tile.webp', x: 74, b: 9, w: 31, m: 'fan-r' }, { src: A + 'cut-sd-sullivan-polo-herb-tile.webp', x: 50, b: 4, w: 48, z: 2, m: 'lift', alt: 'A Straight Down polo with YOUR LOGO on the chest' }],
      pieces: [{ src: B + 'cut-sd-optic-quarter-zip-carolina-tile.webp', x: 28, b: 12, w: 28, m: 'fan-l' }, { src: B + 'cut-sd-zephyr-vest-black-tile.webp', x: 73, b: 12, w: 21, m: 'fan-r' }, { src: A + 'cut-sd-sullivan-polo-herb-tile.webp', x: 50, b: 5, w: 33, z: 2, m: 'lift', alt: 'A Straight Down polo with YOUR LOGO on the chest' }] },
    { id: 'towels', name: 'Towels', hint: 'MagnaTowel and caddy towel', short: 'Embroidered, 24 minimum',  from: '$20', line: 'The MagnaTowel and a striped caddy towel, from Brawn & Fox.', facts: 'Embroidered, minimum 24 per design',
      price: '<strong>$20</strong> each', href: 'shop.html?c=towels', go: 'Shop towels', dots: ['#EDEDED', '#282828', '#4D6384', '#4D5F4D', 'linear-gradient(90deg,#fff 0 50%,#2B2B2B 50%)', 'linear-gradient(90deg,#fff 0 50%,#A0BCDB 50%)'], note: '6 colors',
      card: [{ src: A + 'cut-towel-bf-white-hanging.webp', x: 36, b: 6, w: 24, z: 2, m: 'swing-l', hang: true, alt: 'A white MagnaTowel on its clip' }, { src: B + 'cut-towel-caddy-black-stripe-hanging.webp', x: 66, b: 6, w: 36, m: 'swing-r', hang: true, alt: 'The caddy towel, white with a black stripe' }],
      pieces: [{ src: A + 'cut-towel-bf-white-hanging.webp', x: 35, b: 8, w: 17, z: 2, m: 'swing-l', hang: true, alt: 'A white MagnaTowel on its clip' }, { src: B + 'cut-towel-caddy-black-stripe-hanging.webp', x: 65, b: 8, w: 25, m: 'swing-r', hang: true, alt: 'The caddy towel, white with a black stripe' }] },
    { id: 'caddy', name: 'Caddy Kit', hint: 'With a glove holder inside', short: 'Printed on the lid, 24 minimum',  from: '$25', line: 'A hard zip case for the bag, with a glove holder inside.', facts: 'Printed on the lid, minimum 24 per design',
      price: '<strong>$25</strong> a kit', href: 'shop.html?c=caddy-kit', go: 'Shop the caddy kit', dots: ['#F5F7FB', '#2C272B', '#13529E', '#373F49'], note: '4 colors',
      card: [{ src: B + 'caddy-black-yourlogo.webp', x: 33, b: 8, w: 20, r: -6, m: 'part-l' }, { src: B + 'caddy-white-yourlogo.webp', open: B + 'cut-caddy-bf-open.webp', x: 62, b: 5, w: 24, z: 2, alt: 'A white caddy kit with YOUR LOGO printed in the middle of its lid' }],
      pieces: [{ src: B + 'caddy-black-yourlogo.webp', x: 32, b: 10, w: 15, r: -6, m: 'part-l' }, { src: B + 'caddy-white-yourlogo.webp', open: B + 'cut-caddy-bf-open.webp', x: 60, b: 6, w: 18, z: 2, alt: 'A white caddy kit with YOUR LOGO printed in the middle of its lid' }] },
    { id: 'gear', name: 'Gear', hint: 'Speakers and rangefinders', short: 'Printed, 24 minimum',  from: 'From $20', line: 'Pinned speakers and rangefinders, Grooveit club brushes and Brawn & Fox caddy straps.', facts: 'Printed with your logo, minimum 24 per design',
      price: '<strong>From $20</strong>', href: 'shop.html?c=gear', go: 'Shop gear', dots: ['#37473D', '#97A0A1', '#C03A3A', '#2E3544', '#D9AFB5', '#303030'], note: 'Up to 10 colors',
      card: [{ src: A + 'cut-gear-dart-2-green.webp', x: 34, b: 6, w: 40, m: 'bob1', alt: 'A Pinned Dart 2.0 speaker' }, { src: A + 'cut-gear-sound-stick-pro-gray.webp', x: 64, b: 6, w: 18, z: 2, m: 'bob2', alt: 'A Pinned Sound Stick Pro speaker' }, { src: A + 'cut-gear-grooveit-brush-black-plain.webp', x: 84, b: 6, w: 17, m: 'bob3' }],
      pieces: [{ src: A + 'cut-gear-prism-plus-white.webp', x: 22, b: 8, w: 30, m: 'tilt', alt: 'A white Pinned Prism+ rangefinder' }, { src: A + 'cut-gear-dart-2-green.webp', x: 48, b: 8, w: 24, m: 'bob1' }, { src: A + 'cut-gear-sound-stick-pro-gray.webp', x: 68, b: 8, w: 12, z: 2, m: 'bob2', alt: 'A Pinned Sound Stick Pro speaker' }, { src: A + 'cut-gear-grooveit-brush-black-plain.webp', x: 85, b: 8, w: 13, m: 'bob3' }] },
    { id: 'packs' }
  ];
  function stageHtml(c, list) {
    if (c.photo) return '<span class="a1-pc is-fill is-photo a1-swap"><img class="a1-a" src="' + c.photo.a + '" alt="' + esc(c.photo.alt) + '"><img class="a1-b" src="' + c.photo.b + '" alt="" loading="lazy"></span>';
    return list.map(function (p) {
      var cls = 'a1-pc' + (p.m ? ' a1-m-' + p.m : '') + (p.ball ? ' is-ball' : '') + (p.hang ? ' is-hang' : '') + (p.open ? ' a1-swap a1-open' : '');
      var img = '<img' + (p.open ? ' class="a1-a"' : '') + ' src="' + p.src + '" alt="' + esc(p.alt || '') + '">' + (p.open ? '<img class="a1-b" src="' + p.open + '" alt="" loading="lazy">' : '');
      return '<span class="' + cls + '" style="--x:' + p.x + '%;--b:' + p.b + '%;--w:' + p.w + ';--z:' + (p.z || 1) + (p.r ? ';--r:' + p.r + 'deg' : '') + '">' + img + '</span>';
    }).join('');
  }

  // ---------- Variation 1: the studio cards, all eight on one screen ----------
  var cards = document.querySelector('[data-a1-cards]');
  if (cards) {
    cards.innerHTML = CATS.map(function (c) {
      if (c.id === 'packs') return '<div class="a1-card is-packs a1-hov"><div class="a1-card-media"><div class="a1-pk is-card" data-a1-packs></div></div></div>';
      return '<a class="a1-card a1-hov is-' + c.id + '" href="' + c.href + '" data-lean><span class="a1-card-media" data-lean-target>' +
        '<span class="a1-card-top"><span class="a1-card-name">' + esc(c.name) + '</span><span class="a1-card-from">' + esc(c.from) + '</span></span>' +
        '<span class="a1-stage" data-k="1.5">' + stageHtml(c, c.card) + '</span>' +
        '<span class="a1-card-more"><span class="a1-card-line">' + esc(c.hint || c.line) + '</span><span class="a1-card-facts">' + esc(c.short || c.facts) + '</span></span>' +
        '</span></a>';
    }).join('');
  }

  // ---------- Variation 2: eight panels in a row, one open; a closed panel shows its name and one of its goods ----------
  var PEEK = { hats: B + 'hat-origin-navy.webp', balls: A + 'ball-titleist-yourlogo.webp', drinkware: A + 'tumbler-white-yourlogo.webp', apparel: A + 'cut-sd-sullivan-polo-herb-tile.webp', towels: A + 'cut-towel-bf-white-hanging.webp', caddy: B + 'caddy-white-yourlogo.webp', gear: A + 'cut-gear-dart-2-green.webp', packs: A + 'tumbler30-steel-yourlogo.webp' };
  var acc = document.querySelector('[data-a1-acc]');
  if (acc) {
    acc.innerHTML = CATS.map(function (c, i) {
      var id = 'a1-acc-' + c.id, name = c.id === 'packs' ? 'Event packs' : c.name;
      var tab = '<button type="button" class="a1-acc-tab" aria-expanded="' + (i === 0) + '" aria-controls="' + id + '">' +
        '<span class="a1-acc-peek' + (c.id === 'hats' ? ' is-photo' : '') + (c.id === 'balls' ? ' is-ball' : '') + '"><img src="' + PEEK[c.id] + '" alt="" loading="lazy"></span>' +
        '<span class="a1-acc-name">' + esc(name) + '</span></button>';
      var body = c.id === 'packs'
        ? '<div class="a1-acc-body a1-acc-packs" id="' + id + '"><div class="a1-pk is-panel" data-a1-packs></div></div>'
        : '<div class="a1-acc-body" id="' + id + '" data-lean-target>' +
            '<div class="a1-acc-text"><a class="a1-acc-title" href="' + c.href + '">' + esc(c.name) + '</a><p class="a1-acc-line">' + esc(c.line) + '</p></div>' +
            '<div class="a1-stage" data-k="2.3">' + stageHtml(c, c.pieces) + '</div>' +
            '<div class="a1-acc-foot"><span class="a1-acc-price"><span>' + c.price + '</span><small>' + esc(c.facts) + '</small></span>' +
            '<a class="a1-acc-go" href="' + c.href + '">' + esc(c.go) + '</a></div></div>';
      return '<article class="a1-acc-panel a1-hov is-' + c.id + (i === 0 ? ' is-open' : '') + '"' + (c.id === 'packs' ? '' : ' data-lean') + '>' + tab + body + '</article>';
    }).join('');
    var panels = [].slice.call(acc.querySelectorAll('.a1-acc-panel'));
    var open = function (p) {
      if (p.classList.contains('is-open')) return;
      panels.forEach(function (q) { var on = q === p; q.classList.toggle('is-open', on); q.querySelector('.a1-acc-tab').setAttribute('aria-expanded', String(on)); });
    };
    var hoverT = 0;
    panels.forEach(function (p) {
      var tab = p.querySelector('.a1-acc-tab');
      tab.addEventListener('click', function () { open(p); });
      tab.addEventListener('focus', function () { open(p); });
      // hover opens a panel after a short rest, so sweeping across the row doesn't flick through every panel
      p.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(hoverT); hoverT = setTimeout(function () { open(p); }, 160); });
      p.addEventListener('pointerleave', function () { clearTimeout(hoverT); });
    });
  }

  [].forEach.call(document.querySelectorAll('[data-a1-packs]'), function (el) { stepper(el); });

  // ---------- Stage units: --u = the smaller of 1% of a stage's width and k% of its height (data-k), so goods fit any window ----------
  function setU(el, w, h) { var k = parseFloat(el.getAttribute('data-k')) || 2.3; if (w > 0 && h > 0) el.style.setProperty('--u', Math.min(w / 100, h * k / 100).toFixed(2) + 'px'); }
  var stages = [].slice.call(document.querySelectorAll('.a1-set, .a1-stage'));
  var ro = 'ResizeObserver' in window ? new ResizeObserver(function (list) { list.forEach(function (e) { setU(e.target, e.contentRect.width, e.contentRect.height); }); }) : null;
  stages.forEach(function (el) { var r = el.getBoundingClientRect(); setU(el, r.width, r.height); if (ro) ro.observe(el); });

  // Shared with round 3's variations 3 and 4 (home-r2.js): the categories, the packs and the helpers that draw them.
  function watch(el) { var r = el.getBoundingClientRect(); setU(el, r.width, r.height); if (ro) ro.observe(el); }
  window.HonorsRange = { CATS: CATS, PACKS: PACKS, PIECE: PIECE, START: START, esc: esc, stageHtml: stageHtml, stepper: stepper, watch: watch };
})();

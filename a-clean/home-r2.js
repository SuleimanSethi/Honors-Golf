// Home page, round 3, agent 2 (task 43.1, owner's note 2, 2026-12-01: "at least 2 more designs for shop the range
// section? Keep the existing ones in play"): Shop the range, variations 3 and 4. Variations 1 and 2 stay home-a1.js's.
//  - Variation 3, "Names beside a stage": the eight names as a large index; the one under the pointer (or the keyboard)
//    shows its goods on one studio stage beside it, dealt in piece by piece. A name and the stage both open the
//    category's page. On Event packs the stage steps through the eight packs (home-a1.js's stepper).
//  - Variation 4, "Pro shop wall": the range standing on two shelves of one studio wall, each name under its goods.
//    The Event packs spot on the wall steps through the eight packs and lights up the goods on the wall that make each
//    pack (pack-flow.js's contents, D-262, D-263).
// The categories, the packs and their pictures are home-a1.js's (window.HonorsRange), so all four variations share
// the same facts. Motion (the deal-in, the goods' hover moves) runs only with motion allowed.
(function () {
  'use strict';

  var R = window.HonorsRange;
  if (!R) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var A = 'img/home-a/', B = 'img/home-a1/', esc = R.esc;
  var PREV = '<svg width="18" height="18" aria-hidden="true"><use href="#i-prev"/></svg>', NEXT = '<svg width="18" height="18" aria-hidden="true"><use href="#i-next"/></svg>';

  // Each category's one short line in these two variations (the facts: shop.js, cart.js, pack-flow.js).
  var LINE = {
    hats: 'Four styles, with a woven patch or embroidery.',
    balls: 'Titleist and Callaway, printed with your logo.',
    drinkware: 'Tumblers and a water bottle, printed in full color.',
    apparel: 'Straight Down polos, vests and quarter-zips, embroidered.',
    towels: 'The MagnaTowel and a caddy towel, embroidered.',
    caddy: 'A hard zip case for the bag, your logo on the lid.',
    gear: 'Speakers, rangefinders, club brushes and caddy straps.'
  };
  var NAME = { caddy: 'Caddy kit', packs: 'Event packs' };
  function nameOf(c) { return NAME[c.id] || c.name; }
  function hrefOf(c) { return c.id === 'packs' ? 'packs.html' : c.href; }
  function cat(id) { return R.CATS.filter(function (c) { return c.id === id; })[0]; }

  // Stage units for this file's own stages: --u = the smaller of w/100 and h*k/100 (data-k), as home-a1.js does; with a
  // cap, w is the element's width less a 32 px margin each side, at most cap.
  function fit(el, cap) {
    var k = parseFloat(el.getAttribute('data-k')) || 2.3;
    var size = function (w, h) { if (cap) w = Math.min(w - 64, cap); if (w > 0 && h > 0) el.style.setProperty('--u', Math.min(w / 100, h * k / 100).toFixed(2) + 'px'); };
    var r = el.getBoundingClientRect(); size(r.width, r.height);
    if ('ResizeObserver' in window) new ResizeObserver(function (l) { var b = l[0].contentRect; size(b.width, b.height); }).observe(el);
  }
  // Number the goods in a stage, so the deal-in can stagger them.
  function number(root) { [].forEach.call(root.querySelectorAll('.a1-pc'), function (p, i) { p.style.setProperty('--i', i); }); }

  // ---------- Variation 3: the eight names beside one studio stage ----------
  var ix = document.querySelector('[data-r2-index]');
  if (ix) {
    var cats = R.CATS;
    ix.innerHTML =
      '<nav class="r2-ix-names" aria-label="The range">' + cats.map(function (c, i) {
        return '<a class="r2-ix-name' + (i === 0 ? ' is-on' : '') + '" href="' + hrefOf(c) + '" data-r2-i="' + i + '"><span>' + esc(nameOf(c)) + '</span></a>';
      }).join('') + '</nav>' +
      '<div class="r2-ix-stage">' + cats.map(function (c, i) {
        var on = i === 0 ? ' is-on' : '';
        if (c.id === 'packs') return '<div class="r2-ix-slide is-packs' + on + '" data-r2-slide><div class="a1-pk is-r2" data-r2-packs></div></div>';
        return '<a class="r2-ix-slide a1-hov is-' + c.id + on + '" href="' + c.href + '" tabindex="-1" data-r2-slide data-lean>' +
          '<span class="r2-ix-media" data-lean-target><span class="a1-stage" data-k="2.3">' + R.stageHtml(c, c.pieces) + '</span></span>' +
          '<span class="r2-ix-cap"><span class="r2-ix-line">' + esc(LINE[c.id]) + '</span><span class="r2-ix-price">' + c.price + '</span></span>' +
          '<span class="r2-ix-go">' + esc(c.go) + '</span></a>';
      }).join('') + '</div>';

    var names = [].slice.call(ix.querySelectorAll('.r2-ix-name')), slides = [].slice.call(ix.querySelectorAll('[data-r2-slide]'));
    slides.forEach(function (s, i) { number(s); if (i) s.setAttribute('aria-hidden', 'true'); });
    [].forEach.call(ix.querySelectorAll('.a1-stage'), function (el) { fit(el); });
    var pk = ix.querySelector('[data-r2-packs]');
    R.stepper(pk);
    fit(pk.querySelector('.a1-set'));

    var at = 0, restT = 0;
    var show = function (n) {
      if (n === at) return;
      at = n;
      names.forEach(function (a, i) { a.classList.toggle('is-on', i === n); });
      slides.forEach(function (s, i) {
        var on = i === n;
        s.classList.toggle('is-on', on);
        s.classList.remove('is-dealt');
        if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
        if (on && !reduce.matches) { void s.offsetWidth; s.classList.add('is-dealt'); }
      });
    };
    names.forEach(function (a, i) {
      // the pointer rests a moment on a name before the stage changes, so sweeping down the list doesn't flick through all eight
      a.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(restT); restT = setTimeout(function () { show(i); }, 90); });
      a.addEventListener('pointerleave', function () { clearTimeout(restT); });
      a.addEventListener('focus', function () { show(i); });
    });
  }

  // ---------- Variation 4: the range on two shelves of one wall ----------
  // A shelf's groups: each a box w units wide (u = 1% of the row), its goods placed in it: x = centre in % of the box,
  // b = height above the shelf in units, w = width in units, m = how it moves on hover, keys = the pack items it stands
  // for (it lights up when the pack shown holds one of them).
  var SHELVES = [
    [
      { id: 'hats', w: 37, goods: [{ photo: true, keys: ['hat'] }] },
      { id: 'balls', w: 12, goods: [
        { src: A + 'ball-callaway-yourlogo.webp', x: 30, b: 0.5, w: 5.4, m: 'roll-l', ball: true, keys: ['ball'] },
        { src: A + 'ball-titleist-yourlogo.webp', x: 68, b: 0, w: 6.4, z: 2, m: 'roll-r', ball: true, keys: ['ball', 'trufeel'], alt: 'Golf balls printed with YOUR LOGO' }] },
      { id: 'drinkware', w: 16, goods: [
        { src: A + 'tumbler30-steel-yourlogo.webp', x: 22, b: 0, w: 5.6, m: 'part-l', keys: ['t30'], alt: 'A 30 oz steel tumbler printed with YOUR LOGO' },
        { src: A + 'tumbler-white-yourlogo.webp', x: 53, b: 0, w: 5, z: 2, m: 'lift', keys: ['t20'], alt: 'A white 20 oz tumbler printed with YOUR LOGO' },
        { src: A + 'cut-bottle-brawn-and-fox-white-flip-tile.webp', x: 81, b: 0, w: 3.2, m: 'part-r', alt: 'A white 20 oz water bottle' }] },
      { id: 'apparel', w: 24, goods: [
        { src: B + 'cut-sd-optic-quarter-zip-carolina-tile.webp', x: 25, b: 0.5, w: 9.8, m: 'fan-l', alt: 'A Straight Down quarter-zip' },
        { src: B + 'cut-sd-zephyr-vest-black-tile.webp', x: 78, b: 0.5, w: 7.6, m: 'fan-r', alt: 'A Straight Down vest' },
        { src: A + 'cut-sd-sullivan-polo-herb-tile.webp', x: 51, b: 0.2, w: 10.9, z: 2, m: 'lift', alt: 'A Straight Down polo with YOUR LOGO on the chest' }] }
    ],
    [
      { id: 'towels', w: 17, goods: [
        { src: A + 'cut-towel-bf-white-hanging.webp', x: 33, b: 0, w: 5.4, z: 2, m: 'swing-l', hang: true, keys: ['towel'], alt: 'A white MagnaTowel on its clip' },
        { src: B + 'cut-towel-caddy-black-stripe-hanging.webp', x: 68, b: 0, w: 8.6, m: 'swing-r', hang: true, alt: 'The caddy towel, white with a black stripe' }] },
      { id: 'caddy', w: 14, goods: [
        { src: B + 'caddy-black-yourlogo.webp', x: 32, b: 0, w: 4.8, r: -6, m: 'part-l', keys: ['caddy'], alt: 'A black caddy kit with YOUR LOGO on its lid' },
        { src: B + 'caddy-white-yourlogo.webp', open: B + 'cut-caddy-bf-open.webp', x: 63, b: 0, w: 5.6, z: 2, keys: ['caddy'], alt: 'A white caddy kit with YOUR LOGO printed in the middle of its lid' }] },
      { id: 'gear', w: 21, goods: [
        { src: A + 'cut-gear-dart-2-green.webp', x: 24, b: 0, w: 8, m: 'bob1', keys: ['dart'], alt: 'A Pinned Dart 2.0 speaker' },
        { src: A + 'cut-gear-sound-stick-green.webp', x: 53, b: 0, w: 3.5, z: 2, m: 'bob2', keys: ['stick'], alt: 'A Pinned Sound Stick speaker' },
        { src: A + 'cut-gear-minig-black-plain.webp', x: 80, b: 0, w: 6.6, m: 'bob3', keys: ['minig'], alt: 'A Grooveit miniG club brush' }] },
      { id: 'packs', w: 30 }
    ]
  ];
  function wallGoods(g) {
    var c = cat(g.id);
    return g.goods.map(function (p) {
      var keys = ' data-keys="' + (p.keys || []).join(' ') + '"';
      if (p.photo) return '<span class="a1-pc is-photo r2-hats a1-swap"' + keys + '><img class="a1-a" src="' + c.photo.a + '" alt="' + esc(c.photo.alt) + '"><img class="a1-b" src="' + c.photo.b + '" alt="" loading="lazy"></span>';
      var cls = 'a1-pc' + (p.m ? ' a1-m-' + p.m : '') + (p.ball ? ' is-ball' : '') + (p.hang ? ' is-hang' : '') + (p.open ? ' a1-swap a1-open' : '');
      var img = '<img' + (p.open ? ' class="a1-a"' : '') + ' src="' + p.src + '" alt="' + esc(p.alt || '') + '">' + (p.open ? '<img class="a1-b" src="' + p.open + '" alt="" loading="lazy">' : '');
      return '<span class="' + cls + '"' + keys + ' style="--x:' + p.x + '%;--b:' + p.b + ';--w:' + p.w + ';--z:' + (p.z || 1) + (p.r ? ';--r:' + p.r + 'deg' : '') + '">' + img + '</span>';
    }).join('');
  }
  var wall = document.querySelector('[data-r2-wall]');
  if (wall) {
    var P = R.PACKS;
    var label = function (c) {
      return '<span class="r2-g-label"><span class="r2-g-name">' + esc(nameOf(c)) + '</span><span class="r2-g-price">' + c.price + '</span>' +
        '<span class="r2-g-line">' + esc(LINE[c.id]) + '</span></span>';
    };
    wall.setAttribute('data-k', '2.29');
    wall.innerHTML = '<div class="r2-wall-in">' + SHELVES.map(function (row) {
      return '<div class="r2-shelf"><div class="r2-row">' + row.map(function (g) {
        var c = cat(g.id);
        if (g.id === 'packs') {
          return '<div class="r2-g is-packs" style="--gw:' + g.w + '" data-r2-wp>' +
            '<div class="r2-g-goods r2-wp">' +
              '<div class="r2-wp-nav" aria-live="polite">' +
                '<span class="r2-wp-name" data-wp-name></span>' +
                '<button type="button" class="a1-round" data-wp-dir="-1" aria-label="Previous pack">' + PREV + '</button>' +
                '<span class="r2-wp-now"><strong data-wp-price></strong> per player</span>' +
                '<button type="button" class="a1-round" data-wp-dir="1" aria-label="Next pack">' + NEXT + '</button></div></div>' +
            '<span class="r2-g-label is-packs"><a class="r2-g-name" href="packs.html">Event packs</a><span class="r2-g-price">From <strong>$50</strong> per player</span>' +
              '<a class="r2-wp-go" data-wp-go href="#"></a></span></div>';
        }
        return '<a class="r2-g a1-hov is-' + g.id + '" href="' + c.href + '" style="--gw:' + g.w + '">' +
          '<span class="r2-g-goods">' + wallGoods(g) + '</span>' + label(c) + '</a>';
      }).join('') + '</div></div>';
    }).join('') + '</div>';

    fit(wall, 1340);
    // the wall runs the window's full width; the page's scrollbar (where one takes room) is left out
    var vw = function () { wall.style.setProperty('--r2-vw', document.documentElement.clientWidth + 'px'); };
    vw(); addEventListener('resize', vw);

    // Event packs: the pack shown, its price and contents; while the pointer or the keyboard is on this spot, the goods
    // on the wall that make the pack stay lit and the rest step back.
    var wp = wall.querySelector('[data-r2-wp]'), wat = R.START, lit = false;
    var goods = [].slice.call(wall.querySelectorAll('.r2-g-goods .a1-pc'));
    var groups = [].slice.call(wall.querySelectorAll('a.r2-g'));
    var paintPack = function () {
      var p = P[wat];
      wp.querySelector('[data-wp-name]').textContent = p.name;
      wp.querySelector('[data-wp-price]').textContent = '$' + p.price;
      var go = wp.querySelector('[data-wp-go]');
      go.href = 'pack.html?pack=' + p.id;
      go.textContent = 'Start ' + p.name;
      goods.forEach(function (el) {
        var keys = (el.getAttribute('data-keys') || '').split(' ');
        el.classList.toggle('is-in', p.items.some(function (k) { return keys.indexOf(k) >= 0; }));
      });
      groups.forEach(function (g) { g.classList.toggle('is-in', !!g.querySelector('.is-in')); });
    };
    var light = function (on) { if (on === lit) return; lit = on; wall.classList.toggle('is-pack', on); };
    wp.addEventListener('pointerenter', function () { light(true); });
    wp.addEventListener('pointerleave', function () { if (!wp.contains(document.activeElement)) light(false); });
    wp.addEventListener('focusin', function () { light(true); });
    wp.addEventListener('focusout', function (e) { if (!wp.contains(e.relatedTarget)) light(false); });
    wp.addEventListener('click', function (e) {
      var d = e.target.closest('[data-wp-dir]');
      if (!d) return;
      e.preventDefault();
      wat = (wat + Number(d.getAttribute('data-wp-dir')) + P.length) % P.length;
      light(true);
      paintPack();
    });
    wp.addEventListener('keydown', function (e) {
      if (!e.target.closest('.r2-wp-nav')) return;
      light(true);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); wat = (wat + (e.key === 'ArrowRight' ? 1 : -1) + P.length) % P.length; paintPack(); }
    });
    paintPack();
  }
})();

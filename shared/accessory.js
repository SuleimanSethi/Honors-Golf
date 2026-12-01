// The accessory page (UI-12; spec A-1, A-4, A-6): describes an accessory to the shared designer (designer.js) and draws it.
// The accessory is data (ACCESSORY below, with each brand's part in BRANDS): a photo for each color, how those photos
// were taken, the named print areas placed on the photo with their size in inches and decoration method, the allowed
// styles and the tier ladder. Another accessory is another ACCESSORY plus its photos; the drawing code stays as it is.
// Shown with Brawn & Fox's tumbler (20 oz and 30 oz) and its 20 oz water bottle, printed in full color (UV print, D-217),
// one side or both, each on its own logo spot from Chuck's partner's email (D-219), in Chuck's colors and photos (D-244);
// no full wrap (D-242). Stanley and Corkcicle are on hold (D-194).
// Printed areas show the artwork flat, in its own colors, with the product's shading (A-4): every pixel of the print takes
// the light and shade of the coat under it in the photo, so the print follows the body's curve.
(function () {
  'use strict';

  var ACCESSORY = {
    product: 'tumbler',
    name: 'Custom tumblers',            // as the cart and the recent-design cards name it (set by brand below)
    noun: 'tumbler',
    page: 'accessory.html',
    code: 'HGS-10452',                  // the next free sample design code (ball HGS-10450, hat HGS-10451)
    styles: ['logo', 'text', 'monogram'],
    min: 24,
    views: { front: 'Front', back: 'Back' },
    // The print areas: each faces the camera in its own view, `width` measured around the body and `height` up it,
    // centred `center` inches above the base (each brand sets its own centre). These are the old example areas, kept for
    // Stanley and Corkcicle (on hold) as they were; Brawn & Fox's products have their own spots (`spots` below, D-219).
    areas: [
      { id: 'front', name: 'Front', note: 'The side facing you', view: 'front', width: 2.75, height: 3, center: 3.4, method: 'laser' },
      { id: 'back', name: 'Back', note: 'The opposite side', view: 'back', width: 2.75, height: 3, center: 3.4, method: 'laser' }
    ],
    start: { tab: 'logo', color: 'white', areas: ['front'], qty: 48, font: 'classic', logoSize: 85, ink: 'navy',
      line1: 'Pinecrest', line2: 'Golf Club' }
  };
  // Decoration methods, as the buyer reads them. Brawn & Fox's products are printed in full color (D-217); the old
  // areas keep their laser method as data for Stanley and Corkcicle (on hold), but the page draws print only.
  var METHODS = { print: { name: 'printed in full color', verb: 'printed' }, laser: { name: 'laser engraved', verb: 'engraved' } };
  // Text and monograms print in one color, the golf ball page's six (index.html's Print color); logos print in their own.
  var INKS = {
    black: { name: 'Black', hex: '#1A1B1F' }, navy: { name: 'Navy', hex: '#1F2E55' }, oxblood: { name: 'Oxblood', hex: '#6B1E2A' },
    red: { name: 'Red', hex: '#C8262B' }, green: { name: 'Green', hex: '#1E5B3F' }, gold: { name: 'Gold', hex: '#9A7128' }
  };
  var SAMPLE_INK = '#1F2E55';   // the sample logo's own navy, as on the other designers
  var MM = 25.4;

  // The brand the buyer clicked on Shop all (D-117, D-137): ?brand=brawn-and-fox, stanley or corkcicle, one tumbler per
  // brand; a saved design (?design=) opens on its own brand; none or unknown opens the first, Brawn & Fox. The page has no
  // brand switch; the buyer changes the color. Each brand opens on the color its Shop all tile shows first.
  // Brawn & Fox's pictures are Chuck's studio photos (his form of 24 Nov, D-244; tools/tumblers/chuck.py), each color's
  // (the bottle: each top's) cut out and straightened in one framing, so a color or top changes and the print stays put.
  // Stanley's and Corkcicle's (on hold) are the brands' own product photos with their logos painted out (session 14;
  // tools/tumblers/make.py, img/CREDITS.md). Only front photos exist, so the back view shows the same picture. `light`
  // colors take a dark dashed edge; `bare` = uncoated steel. `body` and `camera` say how the photos were taken, so
  // artwork follows the body: its shape in inches (a cone, narrower at the base, standing on the floor with its axis at
  // 0, 0) and the camera, in the same inches, for a photo `size` pixels square. Chuck's photos are taken from a little
  // above and fairly close, so his camera is measured on each photo (from the base's and the rim's ellipses).
  // `spots`: each product's logo spot in millimetres, from Chuck's partner's email (D-219): `side` = [wide, tall, centre's
  // distance from the top], the same spot on the front and the back (one side or both). Chuck measures from the top:
  // `top` is how high the top of the printable body (the rim under the lid or cap) stands above the base, in inches.
  // `pics`: Chuck's other photos of each color (the bottle: of each top), [what it shows, picture], as thumbnails beside
  // the stage.
  var BRANDS = {
    'brawn-and-fox': { name: 'Brawn & Fox', color: 'steel',
      colors: {
        steel: { name: 'Stainless steel', hex: '#B5B0AA', light: true, bare: true },
        black: { name: 'Black', hex: '#242227' },
        white: { name: 'White', hex: '#F2F2F0', light: true }
      },
      // Its sizes (Chuck's sheet, 12 Nov), picked on this page (D-192), each with its own price (D-243, cart.js): the 20 oz
      // in stainless steel, black and white, the 30 oz in stainless steel (D-244). Seen from a little above, his tumblers
      // stand taller in the frame than the old straight-on pictures: the 20 oz is framed to stand as tall as the old one
      // did (180 pixels per inch against 185), the 30 oz to reach just under the stage's top (171), so it stands about 9%
      // wider than the 20 oz and taller.
      sizes: { '20oz': { name: '20 oz tumbler', title: '20 oz', note: 'Tumbler', spots: { side: [100, 50, 60] }, colors: ['steel', 'black', 'white'] },
        '30oz': { name: '30 oz tumbler', title: '30 oz', note: 'Tumbler', spots: { side: [80, 80, 50] }, colors: ['steel'],
          hint: 'The 30 oz comes in stainless steel.',
          photo: 'img/tumbler-brawn-and-fox-30oz-{color}.webp', top: 8.24, body: { shape: 'cone', height: 7.493, rBottom: 1.664, rTop: 2.033 },
          camera: { size: 1600, fov: 12.9041, eye: [0, 20.47, 40.059], target: [0, 4.047, 0] },
          pics: { steel: [['lying down, without its lid', 'tumbler-brawn-and-fox-30oz-steel-open'], ['lying down, its base', 'tumbler-brawn-and-fox-30oz-steel-base'],
            ['its base, end on', 'tumbler-brawn-and-fox-30oz-steel-bottom'], ['its slide lid, from the side', 'tumbler-brawn-and-fox-30oz-lid-side'],
            ['its slide lid, from above', 'tumbler-brawn-and-fox-lid']] } } },
      photo: 'img/tumbler-brawn-and-fox-20oz-{color}.webp', top: 7.08,
      body: { shape: 'cone', height: 6.652, rBottom: 1.601, rTop: 1.775 },
      camera: { size: 1600, fov: 12.9536, eye: [0, 16.256, 38.339], target: [0, 3.692, 0] },
      pics: {
        steel: [['lying down, without its lid', 'tumbler-brawn-and-fox-20oz-steel-open'], ['lying down, its base', 'tumbler-brawn-and-fox-20oz-steel-base'], ['its slide lid, from above', 'tumbler-brawn-and-fox-lid']],
        black: [['lying down, without its lid', 'tumbler-brawn-and-fox-20oz-black-open'], ['lying down, its base', 'tumbler-brawn-and-fox-20oz-black-base'], ['its slide lid, from above', 'tumbler-brawn-and-fox-lid']],
        white: [['lying down, without its lid', 'tumbler-brawn-and-fox-20oz-white-open'], ['its slide lid, from above', 'tumbler-brawn-and-fox-lid']]
      } },
    // The Brawn & Fox 20 oz water bottle, its own product (D-193, D-243; owner, 19 Nov: "since it's not a tumbler, we
    // should have like a separate product for that"), white (D-244), with a flip top or a slide top, picked on its page
    // (D-245: Chuck, "it comes with a slide top and a flip top"); the picture shows the top picked. Both tops' photos are
    // framed alike, the bottle at its own scale so the flip top's handle fits; its body is the straight part, so its top is
    // where the cap or lid starts.
    'brawn-and-fox-bottle': { name: 'Brawn & Fox', title: 'Brawn & Fox 20 oz water bottle', thing: '20 oz water bottle', step: 'Bottle',
      one: 'water bottle', many: 'water bottles', color: 'white',
      tops: { flip: { name: 'Flip top', note: 'Spout and handle' }, slide: { name: 'Slide top', note: 'Clear sliding lid' } },
      spots: { side: [75, 75, 70] },
      colors: { white: { name: 'White', hex: '#F2F2F0', light: true } },
      photo: 'img/bottle-brawn-and-fox-{color}-{top}.webp', top: 8.34,
      body: { shape: 'cone', height: 8.12, rBottom: 1.525, rTop: 1.475 },
      camera: { size: 1600, fov: 30.0812, eye: [0, 12.026, 24.812], target: [0, 5.784, 0] },
      pics: {
        flip: [['its flip top', 'bottle-brawn-and-fox-flip-top'],
          ['lying down, without its top', 'bottle-brawn-and-fox-white-open'], ['lying down, its base', 'bottle-brawn-and-fox-white-base']],
        slide: [['its slide top, from above', 'tumbler-brawn-and-fox-lid'], ['lying down, without its top', 'bottle-brawn-and-fox-white-open'],
          ['lying down, its base', 'bottle-brawn-and-fox-white-base']]
      } },
    stanley: { hold: 'D-194', name: 'Stanley', color: 'steel',
      colors: {
        steel: { name: 'Stainless Steel Ash', hex: '#B9BCBE', light: true, bare: true },
        white: { name: 'Frost', hex: '#ECECE8', light: true },
        black: { name: 'Black', hex: '#232323' },
        green: { name: 'Dried Pine', hex: '#7E8F6E' }
      },
      photo: 'img/tumbler-stanley-{color}.webp', steel: 'img/tumbler-stanley-bare.webp', center: 3.3,
      body: { shape: 'cone', height: 6.353, rBottom: 1.3, rTop: 1.772 },
      camera: { size: 1600, fov: 1.8108, eye: [0, 4.131, 300], target: [0, 4.131, 0] } },
    corkcicle: { hold: 'D-194', name: 'Corkcicle', color: 'white',
      colors: {
        white: { name: 'Gloss White', hex: '#F3F3F1', light: true },
        black: { name: 'Matte Black', hex: '#3A3B3D' },
        navy: { name: 'Gloss Midnight Navy', hex: '#1C2550' },
        oat: { name: 'Oat Milk', hex: '#E8E3D8', light: true }
      },
      photo: 'img/tumbler-corkcicle-{color}.webp', steel: 'img/tumbler-corkcicle-bare.webp', center: 3.2,
      body: { shape: 'cone', height: 6.106, rBottom: 1.35, rTop: 1.772 },
      camera: { size: 1600, fov: 1.7421, eye: [0, 3.974, 300], target: [0, 3.974, 0] } }
  };
  var brand = (function () {
    var q = new URLSearchParams(location.search), b = q.get('brand'), code = q.get('design'), d = null;
    try { d = code && (JSON.parse(localStorage.getItem('honors-recent-designs') || '[]') || []).filter(function (x) { return x.code === code; })[0]; } catch (e) { d = null; }
    var open = function (k) { return BRANDS[k] && !BRANDS[k].hold; };   // Stanley and Corkcicle are on hold (D-194)
    if (d && d.product === ACCESSORY.product && open(d.brand)) b = d.brand;
    return open(b) ? b : 'brawn-and-fox';
  })();
  var BRAND = BRANDS[brand], TITLE = BRAND.title || BRAND.name + ' tumbler';
  ['colors', 'photo', 'body', 'camera'].forEach(function (k) { ACCESSORY[k] = BRAND[k]; });
  ACCESSORY.areas.forEach(function (a) { a.center = BRAND.center; });
  ACCESSORY.name = TITLE;
  ACCESSORY.start.color = BRAND.color;
  var SIZES = BRAND.sizes || null;
  // An event pack's tumbler (pack mode, ?pack=, shared/pack-flow.js; D-263): its own size, The First Tee's 20 oz, The
  // Member's and The Honor's 30 oz (?size=), opened at it and kept there. Without ?pack= the page is as it always is.
  var PACK_SIZE = (function () { var q = new URLSearchParams(location.search), z = q.get('size'); return q.get('pack') && SIZES && SIZES[z] ? z : null; })();
  if (SIZES) ACCESSORY.start.size = PACK_SIZE || Object.keys(SIZES)[0];
  function sizeOf(state) { return SIZES ? SIZES[state.size] || SIZES[Object.keys(SIZES)[0]] : null; }
  // The colors the size comes in (the 30 oz: stainless steel only, D-244); the bottle's tops (D-245), the first opens.
  function colorsOf(state) { var s = state && sizeOf(state); return (s && s.colors) || Object.keys(BRAND.colors); }
  var TOPS = BRAND.tops || null, topNow = TOPS ? Object.keys(TOPS)[0] : '';
  if (TOPS) ACCESSORY.start.top = topNow;
  // How the quantity reads: tumblers, or the product's own word (water bottles, D-193).
  function noun(state, n) { var s = state && sizeOf(state); return n === 1 ? (s && s.one) || BRAND.one || 'tumbler' : (s && s.many) || BRAND.many || 'tumblers'; }
  document.title = TITLE + ' | Honors (A. Clean)';
  // The brand's colors as swatches, before the designer wires them up (the product's color, not the print color).
  (function () {
    var root = document.querySelector('.swatches[aria-labelledby="color-label"]'); if (!root) return;
    root.innerHTML = Object.keys(BRAND.colors).map(function (k) {
      var c = BRAND.colors[k];
      return '<button type="button" class="swatch" data-color="' + k + '" aria-label="' + c.name + '" aria-pressed="' + (k === BRAND.color) + '"><span style="background:' + c.hex + '"></span></button>';
    }).join('');
    var name = document.getElementById('color-name'); if (name) name.textContent = BRAND.colors[BRAND.color].name;
  })();

  var A = ACCESSORY, PX_PER_IN = 200, SAFE = 0.06;
  var FONTS = {
    classic: "'Marcellus', Georgia, serif", block: "'Alfa Slab One', Georgia, serif",
    script: "'Pinyon Script', cursive", clean: "'Figtree', 'Helvetica Neue', sans-serif"
  };
  var FONT_NAMES = { classic: 'Classic', block: 'Block', script: 'Script', clean: 'Clean' };
  var MIN_CAP_INCHES = 0.1;   // capitals smaller than this lose their detail when printed
  var SHARP_PPI = 220;        // a logo needs about 220 pixels per inch across its spot to print sharp

  function byId(id) { return document.getElementById(id); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  // The print areas for the product (and size) on the page: Brawn & Fox's from their spots in millimetres (D-219), measured
  // from the top of the body, one side or both (no full wrap, D-242); Stanley and Corkcicle's the old example areas. Built
  // once per size.
  var built = {};
  function spotsOf(state) { var s = state && sizeOf(state); return (s && s.spots) || BRAND.spots || null; }
  function areas(state) {
    var spots = spotsOf(state);
    if (!spots) return A.areas;
    var key = (state && state.size) || 'one';
    if (built[key]) return built[key];
    use(state);
    var top = TOP, side = spots.side, w = side[0] / MM, h = side[1] / MM, c = top - side[2] / MM;
    var one = function (id, name, note, view) {
      return { id: id, key: key + ':' + id, name: name, note: note, view: view, width: w, height: h, center: c, mm: [side[0], side[1]], method: 'print' };
    };
    return (built[key] = [one('front', 'Front', 'The side facing you', 'front'), one('back', 'Back', 'The opposite side', 'back')]);
  }
  function areaById(state, id) { return areas(state).filter(function (a) { return a.id === id; })[0]; }
  function areasOn(state) { return areas(state).filter(function (a) { return state.areas.indexOf(a.id) !== -1; }); }
  function photoUrl(color, view, model, top) { return (model || shown).photo.replace('{color}', color).replace('{view}', view).replace('{top}', top || topNow); }
  // Sizes as the buyer reads them: inches first (one decimal, no trailing .0), then Chuck's millimetres.
  function inches(n) { return String(Math.round(n * 10) / 10); }
  function sizeText(area) {
    var inch = inches(area.width) + ' × ' + inches(area.height) + ' in';
    return area.mm ? inch + ' (' + area.mm[0] + ' × ' + area.mm[1] + ' mm)' : area.width + ' × ' + area.height + ' in';
  }
  // The pixels a logo needs across this area to print sharp (about 220 per inch), rounded up to the next ten.
  function sharpPx(inch) { return Math.ceil(inch * SHARP_PPI / 10) * 10; }

  // ---- The camera: where a point on the body lands in the photo, and which point of the body a pixel shows ----
  function camOf(c) {
    var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; };
    var norm = function (a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
    var cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
    var f = norm(sub(c.target, c.eye)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
    return { E: c.eye, f: f, r: r, u: u, t: Math.tan(c.fov * Math.PI / 360), half: c.size / 2, size: c.size };
  }
  // The picture on show and how it was taken: the size's own (the 30 oz's) or the brand's. `use` switches the camera, the
  // body and its top (the top of the printable body) before anything is measured or drawn.
  function modelOf(state) {
    var s = state && sizeOf(state), own = s && s.photo;
    return { key: own ? state.size : 'brand', photo: own ? s.photo : A.photo, body: (own && s.body) || A.body, camera: (own && s.camera) || A.camera,
      top: own ? s.top : BRAND.top, pics: (own ? s.pics : BRAND.pics) || {} };
  }
  var cam, B, SLOPE, TOP, shown = null;
  function use(state) {
    var m = modelOf(state);
    if (shown && shown.key === m.key) return;
    shown = m; cam = camOf(m.camera); B = m.body; SLOPE = (B.rTop - B.rBottom) / B.height; TOP = m.top || B.height;
  }
  use(A.start);
  function radiusAt(y) { return B.rBottom + SLOPE * y; }
  function project(theta, y) {
    var rr = radiusAt(y), d = [rr * Math.sin(theta) - cam.E[0], y - cam.E[1], rr * Math.cos(theta) - cam.E[2]];
    var z = d[0] * cam.f[0] + d[1] * cam.f[1] + d[2] * cam.f[2];
    return [cam.half + (d[0] * cam.r[0] + d[1] * cam.r[1] + d[2] * cam.r[2]) / z / cam.t * cam.half,
      cam.half - (d[0] * cam.u[0] + d[1] * cam.u[1] + d[2] * cam.u[2]) / z / cam.t * cam.half];
  }
  // An area's outline in the photo, as points around its edge, and the box of pixels it covers.
  function outlinePoints(area) {
    var pts = [], n = 32, half = area.width / 2, y0 = area.center - area.height / 2, y1 = area.center + area.height / 2, i;
    var th = function (y, s) { return s / radiusAt(y); };
    for (i = 0; i <= n; i++) pts.push(project(th(y1, -half + area.width * i / n), y1));
    for (i = 0; i <= n; i++) pts.push(project(th(y1 - area.height * i / n, half), y1 - area.height * i / n));
    for (i = 0; i <= n; i++) pts.push(project(th(y0, half - area.width * i / n), y0));
    for (i = 0; i <= n; i++) pts.push(project(th(y0 + area.height * i / n, -half), y0 + area.height * i / n));
    return pts;
  }
  var geometry = {};
  function geo(area) {
    var id = area.key || area.id;
    if (geometry[id]) return geometry[id];
    var pts = outlinePoints(area), xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var x = Math.max(0, Math.floor(Math.min.apply(null, xs)) - 3), y = Math.max(0, Math.floor(Math.min.apply(null, ys)) - 3);
    var w = Math.min(cam.size, Math.ceil(Math.max.apply(null, xs)) + 3) - x, h = Math.min(cam.size, Math.ceil(Math.max.apply(null, ys)) + 3) - y;
    return (geometry[id] = { outline: pts, x: x, y: y, w: w, h: h });
  }

  // ---- Photos: every color and view loaded once; the coat under an area gives the print its light and shade ----
  var photos = {}, coats = {}, api = null;
  function load(url) {
    if (!photos[url]) {
      var img = new Image();
      photos[url] = img;
      img.onload = function () { if (api) api.render(); };
      img.src = url;
    }
    return photos[url].complete && photos[url].naturalWidth ? photos[url] : null;
  }
  function photo(color, view) { return load(photoUrl(color, view)); }
  // The photo's pixels under an area (only the area's own box is kept), and how bright the coat is where the light
  // falls on it (the 90th percentile of the body's brightness there), so the print darkens where the coat does.
  function coatUnder(area, color) {
    var key = (area.key || area.id) + '|' + color + '|' + topNow;   // the bottle's two tops are two photos
    if (coats[key]) return coats[key];
    var img = photo(color, 'front');
    if (!img) return null;
    var g = geo(area), c = document.createElement('canvas'); c.width = g.w; c.height = g.h;
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, g.x * img.naturalWidth / cam.size, g.y * img.naturalHeight / cam.size, g.w * img.naturalWidth / cam.size, g.h * img.naturalHeight / cam.size, 0, 0, g.w, g.h);
    var d = ctx.getImageData(0, 0, g.w, g.h).data, ls = [];
    for (var i = 0; i < d.length; i += 16) if (d[i + 3] > 250) ls.push(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]);
    ls.sort(function (a, b) { return a - b; });
    return (coats[key] = { data: d, lit: Math.max(40, ls.length ? ls[Math.floor(ls.length * 0.9)] : 230) });
  }

  // ---- The artwork, flat, in its own colors, at 200 pixels per inch ----
  var logoCache = {};
  // An uploaded logo as it prints: in its own colors. A logo without transparency has its white background left as the
  // product (as the golf ball page shows it). Returns the logo, its size as sent and the box around its visible part, or
  // null while loading.
  function logoArt(url) {
    if (logoCache[url]) return logoCache[url].ready ? logoCache[url] : null;
    var entry = logoCache[url] = { ready: false }, img = new Image();
    img.onload = function () {
      var k = Math.min(1, 2048 / Math.max(img.naturalWidth, img.naturalHeight));
      var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
      var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, c.width, c.height);
      var data = g.getImageData(0, 0, c.width, c.height), d = data.data, clear = 0, n = d.length / 4, i;
      for (i = 3; i < d.length; i += 4) if (d[i] < 128) clear++;
      var useAlpha = clear > n * 0.02, x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
      for (i = 0; i < n; i++) {
        var a = d[i * 4 + 3] / 255;
        if (!useAlpha) { a *= Math.max(0, Math.min(1, (0.96 - Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) / 255) / 0.1)); d[i * 4 + 3] = Math.round(a * 255); }
        if (a > 0.16) { var x = i % c.width, y = (i / c.width) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      g.putImageData(data, 0, 0);
      if (x1 < 0) { x0 = y0 = 0; x1 = c.width - 1; y1 = c.height - 1; }
      entry.canvas = c; entry.nw = img.naturalWidth; entry.nh = img.naturalHeight;
      entry.box = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; entry.ready = true;
      if (api) api.render();
    };
    img.src = url;
    return null;
  }
  // The sample logo (pinecrest-logo.jpg) in its own navy, as on the other designers. With its white background kept,
  // the white square prints too.
  function sampleLogo(g, k, white, color) {
    g.save(); g.scale(k, k);
    if (white) { g.fillStyle = '#FFFFFF'; g.fillRect(-78, -78, 156, 156); }
    g.fillStyle = g.strokeStyle = color || SAMPLE_INK;
    g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 64, 0, Math.PI * 2); g.stroke();
    g.beginPath(); [[0, -50], [20, -18], [11, -18], [27, 6], [-27, 6], [-11, -18], [-20, -18]].forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
    g.closePath(); g.fill(); g.fillRect(-5, 6, 10, 11);
    g.textAlign = 'center'; g.font = '700 12px Figtree, sans-serif'; spacing(g, 2); g.fillText('PINECREST', 0, 36);
    g.font = '400 8px Figtree, sans-serif'; g.fillText('GOLF CLUB', 0, 50);
    g.restore();
  }
  function spacing(g, px) { if ('letterSpacing' in g) g.letterSpacing = px + 'px'; }

  var artCanvas = document.createElement('canvas');
  // Paints the artwork for an area of this size, in its colors: a logo in its own, text and monograms in the print
  // color. Answers whether text comes out too small to print well.
  function paintArt(state, area) {
    var W = Math.round(area.width * PX_PER_IN), H = Math.round(area.height * PX_PER_IN);
    if (artCanvas.width !== W || artCanvas.height !== H) { artCanvas.width = W; artCanvas.height = H; }
    var g = artCanvas.getContext('2d', { willReadFrequently: true });
    var m = SAFE * Math.min(W, H);
    var sw = W - 2 * m, sh = H - 2 * m, cx = W / 2, cy = H / 2, fam = FONTS[state.font] || FONTS.classic, small = false;
    var ink = (INKS[state.ink] || INKS.navy).hex;
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
    g.fillStyle = g.strokeStyle = ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; spacing(g, 0);
    if (state.tab === 'logo') {
      var pct = (state.logoSize || 85) / 100;
      if (state.logo.sample) {
        var white = !state.logo.bgRemoved, size = white ? 156 : 132;
        g.save(); g.translate(cx, cy); sampleLogo(g, Math.min(sw, sh) / size * pct, white); g.restore();
      } else if (state.logo.url && !state.logo.isPdf) {
        var art = logoArt(state.logo.url);
        if (art) {
          var b = art.box, s = Math.min(sw / b.w, sh / b.h) * pct;
          g.drawImage(art.canvas, cx - (b.x + b.w / 2) * s, cy - (b.y + b.h / 2) * s, art.canvas.width * s, art.canvas.height * s);
        }
      }
    } else if (state.tab === 'monogram') {
      var letters = state.mono || '';
      if (letters) {
        g.font = '100px ' + fam; spacing(g, 6);
        var mm = g.measureText(letters), mw = mm.actualBoundingBoxLeft + mm.actualBoundingBoxRight, mh = mm.actualBoundingBoxAscent + mm.actualBoundingBoxDescent;
        var k = Math.min(sw / mw, sh * 0.45 / mh);   // a monogram stays under half the area's height
        g.font = Math.round(100 * k) + 'px ' + fam; spacing(g, Math.round(6 * k));
        g.fillText(letters, cx + (mm.actualBoundingBoxLeft - mm.actualBoundingBoxRight) * k / 2, cy + (mm.actualBoundingBoxAscent - mm.actualBoundingBoxDescent) * k / 2);
      }
    } else {
      // Two lines, the second at 72% of the first; the block is as wide as the area allows, and at most 60% as tall.
      var lines = [state.line1 || '', state.line2 || ''].filter(function (t) { return t.trim(); });
      if (lines.length) {
        var scale = [1, 0.72], gap = 26;
        var ms = lines.map(function (t, i) { g.font = (100 * scale[i]) + 'px ' + fam; return g.measureText(t); });
        var bw = Math.max.apply(null, ms.map(function (x) { return x.actualBoundingBoxLeft + x.actualBoundingBoxRight; }));
        var hs = ms.map(function (x) { return x.actualBoundingBoxAscent + x.actualBoundingBoxDescent; });
        var bh = hs.reduce(function (a, c) { return a + c; }, 0) + (lines.length - 1) * gap;
        var kk = Math.min(sw / bw, sh * 0.6 / bh), y = cy - bh * kk / 2;
        lines.forEach(function (t, i) {
          var px = 100 * scale[i] * kk;
          g.font = px + 'px ' + fam;
          g.fillText(t, cx, y + ms[i].actualBoundingBoxAscent * kk);
          y += hs[i] * kk + gap * kk;
          if (px * 0.7 / PX_PER_IN < MIN_CAP_INCHES) small = true;
        });
      }
    }
    return { small: small, data: g.getImageData(0, 0, W, H).data, W: W, H: H };
  }

  // ---- The print: every pixel of the area's box traced back to the point of the body it shows ----
  // (a ray from the camera meeting the cone), then to the artwork there. The ink takes the coat's shading from the photo
  // under it: darker where the coat turns away from the light, and the coat's own shine stays on top.
  function printOn(art, area, color) {
    var g = geo(area), coat = coatUnder(area, color);
    var out = new ImageData(g.w, g.h), o = out.data;
    if (!coat) return { image: out, g: g };
    var E = cam.E, W = art.W, H = art.H, D = art.data, C = coat.data, lit = coat.lit, top = area.center + area.height / 2;
    for (var j = 0; j < g.h; j++) {
      var ny = (cam.half - (g.y + j + 0.5)) / cam.half * cam.t;
      for (var i = 0; i < g.w; i++) {
        var nx = (g.x + i + 0.5 - cam.half) / cam.half * cam.t;
        var dx = cam.f[0] + nx * cam.r[0] + ny * cam.u[0], dy = cam.f[1] + nx * cam.r[1] + ny * cam.u[1], dz = cam.f[2] + nx * cam.r[2] + ny * cam.u[2];
        var r0 = B.rBottom + SLOPE * E[1];
        var a = dx * dx + dz * dz - SLOPE * SLOPE * dy * dy, b = 2 * (E[0] * dx + E[2] * dz - SLOPE * dy * r0), c = E[0] * E[0] + E[2] * E[2] - r0 * r0;
        var disc = b * b - 4 * a * c;
        if (disc < 0) continue;
        var t = (-b - Math.sqrt(disc)) / (2 * a), px = E[0] + t * dx, py = E[1] + t * dy, pz = E[2] + t * dz;
        var th = Math.atan2(px, pz);
        var u = radiusAt(py) * th / area.width + 0.5, v = (top - py) / area.height;
        if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
        // Bilinear sample of the artwork, with the colors weighted by coverage so edges don't darken.
        var sx = u * W - 0.5, sy = v * H - 0.5, x0 = Math.max(0, Math.floor(sx)), y0 = Math.max(0, Math.floor(sy));
        var x1 = Math.min(W - 1, x0 + 1), y1 = Math.min(H - 1, y0 + 1), fx = Math.min(1, Math.max(0, sx - x0)), fy = Math.min(1, Math.max(0, sy - y0));
        var q00 = (y0 * W + x0) * 4, q10 = (y0 * W + x1) * 4, q01 = (y1 * W + x0) * 4, q11 = (y1 * W + x1) * 4;
        var w00 = (1 - fx) * (1 - fy) * D[q00 + 3], w10 = fx * (1 - fy) * D[q10 + 3], w01 = (1 - fx) * fy * D[q01 + 3], w11 = fx * fy * D[q11 + 3];
        var m = w00 + w10 + w01 + w11;
        if (m < 1) continue;
        var p = (j * g.w + i) * 4, L = 0.2126 * C[p] + 0.7152 * C[p + 1] + 0.0722 * C[p + 2];
        if (C[p + 3] < 8) continue;   // only where the photo shows the body (its rounded base and edges)
        var shade = Math.min(1, L / lit), shine = Math.max(0, L - lit) * 0.8;
        for (var ch = 0; ch < 3; ch++) {
          var ink = (D[q00 + ch] * w00 + D[q10 + ch] * w10 + D[q01 + ch] * w01 + D[q11 + ch] * w11) / m;
          o[p + ch] = Math.min(255, ink * shade + shine);
        }
        o[p + 3] = m * C[p + 3] / 255;
      }
    }
    return { image: out, g: g };
  }
  function layerOf(res) {
    var c = document.createElement('canvas'); c.width = res.g.w; c.height = res.g.h;
    c.getContext('2d').putImageData(res.image, 0, 0);
    return c;
  }

  // ---- The stage: the photo for the color and view, the print over it, and the area's outline ----
  var view = null;
  function stage() { return document.querySelector('[data-acc-stage]'); }
  function drawStage(state) {
    var st = stage(); if (!st) return false;
    use(state);
    st.toggleAttribute('data-tall', !!(sizeOf(state) && sizeOf(state).photo));   // the 30 oz stands taller on the stage
    if (!view) view = areasOn(state)[0].view || 'front';
    var area = areas(state).filter(function (a) { return a.view === view; })[0], on = state.areas.indexOf(area.id) !== -1;
    var img = st.querySelector('[data-acc-photo]'), src = photoUrl(state.color, view);
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    photo(state.color, view);
    var canvas = st.querySelector('[data-acc-engrave]'), g = canvas.getContext('2d');
    g.clearRect(0, 0, canvas.width, canvas.height);
    var art = paintArt(state, area);
    if (on) {
      var res = printOn(art, area, state.color);
      g.drawImage(layerOf(res), res.g.x, res.g.y);
    }
    // The area's edge, dashed: light on the dark colors, Pine on the light ones.
    var light = !!A.colors[state.color].light, shape = geo(area);
    g.save(); g.beginPath();
    shape.outline.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
    g.closePath();
    g.setLineDash([12, 9]); g.lineWidth = 3;
    g.strokeStyle = light ? 'rgba(18, 52, 42, ' + (on ? 0.34 : 0.5) + ')' : 'rgba(255, 255, 255, ' + (on ? 0.42 : 0.6) + ')';
    g.stroke(); g.restore();
    var chip = st.querySelector('[data-acc-chip]');
    // On the tall 30 oz the chip runs to two lines: its size stays on one (no-break spaces).
    var size = (area.mm ? inches(area.width) + ' × ' + inches(area.height) : area.width + ' × ' + area.height) + ' in';
    if (st.hasAttribute('data-tall')) size = size.replace(/ /g, '\u00a0');
    chip.textContent = on ? 'Dashed line: the ' + size + ' print area' : 'Nothing is printed on the ' + area.name.toLowerCase();
    $$('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === view)); });
    canvas.setAttribute('aria-label', 'Preview of your ' + (BRAND.one || 'tumbler') + ', ' + A.views[view].toLowerCase() + ' view: ' + describe(state));
    return art.small;
  }

  // The picture the cart and the recent-design cards keep: the first printed side, cropped around the tumbler.
  function snapshot(state) {
    use(state);
    var area = areasOn(state)[0], img = photo(state.color, area.view || 'front');
    if (!img || !coatUnder(area, state.color)) return null;
    var c = document.createElement('canvas'); c.width = 432; c.height = 400;
    var g = c.getContext('2d'), sy = 100, sh = 1440, sw = sh * 432 / 400, sx = cam.half - sw / 2, k = 400 / sh;
    g.drawImage(img, sx * img.naturalWidth / cam.size, sy * img.naturalHeight / cam.size, sw * img.naturalWidth / cam.size, sh * img.naturalHeight / cam.size, 0, 0, 432, 400);
    var res = printOn(paintArt(state, area), area, state.color);
    g.drawImage(layerOf(res), (res.g.x - sx) * k, (res.g.y - sy) * k, res.g.w * k, res.g.h * k);
    try { return c.toDataURL('image/webp', 0.9); } catch (e) { return null; }
  }

  // ---- Words: the design in a sentence, and the panel's own controls ----
  function sides(state) {
    var on = areasOn(state).map(function (a) { return 'the ' + a.name.toLowerCase(); });
    return 'on ' + (on.length > 1 ? on.slice(0, -1).join(', ') + ' and ' + on[on.length - 1] : on[0]);
  }
  function describe(state) {
    var method = METHODS[areasOn(state)[0].method], font = FONT_NAMES[state.font], ink = (INKS[state.ink] || INKS.navy).name.toLowerCase(), what;
    if (state.tab === 'logo') what = 'your logo (' + state.logo.name + ')';
    else if (state.tab === 'monogram') what = 'the monogram “' + (state.mono || '') + '” in ' + ink + ', ' + font + ' lettering';
    else what = '“' + [state.line1, state.line2].filter(Boolean).join(' / ') + '” in ' + ink + ', ' + font + ' lettering';
    var top = TOPS && TOPS[state.top] ? ' with a ' + TOPS[state.top].name.toLowerCase() : '';   // the bottle's top (D-245)
    return A.colors[state.color].name + ' ' + (sizeOf(state) ? sizeOf(state).name : BRAND.thing || 'tumbler') + top + ', ' + method.name + ' ' + sides(state) + ' with ' + what + '.';
  }
  // What printing both sides adds to one side's price, for the size on the page (D-243, cart.js): $3 on the 20 oz, $4 on
  // the 30 oz and the water bottle.
  function bothMore(state) {
    var C = window.HonorsCart, line = { product: A.product, brand: brand, size: state.size };
    return C && C.unitPrice ? C.unitPrice(Object.assign({ areas: ['front', 'back'] }, line)) - C.unitPrice(Object.assign({ areas: ['front'] }, line)) : 0;
  }
  // What the print areas take, under their cards: each side's size and method, and what both sides cost.
  function areasHint(state) {
    var list = areas(state), more = bothMore(state);
    var each = list.map(function (a) { return sizeText(a) + ', ' + METHODS[a.method].name; });
    var same = each.every(function (s) { return s === each[0]; });
    return (same ? 'Each side takes up to ' + each[0] + '.' : list.map(function (a, i) { return a.name + ': ' + each[i] + '.'; }).join(' ')) +
      ' With both on, each side gets the same design' + (more ? ', for $' + more + ' more a ' + (BRAND.one || 'tumbler') + '.' : '.');
  }
  // How many pixels the logo needs across the print area on show, to print sharp.
  function sharpNeed(state) { return sharpPx(areasOn(state)[0].width); }
  function syncControls(state) {
    var size = sizeOf(state);
    if (size) {
      $$('[data-size]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.size === state.size)); });
      byId('size-name').textContent = size.name;
      byId('size-hint').hidden = !size.hint;
      byId('size-hint').textContent = size.hint || '';
      $$('[data-qty-noun]').forEach(function (e) { e.textContent = noun(state, 2); });
    }
    // Only the colors the size comes in are offered (the 30 oz: stainless steel, D-244).
    var offered = colorsOf(state);
    $$('.swatches[aria-labelledby="color-label"] [data-color]').forEach(function (b) { b.style.display = offered.indexOf(b.dataset.color) === -1 ? 'none' : ''; });
    if (TOPS) {
      $$('[data-top]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.top === state.top)); });
      byId('top-name').textContent = TOPS[state.top].name;
    }
    $$('[data-area]').forEach(function (b) {
      var on = state.areas.indexOf(b.dataset.area) !== -1;
      b.setAttribute('aria-pressed', String(on));
    });
    byId('areas-hint').textContent = areasHint(state);
    byId('logo-size').value = String(state.logoSize);
    byId('logo-size-out').textContent = state.logoSize + '%';
    // The print color, for text and monograms (logos print in their own colors).
    var ink = INKS[state.ink] ? state.ink : 'navy';
    $$('[data-ink]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.ink === ink)); });
    var inkName = byId('ink-name'); if (inkName) inkName.textContent = INKS[ink].name;
    // An uploaded logo is low-resolution when it has fewer than about 220 pixels per inch across this print area.
    var logo = state.logo, got = logo && logo.url && logoCache[logo.url];
    if (got && got.ready && !logo.sample && !logo.isPdf && !/\.svg$/i.test(logo.name || '')) logo.lowRes = Math.max(got.nw, got.nh) < sharpNeed(state);
  }
  // The size cards (D-192), for a brand with sizes; otherwise the field stays hidden.
  function buildSizes() {
    var field = document.querySelector('[data-acc-size-field]'); if (!field || !SIZES) return;
    field.hidden = false;
    document.querySelector('[data-acc-sizes]').innerHTML = Object.keys(SIZES).filter(function (k) { return !PACK_SIZE || k === PACK_SIZE; }).map(function (k) {
      return '<button type="button" class="chip acc-size" data-size="' + k + '" aria-pressed="false" aria-label="' + SIZES[k].name + '">' +
        '<span class="chip-title">' + SIZES[k].title + '</span><span class="chip-name">' + SIZES[k].note + '</span></button>';
    }).join('');
    var h = byId('h-2-sub'); if (h) h.textContent = 'Choose its size, color and side.';
  }
  // The bottle's top cards (D-245), as the size cards; otherwise the field stays hidden.
  function buildTops() {
    var field = document.querySelector('[data-acc-top-field]'); if (!field || !TOPS) return;
    field.hidden = false;
    document.querySelector('[data-acc-tops]').innerHTML = Object.keys(TOPS).map(function (k) {
      return '<button type="button" class="chip acc-size" data-top="' + k + '" aria-pressed="false">' +
        '<span class="chip-title">' + TOPS[k].name + '</span><span class="chip-name">' + TOPS[k].note + '</span></button>';
    }).join('');
    var h = byId('h-2-sub'); if (h) h.textContent = 'Choose its top, color and side.';
  }
  // The area cards come from the configuration, so another accessory's areas appear without new markup.
  function buildAreas(state) {
    var root = document.querySelector('[data-acc-areas]');
    if (!root) return;
    var list = areas(state);
    root.innerHTML = list.map(function (a) {
      return '<button type="button" class="chip acc-area" data-area="' + a.id + '" aria-pressed="false">' +
        '<span class="acc-area-top"><span class="chip-title">' + a.name + '</span><span class="acc-tick" aria-hidden="true">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span></span>' +
        '<span class="chip-name">' + a.note + '</span></button>';
    }).join('');
    // One button per view on the stage, to turn the tumbler round (hidden when there's only one view).
    var views = document.querySelector('[data-acc-views]'), keys = Object.keys(A.views);
    if (views) {
      views.innerHTML = keys.map(function (v) { return '<button type="button" data-view="' + v + '" aria-pressed="false">' + A.views[v] + '</button>'; }).join('');
      views.hidden = keys.length < 2;
    }
  }
  // ---- Chuck's other photos beside the stage (D-244), as on the hat, towel and new products' pages: a column of thumbnails
  // left of the stage, your design first, then his other photos of the color picked (the bottle: of the top picked). A
  // photo covers the stage, shown whole, until the buyer clicks Yours or changes the design; a new size, color or top
  // brings the design back with its own photos. ----
  var pics = null;
  function setUpPics() {
    var row = document.querySelector('[data-acc-pics]'), st = stage();
    var real = st && st.querySelector('[data-acc-real]'), chip = st && st.querySelector('[data-acc-real-chip]');
    if (!row || !real) return;
    var current = 'design', key = null, list = [], what = '';
    function show(v) {
      if (!list.some(function (p) { return p[0] === v; })) v = 'design';
      current = v;
      $$('[data-acc-pic]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.accPic === v)); });
      st.classList.toggle('is-real', v !== 'design');
      if (v === 'design') return;
      var p = list.filter(function (x) { return x[0] === v; })[0];
      real.src = 'img/' + p[2] + '.webp';
      real.alt = 'Photo of the ' + what + ', ' + p[1] + ', before your logo';
      if (chip) chip.textContent = 'Photo of the ' + (BRAND.one || 'tumbler') + ', before your logo';
    }
    function sync(state) {
      var m = modelOf(state), k = m.key + '|' + state.color + '|' + topNow;
      if (k === key) return;
      key = k; current = 'design';
      what = A.colors[state.color].name.toLowerCase() + ' ' + (sizeOf(state) ? sizeOf(state).name : BRAND.thing || 'tumbler');
      var yours = photoUrl(state.color, 'front', m).replace(/^img\//, '').replace(/\.webp$/, '');
      list = [['design', 'your design', yours]].concat((m.pics[TOPS ? topNow : state.color] || []).map(function (p, i) { return ['p' + i, p[0], p[1]]; }));
      row.innerHTML = list.map(function (p) {
        return '<button type="button" class="towel-view" data-acc-pic="' + p[0] + '" aria-pressed="' + (p[0] === current) + '" aria-label="' +
          (p[0] === 'design' ? 'Your design on the ' + (BRAND.one || 'tumbler') : 'Photo of the ' + (BRAND.one || 'tumbler') + ', ' + p[1]) + '"><img src="img/' + p[2] + '-thumb.webp" alt="">' +
          (p[0] === 'design' ? '<span class="view-tag">Yours</span>' : '') + '</button>';
      }).join('');
      $$('[data-acc-pic]').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.accPic); }); });
      row.hidden = list.length < 2; row.parentNode.classList.toggle('has-views', list.length > 1);
      show('design');
    }
    pics = { show: show, sync: sync };
  }

  // Review links: mark the one that matches this address (once the designer has tidied it, on the first draw).
  var marked = false;
  function markReview() {
    if (marked) return; marked = true;
    $$('.review-switch a[data-review]').forEach(function (a) {
      if (a.getAttribute('data-review') === location.search) a.setAttribute('aria-current', 'page');
    });
  }

  window.HonorsProduct = {
    product: A.product, name: A.name, noun: A.noun, page: A.page,
    keep: ['areas', 'logoSize', 'brand', 'size', 'ink', 'top'],
    colors: A.colors,
    line: { product: A.product, brand: brand },   // priced by brand from cart.js (D-181)
    priceLine: function (state) { return { areas: state.areas, size: state.size }; },   // Chuck's prices by size and sides (D-243)
    min: A.min,
    minPx: sharpPx(areas(A.start)[0].width),   // about 220 pixels per inch across the first spot; draw() follows the spot on show
    nextLabel: { 1: 'Next: ' + (BRAND.step ? BRAND.step.toLowerCase() : 'tumbler'), 2: 'Next: quantity' },   // the bottle's own step (D-193)
    unit: {
      count: function (n) { return n + ' ' + noun(api && api.state, n); },
      each: function (price) { return '$' + price + ' each'; },
      best: 'You’re getting the best price per tumbler.'
    },
    state: Object.assign({ code: A.code, brand: brand }, A.start),
    draw: function (state) {
      if (!A.colors[state.color]) state.color = Object.keys(A.colors)[0];
      if (SIZES && !SIZES[state.size]) state.size = Object.keys(SIZES)[0];
      if (PACK_SIZE) state.size = PACK_SIZE;   // a pack's tumbler stays its pack's size
      if (colorsOf(state).indexOf(state.color) === -1) state.color = colorsOf(state)[0];   // the 30 oz: stainless steel only
      if (TOPS) { if (!TOPS[state.top]) state.top = Object.keys(TOPS)[0]; topNow = state.top; }
      if (!Array.isArray(state.areas) || !areasOn(state).length) state.areas = [areas(state)[0].id];
      if (!INKS[state.ink]) state.ink = 'navy';
      syncControls(state);
      markReview();
      if (pics) pics.sync(state);
      return drawStage(state);
    },
    design: function (d, state) {
      var shot = snapshot(state);
      Object.assign(d, { product: A.product, brand: brand, areas: state.areas.slice(), logoSize: state.logoSize, ink: state.ink, summary: describe(state), preview: shot, noPreview: !shot });
      if (SIZES) d.size = sizeOf(state) === SIZES[state.size] ? state.size : Object.keys(SIZES)[0];
      if (TOPS) d.top = state.top;   // the bottle's top (D-245), in its summary and its cart line
    },
    init: function (a) {
      api = a;
      buildSizes();
      buildTops();
      buildAreas(a.state);
      setUpPics();
      $$('[data-acc-brand]').forEach(function (e) { e.textContent = BRAND.name; });
      $$('[data-acc-name]').forEach(function (e) { e.textContent = TITLE; });
      // A product with its own words (the water bottle, D-193): its step name and its quantity noun.
      if (BRAND.step) {
        $$('[data-step-marker="2"] .step-name').forEach(function (e) { e.textContent = '2. ' + BRAND.step; });
        var h2 = byId('h-2'); if (h2 && h2.firstChild) h2.firstChild.textContent = BRAND.step + '. ';
      }
      if (BRAND.many) $$('[data-qty-noun]').forEach(function (e) { e.textContent = BRAND.many; });
      // A recent design of another brand opens on its own brand's page rather than in this one.
      document.addEventListener('click', function (e) {
        var link = e.target.closest && e.target.closest('[data-recent-code]'), code = link && link.dataset.recentCode, r = null;
        if (!code) return;
        try { r = (JSON.parse(localStorage.getItem('honors-recent-designs') || '[]') || []).filter(function (x) { return x.code === code; })[0]; } catch (err) { r = null; }
        if (r && r.product === A.product && BRANDS[r.brand] && r.brand !== brand) {
          e.preventDefault(); e.stopPropagation();
          location.href = A.page + '?brand=' + r.brand + '&design=' + encodeURIComponent(code);
        }
      }, true);
      // Only the allowed styles are offered.
      $$('button[data-tab]').forEach(function (b) { if (A.styles.indexOf(b.dataset.tab) === -1) b.hidden = true; });
      // Load every photo now, so a size, color, top or side changes at once.
      (SIZES ? Object.keys(SIZES).map(function (k) { return { size: k }; }) : [a.state]).forEach(function (st) {
        var m = modelOf(st);
        colorsOf(st).forEach(function (c) { (TOPS ? Object.keys(TOPS) : ['']).forEach(function (t) { load(photoUrl(c, 'front', m, t)); }); });
      });
      $$('[data-area]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = b.dataset.area, on = a.state.areas.indexOf(id) !== -1, area = areaById(a.state, id);
          if (on && a.state.areas.length === 1) return;   // one side always stays printed
          var next = on ? a.state.areas.filter(function (x) { return x !== id; })
            : areas(a.state).map(function (x) { return x.id; }).filter(function (x) { return x === id || a.state.areas.indexOf(x) !== -1; });
          if (!on) view = area.view;                       // turn the tumbler to the side just added
          else if (view === area.view) view = areaById(a.state, next[0]).view;
          a.set({ areas: next });
        });
      });
      $$('[data-ink]').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.ink !== a.state.ink) a.set({ ink: b.dataset.ink }); }); });
      $$('[data-size]').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.size !== a.state.size) a.set({ size: b.dataset.size }); }); });
      $$('[data-top]').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.top !== a.state.top) a.set({ top: b.dataset.top }); }); });
      // A change to the design brings it back from a photo, so the buyer sees it.
      var panel = byId('panel');
      if (panel) ['click', 'input'].forEach(function (type) {
        panel.addEventListener(type, function (e) { if (pics && e.target.closest('button, input, select, textarea, label')) pics.show('design'); });
      });
      $$('[data-view]').forEach(function (b) { b.addEventListener('click', function () { view = b.dataset.view; a.render(); }); });
      byId('logo-size').addEventListener('input', function (e) { a.set({ logoSize: Number(e.target.value) }); });
      if (document.fonts) {
        Object.keys(FONTS).forEach(function (k) { document.fonts.load('100px ' + FONTS[k]); });
        document.fonts.load('700 12px Figtree');
        document.fonts.ready.then(function () { a.render(); });
      }
    }
  };
})();

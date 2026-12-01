// The new products' page (UI-61; task 30.6; D-183, D-224, D-248): describes one of Chuck's new products to the shared
// designer (designer.js) and draws it, as the tumbler page (accessory.js) does. One page for the nine products that take
// the buyer's printed logo, each opened on its own product (gear.html?item=<id>; D-137: no product switch on the page,
// the color can change): Pinned's Prism+ rangefinder and its Sound Stick Pro, Sound Stick and Dart 2.0 speakers,
// Grooveit's Brush and its miniG in plastic and in aluminum, and the Stanley and RTIC backpack coolers (Chuck's sheet of
// 12 Nov, D-183), the two coolers on hold for now (RTIC D-253, Stanley D-259). Their prices are Chuck's (cart.js); the
// minimum is 24 (D-201); 5 weeks (D-199).
// The artwork is the buyer's logo, printed in its own colors (D-222), or a line or two of text or a monogram in one print
// color, as on the tumbler page (D-260, which replaces D-224's logo only), on one spot. Chuck has said where it goes on Pinned's
// and Grooveit's products (his form of 25 Nov: D-251, D-252) but not how big ("na"), so on those seven the spot is his
// place, laid out as his pictures show it (D-260), at an example size, and the page says the size is an example. On
// Pinned's the spot is clear of Pinned's script; on Grooveit's it is where Grooveit's own logo is, and that logo is
// painted out of the stage's picture (tools/gear/make.py). The Stanley cooler's spot is still an example (Chuck: "na"),
// clear of Stanley's marks.
// No second side, no full wrap and no add-ons (his sheet: "Add-on: N/A").
// The pictures are the brands' own website photos (D-203), stand-ins until Chuck's (D-248), cut out and framed by
// tools/gear/make.py: each product whole and centred in a 1200 px square, every color in the same place. The print takes
// the light and shade of the photo under it, as on the tumbler page (A-4).
(function () {
  'use strict';

  // Each product: its name and words, its Shop all category (shop.js), its pictures' name (img/gear-<file>-<color>.webp),
  // its colors (named as the photo files are; each swatch's color sampled from its photo; the one it opens on first, a light
  // one where there is one, so the navy sample logo shows), its other photos (shown beside
  // the stage) and its logo spot on the 1200 px picture: the spot's centre (x, y), its turn in degrees, the
  // picture's pixels per inch there (from the product's size, an estimate) and the spot's size in inches. `depth` is how
  // much of the photo's light and shade the print takes (1 = all of it, as on the tumbler; less on a woven fabric, so its
  // weave shows through the ink without dirtying it), and `lit` which of the coat's brightnesses counts as fully lit (the
  // 90th percentile, as on the tumbler; the 60th on fabric, whose weave is mostly shadow). `where` says where the spot is, for the panel;
  // `placed` names the decision that put it there (Chuck's place), and without it the spot is an example. `plain`: the
  // stage's picture has the brand's own logo painted out where the buyer's prints (img/gear-<file>-<color>-plain.webp); the
  // Shop all tile keeps it.
  var USA = 'linear-gradient(135deg, #2B3A63 0 38%, #F4F4F4 38% 62%, #B3262E 62%)';   // Pinned's flag finish
  var ITEMS = {
    // The Prism+ is about 4.1 in long, front to eyepiece: 232 px per inch on its picture. Chuck's place (D-251, D-260):
    // the smooth band round its front end (the lenses' end, x 74 to 298 and y 289 to 915 on the picture), apart from the
    // body that carries Pinned's script. His two pictures, this same side of the same rangefinder, have the artwork
    // running along the band, a quarter turn from Pinned's script, filling the band's height: Pinned's own text option
    // ("SULLY", reading down the band, the letters' tops towards the body) and a customer's logo ("Imperial"). The spot
    // runs the same way as "SULLY" (turned 90 degrees), centred on the band, over 80% of its height and two thirds of its
    // width; a logo, text and a monogram all run along it.
    'prism-plus': {
      name: 'Pinned Prism+ rangefinder', brand: 'Pinned', cat: 'gear', one: 'rangefinder', many: 'rangefinders', code: 'HGS-10461',
      file: 'prism-plus', color: 'white',
      colors: {
        white: { name: 'White', hex: '#F0EFF4', light: true }, navy: { name: 'Navy', hex: '#4F5874' }, red: { name: 'Red', hex: '#E34E4F' },
        black: { name: 'Black', hex: '#46454A' }, usa: { name: 'USA', hex: '#E9E8EB', swatch: USA },
        pink: { name: 'Pink', hex: '#F0C5CC', light: true }, green: { name: 'Green', hex: '#496552' },
        orange: { name: 'Orange', hex: '#FC7F53' }, gray: { name: 'Gray', hex: '#C1C1C2', light: true }, 'royal-blue': { name: 'Royal Blue', hex: '#4151B6' }
      },
      views: [['front-angle', 'from the front'], ['back-angle', 'from the back'], ['eyepiece', 'the eyepiece end']],
      spot: { x: 190, y: 602, turn: 90, ppi: 232, width: 2.16, height: 0.77 }, placed: 'D-251',
      where: 'on the smooth band round the front end, turned to run along it'
    },
    // The Sound Stick Pro is about 8 in tall: 130 px per inch. Pinned's photo shows it three times; the design picture is
    // the side without the screen. Chuck's place (D-251, "on the side"; D-260): his picture has "mike's" at the top of
    // this face's fabric, above Pinned's script, nearly the fabric's width. The fabric runs x 455 to 795 at its top (y 165
    // to 285, narrowing below as the frame curves in) and the script starts at y 420: the spot spans 84% of that width,
    // from just under the fabric's top edge.
    'sound-stick-pro': {
      name: 'Pinned Sound Stick Pro speaker', brand: 'Pinned', cat: 'gear', one: 'speaker', many: 'speakers', code: 'HGS-10462',
      file: 'sound-stick-pro', color: 'gray',
      colors: {
        gray: { name: 'Gray', hex: '#97A0A1', light: true }, red: { name: 'Red', hex: '#A3302F' }, green: { name: 'Green', hex: '#2F4335' },
        usa: { name: 'USA', hex: '#A13030', swatch: USA }, navy: { name: 'Navy', hex: '#2E3544' }, pink: { name: 'Pink', hex: '#D9AFB5', light: true },
        black: { name: 'Black', hex: '#272A29' }
      },
      views: [['screen-map', 'its screen, with a course map'], ['screen-scores', 'its screen, with scores']],
      spot: { x: 615, y: 298, turn: 0, ppi: 130, width: 1.98, height: 1.58, depth: 0.5, lit: 0.6 }, placed: 'D-251',
      where: 'on the side, at the top of the fabric, above Pinned’s name'
    },
    // The Sound Stick is about 7.5 in tall: 141 px per inch up it. Chuck's place (D-251, "on the top of the speaker"; D-260):
    // his picture of the green one, straight on to the side with the buttons, has "XENEX" running across the smooth band
    // at its top end, above the fabric, nearly the face's width, centred over the buttons. The stage shows that side
    // straight on, as his picture does (tools/gear/make.py); the front, with Pinned's script, sits beside it. The face runs
    // x 422 to 777 on the picture; the band from its top (y 72, rounded) to the fabric, which comes up to y 195 at the
    // sides and dips to 277 in the middle. The spot is centred across the band, 79% of the face's width (XENEX is 65%),
    // clear of the rounded top and of the fabric at its ends. The Gray's band is light grey, so its spot is edged in Pine,
    // as on the light colors.
    'sound-stick': {
      name: 'Pinned Sound Stick speaker', brand: 'Pinned', cat: 'gear', one: 'speaker', many: 'speakers', code: 'HGS-10463',
      file: 'sound-stick', color: 'gray',
      colors: {
        gray: { name: 'Gray', hex: '#7E8385', light: true }, green: { name: 'Green', hex: '#37473D' }, pink: { name: 'Pink', hex: '#B7878E', light: true },
        black: { name: 'Black', hex: '#343434' }, red: { name: 'Red', hex: '#C03A3A' }, navy: { name: 'Navy', hex: '#373B47' }
      },
      views: [['front', 'from the front, with Pinned’s name'], ['lying', 'lying down'], ['angle', 'at an angle']],
      spot: { x: 600, y: 172, turn: 0, ppi: 141, width: 1.44, height: 0.77 }, placed: 'D-251',
      where: 'across the smooth band at the top of the speaker, above its buttons'
    },
    // The Dart 2.0 is about 4.5 in across: 215 px per inch (its front a circle 970 px wide, centred at x 596, y 642).
    // Chuck's place (D-251, "In the middle of speaker"; D-260): his pictures have the logo centred between Pinned's badge
    // (down to y 335) and the buttons (from y 945), "Barstool Classic" about half the speaker's width and "White Claw"
    // about two thirds. The spot is centred there, 53% of the width.
    'dart-2': {
      name: 'Pinned Dart 2.0 speaker', brand: 'Pinned', cat: 'gear', one: 'speaker', many: 'speakers', code: 'HGS-10464',
      file: 'dart-2', color: 'gray',
      colors: {
        gray: { name: 'Gray', hex: '#9A9B9B', light: true }, red: { name: 'Red', hex: '#BC3534' }, green: { name: 'Green', hex: '#384D3E' },
        pink: { name: 'Pink', hex: '#DFADB3', light: true }, black: { name: 'Black', hex: '#303030' }, navy: { name: 'Navy', hex: '#3B424F' }
      },
      views: [['front-buttons', 'at an angle'], ['side', 'from the side'], ['back', 'the back']],
      spot: { x: 596, y: 640, turn: 0, ppi: 215, width: 2.48, height: 2.48, depth: 0.5, lit: 0.6 }, placed: 'D-251',
      where: 'in the middle of the front, between Pinned’s badge and the buttons'
    },
    // The Grooveit Brush: 155 px per inch on its picture (its handle about 1.6 in across). Chuck's place (D-252, "It will
    // go where their logo is"): on the smooth oval on the handle, where Grooveit's green "grooveit" word mark and the
    // "The Wet Club Scrub" line under it are. The spot is their area, turned with the mark (D-260): with the brush's head
    // at the bottom, Grooveit's word mark reads up the handle, away from the head (Chuck's picture), so a logo, text or a
    // monogram runs up the oval the same way. The mark itself is painted out of the stage's picture.
    'grooveit-brush': {
      name: 'Grooveit Brush', lede: 'Golf club brush, printed with your logo, text or monogram.', brand: 'Grooveit', cat: 'gear',
      one: 'brush', many: 'brushes', code: 'HGS-10465', file: 'grooveit-brush', color: 'black', bgKept: true, plain: true,
      colors: { black: { name: 'Black', hex: '#222529' } },
      views: [['bristles', 'the bristles'], ['in-hand', 'in hand'], ['on-bag', 'on a golf bag']],
      spot: { x: 660, y: 530, turn: -90, ppi: 155, width: 1.85, height: 0.59, depth: 0.5 }, placed: 'D-252',
      where: 'on the oval on the handle, running up it, in place of Grooveit’s own logo'
    },
    // The miniG (D-260): the current black miniG, clipped to a wedge (a retailer's photo), straight as it is, framed on
    // the miniG with its clip so it fills the stage as the other products do; the wedge behind is cut by the frame
    // (tools/gear/make.py). Its handle stands up from the brush's head, about 2 in from its cap to the head: 317 px per inch
    // on the picture, an estimate. Chuck's place (D-252, "It will go where their logo is"): the oval badge on the handle,
    // where Grooveit's "miniG" runs up it (its letters x 836 to 899, y 436 to 698 on the picture, reading from the head
    // upwards, 3 degrees off upright with the handle). The spot runs up the badge the same way, round the word's letters
    // with a little room, inside the badge's rim and clear of the light bevel down its left side; the word itself is
    // painted out of the stage's picture.
    // The in-hand and on-belt photos sit beside the stage.
    'minig-plastic': {
      name: 'Grooveit miniG club brush, plastic', brand: 'Grooveit', cat: 'gear', one: 'brush', many: 'brushes', code: 'HGS-10466',
      file: 'minig', color: 'black', bgKept: true, plain: true,
      colors: { black: { name: 'Black', hex: '#151615' } },
      views: [['in-hand', 'in hand'], ['on-belt', 'on a belt']],
      spot: { x: 858, y: 575, turn: -93, ppi: 317.4, width: 0.86, height: 0.5, depth: 0.5 }, placed: 'D-252',
      where: 'on the oval badge on the handle, running up it, in place of Grooveit’s own “miniG”'
    },
    'minig-aluminum': {
      name: 'Grooveit miniG club brush, aluminum', brand: 'Grooveit', cat: 'gear', one: 'brush', many: 'brushes', code: 'HGS-10467',
      file: 'minig', color: 'black', bgKept: true, plain: true, photoNote: 'The photos show the plastic miniG for now.',
      colors: { black: { name: 'Black', hex: '#151615' } },
      views: [['in-hand', 'in hand'], ['on-belt', 'on a belt']],
      spot: { x: 858, y: 575, turn: -93, ppi: 317.4, width: 0.86, height: 0.5, depth: 0.5 }, placed: 'D-252',
      where: 'on the oval badge on the handle, running up it, in place of Grooveit’s own “miniG”'
    },
    // The Madeleine is about 11 in wide: 64 px per inch. An example spot (Chuck: "na"): on the front, below the zip,
    // clear of Stanley's bear and name above it.
    // Hidden for now (D-259: the owner, "lets also hide stanely cooler for now"), as RTIC is (D-253):
    // ?item=stanley-madeleine opens the first product instead. Kept for when it comes back.
    'stanley-madeleine': { hold: 'D-259',
      name: 'Stanley Madeleine backpack cooler', brand: 'Stanley', cat: 'gear', one: 'cooler', many: 'coolers', code: 'HGS-10468',
      file: 'stanley-madeleine', color: 'black', bgKept: true,
      colors: { black: { name: 'Black', hex: '#262525' } },
      views: [['back', 'the back'], ['open', 'open'], ['detail', 'a strap up close']],
      spot: { x: 610, y: 830, turn: 0, ppi: 64, width: 4, height: 4, depth: 0.45, lit: 0.6 },
      where: 'on the front, below the zip and Stanley’s name'
    },
    // RTIC's backpack is about 17.5 in tall: 59 px per inch. The spot is on the front pocket, below its zip, where the
    // promo site's sample print was (painted out, tools/gear/make.py), clear of RTIC's badge above it.
    // On hold (D-253: Chuck hasn't locked in RTIC; the owner took it off the site): ?item=rtic-backpack opens the first
    // product instead. Kept for when Chuck brings it back, as the Stanley tumbler was (D-194).
    'rtic-backpack': { hold: 'D-253',
      name: 'RTIC backpack cooler', brand: 'RTIC', cat: 'gear', one: 'cooler', many: 'coolers', code: 'HGS-10469',
      file: 'rtic-backpack', color: 'black', bgKept: true,
      colors: { black: { name: 'Black', hex: '#1F1F1F' } },
      views: [['side', 'from the side, open']],
      spot: { x: 610, y: 975, turn: 0, ppi: 59, width: 4.5, height: 3, depth: 0.45, lit: 0.6 },
      where: 'on the front pocket, below its zip and RTIC’s badge'
    }
  };

  var ITEM_IDS = Object.keys(ITEMS).filter(function (k) { return !ITEMS[k].hold; });   // products on hold aren't offered
  // The product asked for (?item=); a saved design (?design=) opens on its own product; none or unknown opens the first.
  var item = (function () {
    var q = new URLSearchParams(location.search), id = q.get('item'), code = q.get('design'), d = null;
    try { d = code && (JSON.parse(localStorage.getItem('honors-recent-designs') || '[]') || []).filter(function (x) { return x.code === code; })[0]; } catch (e) { d = null; }
    if (d && ITEMS[d.product]) id = d.product;
    return ITEMS[id] && !ITEMS[id].hold ? id : ITEM_IDS[0];
  })();
  var I = ITEMS[item], SP = I.spot, PAGE = 'gear.html';
  var SIZE = 1200, SAFE = 0.06, SHARP_PPI = 220;
  // Text and monograms: the tumbler page's four lettering styles (accessory.js) and its print colors, the golf ball page's
  // six, plus White (D-260: the six have none for the black and navy products; Pinned's own text option offers white).
  var FONTS = {
    classic: "'Marcellus', Georgia, serif", block: "'Alfa Slab One', Georgia, serif",
    script: "'Pinyon Script', cursive", clean: "'Figtree', 'Helvetica Neue', sans-serif"
  };
  var FONT_NAMES = { classic: 'Classic', block: 'Block', script: 'Script', clean: 'Clean' };
  var INKS = {
    black: { name: 'Black', hex: '#1A1B1F' }, navy: { name: 'Navy', hex: '#1F2E55' }, oxblood: { name: 'Oxblood', hex: '#6B1E2A' },
    red: { name: 'Red', hex: '#C8262B' }, green: { name: 'Green', hex: '#1E5B3F' }, gold: { name: 'Gold', hex: '#9A7128' },
    white: { name: 'White', hex: '#FFFFFF' }
  };
  // The print color a product starts with shows on the color it opens on: navy on a light one, white on a dark one.
  var START_INK = I.colors[I.color].light ? 'navy' : 'white';
  var MIN_CAP_INCHES = 0.1;   // capitals smaller than this lose their detail when printed (as on the tumbler page)
  // A spot on a face the photo sees at a slant is drawn narrower (or shorter) than its inches: [across, up].
  var SQ = Array.isArray(SP.squeeze) ? SP.squeeze : [SP.squeeze || 1, 1];

  function byId(id) { return document.getElementById(id); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function inches(n) { return String(Math.round(n * 10) / 10); }
  function sizeText() { return inches(SP.width) + ' × ' + inches(SP.height) + ' in'; }
  // What prints, as the panel and the chip name it: the logo, the text or the monogram.
  function noun(state) { return state.tab === 'text' ? 'text' : state.tab === 'monogram' ? 'monogram' : 'logo'; }
  function spacing(g, px) { if ('letterSpacing' in g) g.letterSpacing = px + 'px'; }
  // The pixels a logo needs across the spot to print sharp (about 220 per inch), rounded up to the next ten.
  function sharpPx() { return Math.ceil(Math.max(SP.width, SP.height) * SHARP_PPI / 10) * 10; }

  document.title = I.name + ' | Honors (A. Clean)';
  // The product's colors as swatches, before the designer wires them up. USA is Pinned's flag finish: its swatch shows
  // the flag's red, white and blue.
  (function () {
    var root = document.querySelector('.swatches[aria-labelledby="color-label"]'); if (!root) return;
    root.innerHTML = Object.keys(I.colors).map(function (k) {
      var c = I.colors[k], bg = c.swatch || c.hex;
      return '<button type="button" class="swatch" data-color="' + k + '" aria-label="' + c.name + '" aria-pressed="' + (k === I.color) + '"><span style="background:' + bg + '"></span></button>';
    }).join('');
    var name = byId('color-name'); if (name) name.textContent = I.colors[I.color].name;
  })();

  // ---- Pictures: every color's design picture loaded once; the coat under the spot gives the print its light and shade ----
  var photos = {}, coats = {}, api = null;
  function photoUrl(color, view) { return 'img/gear-' + I.file + '-' + color + (view ? '-' + view : '') + '.webp'; }
  function load(url) {
    if (!photos[url]) {
      var img = new Image();
      photos[url] = img;
      img.onload = function () { if (api) api.render(); };
      img.src = url;
    }
    return photos[url].complete && photos[url].naturalWidth ? photos[url] : null;
  }
  // The design picture: where the buyer's logo replaces the brand's own (`plain`), the one with that logo painted out.
  function designUrl(color) { return photoUrl(color, I.plain ? 'plain' : null); }
  function photo(color) { return load(designUrl(color)); }

  // The spot's four corners on the picture, and the box of pixels round it.
  function corners() {
    var w = SP.width * SP.ppi * SQ[0] / 2, h = SP.height * SP.ppi * SQ[1] / 2, t = SP.turn * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
    return [[-w, -h], [w, -h], [w, h], [-w, h]].map(function (p) { return [SP.x + p[0] * c - p[1] * s, SP.y + p[0] * s + p[1] * c]; });
  }
  var BOX = (function () {
    var pts = corners(), xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var x = Math.max(0, Math.floor(Math.min.apply(null, xs)) - 2), y = Math.max(0, Math.floor(Math.min.apply(null, ys)) - 2);
    return { x: x, y: y, w: Math.min(SIZE, Math.ceil(Math.max.apply(null, xs)) + 2) - x, h: Math.min(SIZE, Math.ceil(Math.max.apply(null, ys)) + 2) - y };
  })();
  // The picture's pixels under the spot, how bright the coat is where the light falls on it (the 90th percentile of its
  // brightness there), so the print darkens where the coat does, and how bright it is typically (the median), for light
  // inks (printOn).
  function coatUnder(color) {
    if (coats[color]) return coats[color];
    var img = photo(color);
    if (!img) return null;
    var c = document.createElement('canvas'); c.width = BOX.w; c.height = BOX.h;
    var g = c.getContext('2d', { willReadFrequently: true }), k = img.naturalWidth / SIZE;
    g.drawImage(img, BOX.x * k, BOX.y * k, BOX.w * k, BOX.h * k, 0, 0, BOX.w, BOX.h);
    var d = g.getImageData(0, 0, BOX.w, BOX.h).data, ls = [];
    for (var i = 0; i < d.length; i += 16) if (d[i + 3] > 250) ls.push(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]);
    ls.sort(function (a, b) { return a - b; });
    return (coats[color] = { data: d, lit: Math.max(24, ls.length ? ls[Math.floor(ls.length * (SP.lit || 0.9))] : 200),
      mid: Math.max(24, ls.length ? ls[Math.floor(ls.length * 0.5)] : 200) });
  }

  // ---- The artwork, flat, at the picture's scale: the buyer's logo in its own colors, or text or a monogram in the print
  // color ----
  var logoCache = {};
  // An uploaded logo as it prints: in its own colors. A logo without transparency has its white background left as the
  // product (as the other designers show it). Returns the logo and the box round its visible part, or null while loading.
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
  function sampleLogo(g, k, white) {
    g.save(); g.scale(k, k);
    if (white) { g.fillStyle = '#FFFFFF'; g.fillRect(-78, -78, 156, 156); }
    g.fillStyle = g.strokeStyle = '#1F2E55';
    g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 64, 0, Math.PI * 2); g.stroke();
    g.beginPath(); [[0, -50], [20, -18], [11, -18], [27, 6], [-27, 6], [-11, -18], [-20, -18]].forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
    g.closePath(); g.fill(); g.fillRect(-5, 6, 10, 11);
    g.textAlign = 'center'; g.font = '700 12px Figtree, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '2px'; g.fillText('PINECREST', 0, 36);
    g.font = '400 8px Figtree, sans-serif'; g.fillText('GOLF CLUB', 0, 50);
    g.restore();
  }
  // The artwork painted into the spot, drawn twice as fine as the picture so small logos and letters keep their edges.
  // Text and monograms are fitted to the spot's width and height (inside its margin), the way Pinned's own text fills the
  // rangefinder's band ("SULLY", D-260); a second line is 72% of the first, as on the tumbler page. Answers whether the
  // text comes out too small to print well.
  var ART_K = 2, artCanvas = document.createElement('canvas');
  function paintArt(state) {
    var W = Math.round(SP.width * SP.ppi * ART_K), H = Math.round(SP.height * SP.ppi * ART_K);
    if (artCanvas.width !== W || artCanvas.height !== H) { artCanvas.width = W; artCanvas.height = H; }
    var g = artCanvas.getContext('2d', { willReadFrequently: true });
    var m = SAFE * Math.min(W, H), sw = W - 2 * m, sh = H - 2 * m, pct = (state.logoSize || 85) / 100, small = false;
    var cx = W / 2, cy = H / 2, fam = FONTS[state.font] || FONTS.classic, ink = (INKS[state.ink] || INKS[START_INK]).hex;
    g.clearRect(0, 0, W, H);
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; spacing(g, 0);
    if (state.tab === 'monogram') {
      var letters = state.mono || '';
      if (letters) {
        g.font = '100px ' + fam; spacing(g, 6);
        var mm = g.measureText(letters), mw = mm.actualBoundingBoxLeft + mm.actualBoundingBoxRight, mh = mm.actualBoundingBoxAscent + mm.actualBoundingBoxDescent;
        var k = Math.min(sw / mw, sh / mh);
        g.font = Math.round(100 * k) + 'px ' + fam; spacing(g, Math.round(6 * k));
        g.fillText(letters, cx + (mm.actualBoundingBoxLeft - mm.actualBoundingBoxRight) * k / 2, cy + (mm.actualBoundingBoxAscent - mm.actualBoundingBoxDescent) * k / 2);
      }
    } else if (state.tab === 'text') {
      var lines = [state.line1 || '', state.line2 || ''].filter(function (t) { return t.trim(); });
      if (lines.length) {
        var scale = [1, 0.72], gap = 26;
        var ms = lines.map(function (t, i) { g.font = (100 * scale[i]) + 'px ' + fam; return g.measureText(t); });
        var bw = Math.max.apply(null, ms.map(function (x) { return x.actualBoundingBoxLeft + x.actualBoundingBoxRight; }));
        var hs = ms.map(function (x) { return x.actualBoundingBoxAscent + x.actualBoundingBoxDescent; });
        var bh = hs.reduce(function (a, c) { return a + c; }, 0) + (lines.length - 1) * gap;
        var kk = Math.min(sw / bw, sh / bh), y = cy - bh * kk / 2;
        lines.forEach(function (t, i) {
          var px = 100 * scale[i] * kk, mt = ms[i];
          g.font = px + 'px ' + fam;
          g.fillText(t, cx + (mt.actualBoundingBoxLeft - mt.actualBoundingBoxRight) * kk / 2, y + mt.actualBoundingBoxAscent * kk);
          y += hs[i] * kk + gap * kk;
          if (px * 0.7 / (SP.ppi * ART_K) < MIN_CAP_INCHES) small = true;
        });
      }
    } else if (state.logo.sample) {
      var white = !state.logo.bgRemoved, size = white ? 156 : 132;
      g.save(); g.translate(W / 2, H / 2); sampleLogo(g, Math.min(sw, sh) / size * pct, white); g.restore();
    } else if (state.logo.url && !state.logo.isPdf) {
      var art = logoArt(state.logo.url);
      if (art) {
        var b = art.box, s = Math.min(sw / b.w, sh / b.h) * pct;
        g.drawImage(art.canvas, W / 2 - (b.x + b.w / 2) * s, H / 2 - (b.y + b.h / 2) * s, art.canvas.width * s, art.canvas.height * s);
      }
    }
    // One color for the logo (owner, 26 Nov): its dark parts take the ink, its white parts aren't printed.
    if (state.tab === 'logo' && state.logoInk && state.logoInk !== 'full' && INKS[state.logoInk]) {
      var hex = INKS[state.logoInk].hex, ir = parseInt(hex.substr(1, 2), 16), ig = parseInt(hex.substr(3, 2), 16), ib = parseInt(hex.substr(5, 2), 16);
      var im = g.getImageData(0, 0, W, H), px = im.data;
      for (var q = 0; q < px.length; q += 4) {
        if (!px[q + 3]) continue;
        var lum = (0.299 * px[q] + 0.587 * px[q + 1] + 0.114 * px[q + 2]) / 255;
        px[q + 3] = Math.round(px[q + 3] * Math.min(1, (1 - lum) * 1.6)); px[q] = ir; px[q + 1] = ig; px[q + 2] = ib;
      }
      g.putImageData(im, 0, 0);
    }
    return { small: small, data: g.getImageData(0, 0, W, H).data, W: W, H: H };
  }

  // ---- The print: every pixel of the spot's box traced back to the spot (turned with it), then to the artwork there
  // (a logo, text or a monogram alike).
  // The ink takes the coat's shading from the photo under it: darker where the coat turns away from the light, and the
  // coat's own shine stays on top. Only where the picture shows the product is printed.
  // A light ink (white, or a logo's light colors) is printed solid, as in Chuck's photos (his white "XENEX", Pinned's
  // white "SULLY"; D-260): measured against the coat's brightest part, most of a dark product reads as half lit, which
  // would grey white down towards the product's color. So a light ink is shaded against the coat's typical brightness
  // (its median) and at half the depth: the curve, the folds and a little of the texture still shape it, but it stays
  // near white. Dark inks (lightness up to LIGHT_FROM) are shaded exactly as before; between LIGHT_FROM and LIGHT_TO
  // the two blend. ----
  var LIGHT_FROM = 0.5, LIGHT_TO = 0.85, LIGHT_DEPTH = 0.5;
  function printOn(art, color) {
    var coat = coatUnder(color), out = new ImageData(BOX.w, BOX.h), o = out.data;
    if (!coat) return out;
    var W = art.W, H = art.H, D = art.data, C = coat.data, lit = coat.lit, mid = coat.mid, depth = SP.depth == null ? 1 : SP.depth;
    var t = SP.turn * Math.PI / 180, cs = Math.cos(t), sn = Math.sin(t), k = SP.ppi * ART_K;
    for (var j = 0; j < BOX.h; j++) {
      for (var i = 0; i < BOX.w; i++) {
        var dx = BOX.x + i + 0.5 - SP.x, dy = BOX.y + j + 0.5 - SP.y;
        var u = (dx * cs + dy * sn) / SQ[0] * ART_K / W + 0.5, v = (-dx * sn + dy * cs) / SQ[1] * ART_K / H + 0.5;
        if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
        var p = (j * BOX.w + i) * 4;
        if (C[p + 3] < 8) continue;
        // Bilinear sample of the artwork, with the colors weighted by coverage so edges don't darken.
        var sx = u * W - 0.5, sy = v * H - 0.5, x0 = Math.max(0, Math.floor(sx)), y0 = Math.max(0, Math.floor(sy));
        var x1 = Math.min(W - 1, x0 + 1), y1 = Math.min(H - 1, y0 + 1), fx = Math.min(1, Math.max(0, sx - x0)), fy = Math.min(1, Math.max(0, sy - y0));
        var q00 = (y0 * W + x0) * 4, q10 = (y0 * W + x1) * 4, q01 = (y1 * W + x0) * 4, q11 = (y1 * W + x1) * 4;
        var w00 = (1 - fx) * (1 - fy) * D[q00 + 3], w10 = fx * (1 - fy) * D[q10 + 3], w01 = (1 - fx) * fy * D[q01 + 3], w11 = fx * fy * D[q11 + 3];
        var m = w00 + w10 + w01 + w11;
        if (m < 1) continue;
        var L = 0.2126 * C[p] + 0.7152 * C[p + 1] + 0.0722 * C[p + 2];
        var shade = 1 - depth * (1 - Math.min(1, L / lit)), shine = Math.max(0, L - lit) * 0.8 * depth, ink = [0, 0, 0];
        for (var ch = 0; ch < 3; ch++) ink[ch] = (D[q00 + ch] * w00 + D[q10 + ch] * w10 + D[q01 + ch] * w01 + D[q11 + ch] * w11) / m;
        var light = (0.2126 * ink[0] + 0.7152 * ink[1] + 0.0722 * ink[2]) / 255;
        if (light > LIGHT_FROM) {
          var k = Math.min(1, (light - LIGHT_FROM) / (LIGHT_TO - LIGHT_FROM));
          shade += k * (1 - depth * LIGHT_DEPTH * (1 - Math.min(1, L / mid)) - shade);
        }
        for (ch = 0; ch < 3; ch++) o[p + ch] = Math.min(255, ink[ch] * shade + shine);
        o[p + 3] = m * C[p + 3] / 255;
      }
    }
    return out;
  }
  function layerOf(image) {
    var c = document.createElement('canvas'); c.width = BOX.w; c.height = BOX.h;
    c.getContext('2d').putImageData(image, 0, 0);
    return c;
  }

  // ---- The stage: the design picture for the color, the print over it, and the spot's dashed edge ----
  function stage() { return document.querySelector('[data-gear-stage]'); }
  function drawStage(state) {
    var st = stage(); if (!st) return false;
    var img = st.querySelector('[data-gear-photo]'), src = designUrl(state.color);
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    img.alt = '';
    var canvas = st.querySelector('[data-gear-print]'), g = canvas.getContext('2d'), art = paintArt(state);
    g.clearRect(0, 0, canvas.width, canvas.height);
    if (coatUnder(state.color)) g.drawImage(layerOf(printOn(art, state.color)), BOX.x, BOX.y);
    // The spot's edge, dashed: Pine on the light colors, white on the dark ones.
    var light = !!I.colors[state.color].light, pts = corners();
    g.save(); g.beginPath();
    pts.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.closePath();
    g.setLineDash([10, 7.5]); g.lineWidth = 2.6;
    g.strokeStyle = light ? 'rgba(18, 52, 42, 0.42)' : 'rgba(255, 255, 255, 0.55)';
    g.stroke(); g.restore();
    var chip = st.querySelector('[data-gear-chip]');
    // Chuck's place at an example size (D-251, D-252), or an example spot; named for what prints.
    if (chip) chip.textContent = I.placed ? 'Dashed line: your ' + noun(state) + '’s spot, about ' + sizeText() + ' (the size is an example)' : 'Dashed line: an example ' + noun(state) + ' spot, about ' + sizeText();
    canvas.setAttribute('aria-label', 'Preview of your ' + I.one + ': ' + describe(state));
    return art.small;
  }

  // The picture the cart and the recent-design cards keep: the design picture with the print, on a clear ground.
  function snapshot(state) {
    var img = photo(state.color);
    if (!img || !coatUnder(state.color)) return null;
    var c = document.createElement('canvas'); c.width = 432; c.height = 400;
    var g = c.getContext('2d'), k = 400 / SIZE, x = 16;
    g.drawImage(img, x, 0, 400, 400);
    g.drawImage(layerOf(printOn(paintArt(state), state.color)), x + BOX.x * k, BOX.y * k, BOX.w * k, BOX.h * k);
    try { return c.toDataURL('image/webp', 0.9); } catch (e) { return null; }
  }

  // ---- Words: the design in a sentence (the cart line's description too), in the tumbler page's words ----
  function describe(state) {
    var spot = (I.placed ? 'its spot' : 'the example ' + noun(state) + ' spot') + ', about ' + sizeText() + '.';
    if (state.tab === 'logo') return I.colors[state.color].name + ', your logo (' + state.logo.name + ') printed ' + (state.logoInk && state.logoInk !== 'full' && INKS[state.logoInk] ? 'in ' + INKS[state.logoInk].name.toLowerCase() : 'in full color') + ' on ' + spot;
    var ink = (INKS[state.ink] || INKS[START_INK]).name.toLowerCase(), font = FONT_NAMES[state.font] || 'Classic';
    var what = state.tab === 'monogram' ? 'the monogram “' + (state.mono || '') + '”' : '“' + [state.line1, state.line2].filter(Boolean).join(' / ') + '”';
    return I.colors[state.color].name + ', with ' + what + ' in ' + ink + ', ' + font + ' lettering, printed on ' + spot;
  }

  // ---- Real photos beside the stage (as on the hat and towel pages, D-148; owner's rule 10): a column of thumbnails
  // left of the stage, your design first, then the brand's other photos of the color picked. A photo covers the stage,
  // shown whole, until the buyer clicks Your design or changes the artwork; a new color swaps the photos. ----
  var views = null;
  function setUpViews() {
    var row = document.querySelector('[data-gear-views]'), st = stage();
    var real = st && st.querySelector('[data-gear-real]'), chip = st && st.querySelector('[data-gear-real-chip]');
    if (!row || !real) return;
    var current = 'design', color = null, list = ['design'].concat(I.views.map(function (v) { return v[0]; }));
    var label = {}; I.views.forEach(function (v) { label[v[0]] = v[1]; });
    function build() {
      row.innerHTML = list.map(function (v) {
        return '<button type="button" class="towel-view" data-gear-view="' + v + '" aria-pressed="' + (v === current) + '" aria-label="' +
          (v === 'design' ? 'Your design on the ' + I.one : 'Photo of the ' + I.one + ', ' + label[v]) + '"><img src="' +
          photoUrl(color, v === 'design' ? 'thumb' : v + '-thumb') + '" alt="">' + (v === 'design' ? '<span class="view-tag">Yours</span>' : '') + '</button>';
      }).join('');
      $$('[data-gear-view]').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.gearView); }); });
      row.hidden = list.length < 2; row.parentNode.classList.toggle('has-views', list.length > 1);
    }
    function show(v) {
      if (list.indexOf(v) === -1) v = 'design';
      current = v;
      $$('[data-gear-view]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.gearView === v)); });
      st.classList.toggle('is-real', v !== 'design');
      if (v === 'design') return;
      real.src = photoUrl(color, v);
      real.alt = 'Photo of the ' + I.colors[color].name + ' ' + I.one + ', ' + label[v] + ', before your logo';
      if (chip) chip.textContent = 'Photo of the ' + I.one + ', before your logo';
    }
    views = { show: show, color: function (c) { if (c === color) return; color = c; build(); show(current); } };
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
    product: item, name: I.name, noun: I.one, page: PAGE,
    keep: ['logoSize', 'ink', 'logoInk'],
    colors: I.colors,
    line: { product: item },   // Chuck's price for the product, from cart.js (D-183)
    min: 24,                   // 24 per design (D-201)
    minPx: sharpPx(),          // about 220 pixels per inch across the spot
    nextLabel: { 1: 'Next: quantity', 2: 'Next: quantity' },
    unit: {
      count: function (n) { return n + ' ' + (n === 1 ? I.one : I.many); },
      each: function (price) { return '$' + price + ' each'; },
      best: 'You’re getting the best price per ' + I.one + '.'
    },
    // The sample logo starts with its white background removed, as on the other designers; on a product that comes only
    // in black (`bgKept`) it starts with it kept, so the navy sample shows on the black. Text and monograms start in the
    // tumbler page's words and lettering, in the print color that shows on the product (START_INK).
    state: { code: I.code, tab: 'logo', color: I.color, qty: 48, logoSize: 100, font: 'classic', ink: START_INK, logoInk: I.bgKept ? 'white' : 'full', line1: 'Pinecrest', line2: 'Golf Club', mono: 'PGC',
      logo: { sample: true, name: 'pinecrest-logo.jpg', url: null, bgRemoved: true, lowRes: false, isPdf: false } },
    draw: function (state) {
      if (!I.colors[state.color]) state.color = I.color;
      if (!INKS[state.ink]) state.ink = START_INK;
      byId('logo-size').value = String(state.logoSize);
      byId('logo-size-out').textContent = state.logoSize + '%';
      // The print color, for text and monograms (logos print in their own colors).
      $$('[data-ink]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.ink === state.ink)); });
      var inkName = byId('ink-name'); if (inkName) inkName.textContent = INKS[state.ink].name;
      if (state.logoInk !== 'full' && !INKS[state.logoInk]) state.logoInk = 'full';
      $$('[data-logo-ink]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.logoInk === state.logoInk)); });
      var logoInkName = byId('logo-ink-name'); if (logoInkName) logoInkName.textContent = state.logoInk === 'full' ? 'Full color' : INKS[state.logoInk].name;
      // The spot's words name what prints.
      var n = noun(state);
      $$('[data-gear-noun]').forEach(function (e) { e.textContent = n; });
      $$('[data-gear-noun-cap]').forEach(function (e) { e.textContent = n.charAt(0).toUpperCase() + n.slice(1); });
      // An uploaded logo is low-resolution when it has fewer than about 220 pixels per inch across the spot.
      var logo = state.logo, got = logo && logo.url && logoCache[logo.url];
      if (got && got.ready && !logo.sample && !logo.isPdf && !/\.svg$/i.test(logo.name || '')) logo.lowRes = Math.max(got.nw, got.nh) < sharpPx();
      markReview();
      if (views) views.color(state.color);
      return drawStage(state);
    },
    design: function (d, state) {
      var shot = snapshot(state);
      Object.assign(d, { product: item, method: 'print', logoSize: state.logoSize, ink: state.ink, summary: describe(state), preview: shot, noPreview: !shot });
    },
    init: function (a) {
      api = a;
      setUpViews();
      // The product's own words on the page.
      $$('[data-gear-name]').forEach(function (e) { e.textContent = I.name; });
      $$('[data-gear-lede]').forEach(function (e) { e.textContent = I.lede || 'Printed with your logo, text or monogram.'; });
      $$('[data-gear-brand]').forEach(function (e) { e.textContent = I.brand; });
      $$('[data-gear-cat]').forEach(function (e) { e.textContent = CATS[I.cat]; e.setAttribute('href', 'shop.html?c=' + I.cat); });
      $$('[data-gear-one]').forEach(function (e) { e.textContent = I.one; });
      $$('[data-gear-many]').forEach(function (e) { e.textContent = I.many; });
      // The panel's sentence: where Chuck has put the logo, at an example size, or an example spot (gear.html has both).
      $$('[data-gear-spot]').forEach(function (e) { e.hidden = e.getAttribute('data-gear-spot') !== (I.placed ? 'placed' : 'example'); });
      $$('[data-gear-where]').forEach(function (e) { e.textContent = I.where; });
      $$('[data-gear-size]').forEach(function (e) { e.textContent = sizeText(); });
      var note = byId('gear-photo-note'); if (note) { note.hidden = !I.photoNote; note.textContent = I.photoNote || ''; }
      var dec = byId('qty-dec'), inc = byId('qty-inc');
      if (dec) dec.setAttribute('aria-label', 'One ' + I.one + ' fewer');
      if (inc) inc.setAttribute('aria-label', 'One ' + I.one + ' more');
      var stepper = document.querySelector('.qty-row .stepper'); if (stepper) stepper.setAttribute('aria-label', 'Quantity in ' + I.many);
      // A change to the artwork brings the design back from a photo, so the buyer sees it.
      var block = byId('block-1');
      if (block) ['click', 'input'].forEach(function (type) {
        block.addEventListener(type, function (e) { if (views && e.target.closest('button, input, select, textarea, label')) views.show('design'); });
      });
      $$('[data-color]').forEach(function (b) { b.addEventListener('click', function () { if (views) views.show('design'); }); });
      // A recent design of another of these products opens on its own product's page rather than in this one.
      document.addEventListener('click', function (e) {
        var link = e.target.closest && e.target.closest('[data-recent-code]'), code = link && link.dataset.recentCode, r = null;
        if (!code) return;
        try { r = (JSON.parse(localStorage.getItem('honors-recent-designs') || '[]') || []).filter(function (x) { return x.code === code; })[0]; } catch (err) { r = null; }
        if (r && ITEMS[r.product] && r.product !== item) {
          e.preventDefault(); e.stopPropagation();
          location.href = PAGE + '?item=' + r.product + '&design=' + encodeURIComponent(code);
        }
      }, true);
      // Load every color's picture now, so a color changes at once.
      Object.keys(I.colors).forEach(photo);
      byId('logo-size').addEventListener('input', function (e) { a.set({ logoSize: Number(e.target.value) }); });
      $$('[data-ink]').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.ink !== a.state.ink) a.set({ ink: b.dataset.ink }); }); });
      $$('[data-logo-ink]').forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.logoInk !== a.state.logoInk) a.set({ logoInk: b.dataset.logoInk }); }); });
      if (document.fonts) {
        Object.keys(FONTS).forEach(function (k) { document.fonts.load('100px ' + FONTS[k]); });
        document.fonts.load('700 12px Figtree');
        document.fonts.ready.then(function () { a.render(); });
      }
    }
  };
  // Shop all's category for these products (shop.js), as the breadcrumb names it.
  var CATS = { gear: 'Gear' };
  window.HonorsGear = { items: ITEMS, item: item };   // for the click-through check
})();

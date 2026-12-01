// Shop all page (UI-03): product tiles with starting price, minimum and colors (D-34), category filters and sort.
// Sample catalog after the lock: six categories (D-115), every hat style and colorway (D-130), brands (D-116 to D-119).
// Prices are Chuck's (his sheet, 12 Nov; D-181, the same as cart.js), except Stanley and Corkcicle's $19, an example until
// he says whether they stay (OQ-9). Minimums are Chuck's: 24, golf balls 2 dozen (D-201).
(function () {
  'use strict';

  // Each ball tile shows its brand's ball (session 12, D-146), with YOUR LOGO printed on it (D-145).
  var BALL_FOR = function (img) { return BALL.replace('../shared/ball.webp', img); };
  var BALL = '<svg viewBox="0 0 400 400" aria-hidden="true"><image href="../shared/ball.webp" width="400" height="400"/>' +
    '<g style="mix-blend-mode:multiply" fill="#1F4A36" text-anchor="middle" font-family="Figtree, sans-serif">' +
    '<text x="200" y="212" font-size="34" font-weight="800" letter-spacing="1.5">YOUR LOGO</text></g></svg>';

  // Hat swatches: the crown, with the rope across one corner on rope styles. Every swatch color is our approximation of
  // the colorway's name (photographed hats were sampled from the photo), not a brand color value.
  function hat(crown, rope) { return rope ? 'linear-gradient(135deg, ' + crown + ' 0 60%, ' + rope + ' 60% 100%)' : crown; }
  // A camo colorway's swatch shows its print (owner, 25 Nov, D-238): the same picture and value as the hat page's
  // (shared/hat-colorways.js), the crown color after it, the rope across its corner where it has one.
  function camo(pic, crown, rope) { var p = "url('img/" + pic + "') center / cover no-repeat " + crown; return rope ? 'linear-gradient(135deg, transparent 0 60%, ' + rope + ' 60% 100%), ' + p : p; }
  var WHITE = '#F4F4F6', ROPE_W = '#F4F2EC', NAVY = '#232B40', BLACK = '#262626', GREEN = '#2E8B57', RED = '#C8343C', POWDER = '#A9C8E8';

  var PRODUCTS = [
    // Hats (D-130): four styles, each colorway picked as made, with its rope where it has one; decorated with a patch or
    // direct embroidery. Colorways as the B2B hat survey lists them (docs/research/2026-10-30-b2b-hat-survey.md). The
    // Origin shows our renders of its 3D model where one exists (D-135); the other three show the B2B store's photos.
    // Which hats Honors sells, and under whose label, is Chuck's (OQ-8). Chuck's prices (D-181).
    { name: 'The Origin', kind: 'Structured 5-panel rope hat', cat: 'hats', href: 'hat.html?style=the-origin', each: 22, price: '$22 each', min: 24, minText: 'Minimum 24 per design',
      colors: [['Slate / White Rope', hat('#5F6B78', ROPE_W), 'img/hat-origin-001.webp'], ['White / Navy Rope', hat(WHITE, '#23305A'), 'img/hat-origin-002.webp'],
        ['White / Blue-White Dash Rope', hat(WHITE, '#3A6FB0')], ['Grey / White Rope', hat('#46474A', ROPE_W)],
        ['Navy / White Rope', hat(NAVY, ROPE_W), 'img/hat-rope-navy.webp'], ['Powder Blue / White-Red Twist Rope', hat(POWDER, RED)],
        ['Black / White-Black Dash Rope', hat(BLACK, ROPE_W)], ['Powder Blue / White Rope', hat(POWDER, ROPE_W), 'img/hat-origin-008.webp'],
        ['White / Black-White Dash Rope', hat(WHITE, BLACK)], ['White / Navy-White Dash Rope', hat(WHITE, '#23305A')],
        ['White / Green-White Dash Rope', hat(WHITE, GREEN)], ['Black / Black-White Twist Rope', hat(BLACK, '#9A9A9A')],
        ['White / Red-White-Blue Rope', hat(WHITE, RED)], ['White Camo / White Rope', camo('hat-origin-014-swatch.webp', '#DADCE0', ROPE_W)],
        ['White Camo / Navy Rope', camo('hat-origin-015-swatch.webp', '#DADCE0', '#23305A')], ['Grey / Navy Rope', hat('#B9BDC1', '#23305A'), 'img/hat-origin-016.webp'],
        ['Grey / White-Black Dash Rope', hat('#B9BDC1', BLACK)], ['White / Orange-White Dash Rope', hat(WHITE, '#E07A2E')],
        ['White / Black-White Twist Rope', hat(WHITE, '#555555')], ['White / Black Rope', hat(WHITE, BLACK), 'img/hat-origin-020.webp'],
        ['White / Green Rope', hat(WHITE, GREEN), 'img/hat-origin-021.webp'], ['White / Forest Green Rope', hat(WHITE, '#1F4A36'), 'img/hat-rope-white.webp'],
        ['Black / White Rope', hat(BLACK, ROPE_W), 'img/hat-rope-black.webp'], ['Powder Blue / Red Rope', hat(POWDER, RED), 'img/hat-origin-026.webp'],
        ['Green Camo / Black Rope', camo('hat-origin-036-swatch.webp', '#5E6B4A', BLACK)]] },
    { name: 'The Local', kind: 'Unstructured 5-panel rope hat', cat: 'hats', href: 'hat.html?style=the-local', each: 20, price: '$20 each', min: 24, minText: 'Minimum 24 per design',
      colors: [['White-Green / Green Rope', hat(WHITE, GREEN), 'img/hat-local-001.webp'], ['Navy / White Rope', hat('#282747', ROPE_W), 'img/hat-local-002.webp'],
        ['White-Powder Blue / Red Rope', hat('#E3ECF3', RED), 'img/hat-local-003.webp'], ['White / Black-Blue Rope', hat(WHITE, '#2B3A5E'), 'img/hat-local-004.webp']] },
    { name: 'The Axis', kind: 'Structured 6-panel hat', cat: 'hats', href: 'hat.html?style=the-axis', each: 20, price: '$20 each', min: 24, minText: 'Minimum 24 per design',
      colors: [['White', WHITE, 'img/hat-axis-001.webp'], ['Navy', '#1B203C', 'img/hat-axis-002.webp'], ['Powder Blue', '#98BAD7', 'img/hat-axis-003.webp'],
        ['Stone', '#8E9587', 'img/hat-axis-004.webp'], ['Black', '#171718', 'img/hat-axis-005.webp'], ['Desert Tan', '#AB906B', 'img/hat-axis-006.webp'],
        ['Grey', '#494848', 'img/hat-axis-007.webp'], ['White Camo', camo('hat-axis-008-swatch.webp', '#DADCE0'), 'img/hat-axis-008.webp'], ['Pink', '#EFC7CA', 'img/hat-axis-009.webp'],
        // 010 is tagged "Pink" on the B2B store, like 009, but its photo shows a mint hat: the swatch follows the photo (OQ-8, for Chuck)
        ['Pink', '#B9D7D8', 'img/hat-axis-010.webp'], ['Bone', '#EBE8DC', 'img/hat-axis-011.webp']] },
    { name: 'The Performance Dad', kind: 'Unstructured low-profile hat', cat: 'hats', href: 'hat.html?style=the-performance-dad', each: 16, price: '$16 each', min: 24, minText: 'Minimum 24 per design',
      colors: [['White', WHITE, 'img/hat-dad-001.webp'], ['Black', '#1E1F1F', 'img/hat-dad-002.webp'], ['Grey', '#63696C', 'img/hat-dad-003.webp'],
        ['Slate', '#587CA1', 'img/hat-dad-004.webp'], ['Beige', '#E8DFD5', 'img/hat-dad-005.webp'], ['Navy', '#252836', 'img/hat-dad-006.webp'],
        ['Light Blue', '#CCDDF3', 'img/hat-dad-007.webp'], ['Purple', '#B5A9BD', 'img/hat-dad-008.webp'],
        // Listed on the B2B store as The Origin 033 to 035 and 037; on The Performance Dad until Chuck says (D-272, 28 Nov).
        ['Bone-Slate / Green Rope', hat('#E6DFCF', GREEN), 'img/hat-dad-009.webp'], ['White-Gold / Gold Rope', hat(WHITE, '#C9A245'), 'img/hat-dad-010.webp'],
        ['Bone-Green / Brown Rope', hat('#E6DFCF', '#7A5233'), 'img/hat-dad-011.webp'],
        ['Brown Camo / Brown Rope', camo('hat-dad-012-swatch.webp', '#7A6650', '#7A5233'), 'img/hat-dad-012.webp']] },
    // Golf balls (D-174, D-190): two white balls per brand, each its own tile, chosen by Chuck. Our ball render stands in until Chuck
    // sends real photos; a brand is named in words only, never drawn on the product.
    { name: 'Titleist Pro V1 golf balls', brand: 'Titleist', cat: 'balls', href: './?ball=pro-v1', each: 65 / 12, price: '$65 a dozen', min: 24, minText: 'Minimum 2 dozen per design', svg: BALL_FOR('../shared/ball-titleist.webp'),
      colors: [['White', '#FFFFFF']] },
    { name: 'Titleist TruFeel golf balls', brand: 'Titleist', cat: 'balls', href: './?ball=trufeel', each: 35 / 12, price: '$35 a dozen', min: 24, minText: 'Minimum 2 dozen per design', svg: BALL_FOR('../shared/ball-trufeel.webp'),
      colors: [['White', '#FFFFFF']] },
    { name: 'Callaway Chrome Soft golf balls', brand: 'Callaway', cat: 'balls', href: './?ball=chrome-soft', each: 65 / 12, price: '$65 a dozen', min: 24, minText: 'Minimum 2 dozen per design', svg: BALL_FOR('../shared/ball-callaway.webp'),
      colors: [['White', '#FFFFFF']] },
    { name: 'Callaway Supersoft golf balls', brand: 'Callaway', cat: 'balls', href: './?ball=supersoft', each: 31 / 12, price: '$31 a dozen', min: 24, minText: 'Minimum 2 dozen per design', svg: BALL_FOR('../shared/ball-supersoft.webp'),
      colors: [['White', '#FFFFFF']] },
    // Tumblers (D-117): one per brand, chosen by Chuck. Brawn & Fox's in Chuck's colors and studio photos (D-244), the
    // same pictures as the tumbler page, at tile size; from the 20 oz's one-side price (D-243).
    { name: 'Brawn & Fox tumbler', brand: 'Brawn & Fox', cat: 'tumblers', href: 'accessory.html?brand=brawn-and-fox', each: 15, price: '$15 each', min: 24, minText: 'Minimum 24 per design', pad: true,
      colors: [['Stainless steel', '#B5B0AA', 'img/tumbler-brawn-and-fox-20oz-steel-tile.webp'], ['Black', '#242227', 'img/tumbler-brawn-and-fox-20oz-black-tile.webp'],
        ['White', '#F2F2F0', 'img/tumbler-brawn-and-fox-20oz-white-tile.webp']] },
    // The Brawn & Fox 20 oz water bottle, its own product (D-193): white, Chuck's photo with the flip top the page opens on
    // (D-244, D-245), from its one-side price (D-243).
    { name: 'Brawn & Fox 20 oz water bottle', brand: 'Brawn & Fox', cat: 'tumblers', href: 'accessory.html?brand=brawn-and-fox-bottle', each: 22, price: '$22 each', min: 24, minText: 'Minimum 24 per design', pad: true,
      colors: [['White', '#F2F2F0', 'img/bottle-brawn-and-fox-white-flip-tile.webp']] },
    // On hold (D-194: Chuck, 19 Nov, "we are putting a hold on stanley and corkcicle for now"): kept for later, not shown.
    { hold: 'D-194', name: 'Stanley tumbler', brand: 'Stanley', cat: 'tumblers', href: 'accessory.html?brand=stanley', each: 19, price: '$19 each', min: 24, minText: 'Minimum 24 per design', pad: true,
      colors: [['Stainless Steel Ash', '#B9BCBE', 'img/tumbler-stanley-steel-tile.webp'], ['Frost', '#ECECE8', 'img/tumbler-stanley-white-tile.webp'], ['Black', '#232323', 'img/tumbler-stanley-black-tile.webp'], ['Dried Pine', '#7E8F6E', 'img/tumbler-stanley-green-tile.webp']] },
    { hold: 'D-194', name: 'Corkcicle tumbler', brand: 'Corkcicle', cat: 'tumblers', href: 'accessory.html?brand=corkcicle', each: 19, price: '$19 each', min: 24, minText: 'Minimum 24 per design', pad: true,
      colors: [['Gloss White', '#F3F3F1', 'img/tumbler-corkcicle-white-tile.webp'], ['Matte Black', '#3A3B3D', 'img/tumbler-corkcicle-black-tile.webp'], ['Gloss Midnight Navy', '#1C2550', 'img/tumbler-corkcicle-navy-tile.webp'], ['Oat Milk', '#E8E3D8', 'img/tumbler-corkcicle-oat-tile.webp']] },
    // Apparel (D-119): ending in a quote request, so no price. Straight Down's six garments go here, each its own tile
    // (below); they replace our drawn "Straight Down polo", split into the Del Mar and Sullivan polos (D-213, session 24).
    // Straight Down only, for now (D-195: Chuck, 19 Nov, "Straight down only for now"): the other three brands' polos (our
    // polo render) are on hold, kept for later, not shown.
    { straightDown: true },
    { hold: 'D-195', name: 'Redvanly polo', brand: 'Redvanly', cat: 'apparel', href: 'apparel.html?brand=redvanly', each: null, price: 'Priced by quote', min: 24, minText: 'Minimum 24 per design',
      colors: [['Navy', '#232B40', 'img/polo-navy-yourlogo.webp'], ['White', '#FFFFFF', 'img/polo-white-yourlogo.webp'], ['Black', '#262626', 'img/polo-black-yourlogo.webp']] },
    { hold: 'D-195', name: 'Peter Millar polo', brand: 'Peter Millar', cat: 'apparel', href: 'apparel.html?brand=peter-millar', each: null, price: 'Priced by quote', min: 24, minText: 'Minimum 24 per design',
      colors: [['Forest', '#1F4A36', 'img/polo-forest-yourlogo.webp'], ['White', '#FFFFFF', 'img/polo-white-yourlogo.webp'], ['Navy', '#232B40', 'img/polo-navy-yourlogo.webp']] },
    { hold: 'D-195', name: 'Holderness & Bourne polo', brand: 'Holderness & Bourne', cat: 'apparel', href: 'apparel.html?brand=holderness-and-bourne', each: null, price: 'Priced by quote', min: 24, minText: 'Minimum 24 per design',
      colors: [['Black', '#262626', 'img/polo-black-yourlogo.webp'], ['White', '#FFFFFF', 'img/polo-white-yourlogo.webp'], ['Grey', '#A3A6A8', 'img/polo-grey-yourlogo.webp']] },
    // Towels and Caddy Kit (D-118): from Brawn & Fox, designed and ordered at checkout; their pages are new screens (UI-14,
    // UI-15). The towel shows Brawn & Fox's own MagnaTowel photos, marks painted out, as stand-ins until Chuck's (session 15;
    // the same pictures as the towel page, at tile size).
    { name: 'Brawn & Fox MagnaTowel', brand: 'Brawn & Fox', cat: 'towels', href: 'towel.html', each: 20, price: '$20 each', min: 24, minText: 'Minimum 24 per design',
      colors: [['White', '#EDEDED', 'img/towel-bf-white-tile.webp'], ['Black', '#282828', 'img/towel-bf-black-tile.webp'], ['Blue Camo', '#4D6384', 'img/towel-bf-blue-camo-tile.webp'], ['Green Camo', '#4D5F4D', 'img/towel-bf-green-camo-tile.webp']] },
    // The caddy towel (D-196): white with a black or a powder-blue stripe; its tile is Chuck's own photo, laid flat (D-250).
    { name: 'Brawn & Fox caddy towel', brand: 'Brawn & Fox', cat: 'towels', href: 'towel.html?towel=caddy', each: 20, price: '$20 each', min: 24, minText: 'Minimum 24 per design',
      colors: [['White with a black stripe', '#2B2B2B', 'img/towel-caddy-black-stripe-tile.webp'], ['White with a powder blue stripe', '#A0BCDB', 'img/towel-caddy-blue-stripe-tile.webp']] },
    // The caddy kit is Brawn & Fox's hard zip case (owner, session 15), shown upright as on its page.
    { name: 'Brawn & Fox caddy kit', brand: 'Brawn & Fox', cat: 'caddy-kit', href: 'caddy.html', each: 25, price: '$25 a kit', min: 24, minText: 'Minimum 24 per design', pad: true,
      colors: [['White', '#F5F7FB', 'img/caddy-bf-white-tile.webp'], ['Black', '#2C272B', 'img/caddy-bf-black-tile.webp'], ['Blue', '#13529E', 'img/caddy-bf-blue-tile.webp'], ['Green Camo', '#373F49', 'img/caddy-bf-green-camo-tile.webp']] },
    // The new products from Chuck's sheet of 12 Nov (D-183, D-248), each opening its own page, together under one new
    // category, Gear (where they sit is settled as their pages are built, D-183: Gear is a proposal; one filter more keeps
    // the filter row on one line). The brands' own photos (D-203), the same pictures as their page (gear.html, UI-61, made
    // by tools/gear/make.py), each color in the page's order; the caddy straps have no photo anywhere yet (straps.html, UI-62).
    { name: 'Pinned Prism+ rangefinder', brand: 'Pinned', cat: 'gear', href: 'gear.html?item=prism-plus', each: 240, price: '$240 each', min: 24, minText: 'Minimum 24 per design',
      colors: gearColors('prism-plus', [['white', 'White', '#F0EFF4'], ['navy', 'Navy', '#4F5874'], ['red', 'Red', '#E34E4F'], ['black', 'Black', '#46454A'],
        ['usa', 'USA', 'linear-gradient(135deg, #2B3A63 0 38%, #F4F4F4 38% 62%, #B3262E 62%)'], ['pink', 'Pink', '#F0C5CC'], ['green', 'Green', '#496552'],
        ['orange', 'Orange', '#FC7F53'], ['gray', 'Gray', '#C1C1C2'], ['royal-blue', 'Royal Blue', '#4151B6']]) },
    { name: 'Pinned Sound Stick Pro speaker', brand: 'Pinned', cat: 'gear', href: 'gear.html?item=sound-stick-pro', each: 200, price: '$200 each', min: 24, minText: 'Minimum 24 per design',
      colors: gearColors('sound-stick-pro', [['gray', 'Gray', '#97A0A1'], ['red', 'Red', '#A3302F'], ['green', 'Green', '#2F4335'],
        ['usa', 'USA', 'linear-gradient(135deg, #2B3A63 0 38%, #F4F4F4 38% 62%, #B3262E 62%)'], ['navy', 'Navy', '#2E3544'], ['pink', 'Pink', '#D9AFB5'], ['black', 'Black', '#272A29']]) },
    { name: 'Pinned Sound Stick speaker', brand: 'Pinned', cat: 'gear', href: 'gear.html?item=sound-stick', each: 120, price: '$120 each', min: 24, minText: 'Minimum 24 per design',
      colors: gearColors('sound-stick', [['gray', 'Gray', '#7E8385'], ['green', 'Green', '#37473D'], ['pink', 'Pink', '#B7878E'], ['black', 'Black', '#343434'],
        ['red', 'Red', '#C03A3A'], ['navy', 'Navy', '#373B47']]) },
    { name: 'Pinned Dart 2.0 speaker', brand: 'Pinned', cat: 'gear', href: 'gear.html?item=dart-2', each: 65, price: '$65 each', min: 24, minText: 'Minimum 24 per design',
      colors: gearColors('dart-2', [['gray', 'Gray', '#9A9B9B'], ['red', 'Red', '#BC3534'], ['green', 'Green', '#384D3E'], ['pink', 'Pink', '#DFADB3'],
        ['black', 'Black', '#303030'], ['navy', 'Navy', '#3B424F']]) },
    // The Stanley cooler is hidden for now (D-259: the owner, "lets also hide stanely cooler for now"), as RTIC is (D-253):
    // its tile and page come off; its pictures and code stay.
    { hold: 'D-259', name: 'Stanley Madeleine backpack cooler', brand: 'Stanley', cat: 'gear', href: 'gear.html?item=stanley-madeleine', each: 125, price: '$125 each', min: 24, minText: 'Minimum 24 per design',
      colors: gearColors('stanley-madeleine', [['black', 'Black', '#262525']]) },
    // RTIC is on hold: Chuck's form (25 Nov): "we have not locked in rtic yet"; the owner: "then we should remove rtic
    // from the site" (D-253). Its tile and page come off; its pictures and code stay, as the Stanley tumbler's did (D-194).
    { hold: 'D-253', name: 'RTIC backpack cooler', brand: 'RTIC', cat: 'gear', href: 'gear.html?item=rtic-backpack', each: 55, price: '$55 each', min: 24, minText: 'Minimum 24 per design',
      colors: gearColors('rtic-backpack', [['black', 'Black', '#1F1F1F']]) },
    { name: 'Grooveit Brush', kind: 'Golf club brush', brand: 'Grooveit', cat: 'gear', href: 'gear.html?item=grooveit-brush', each: 31, price: '$31 each', min: 24, minText: 'Minimum 24 per design',
      colors: gearColors('grooveit-brush', [['black', 'Black', '#222529']]) },
    { name: 'Grooveit miniG club brush, plastic', brand: 'Grooveit', cat: 'gear', href: 'gear.html?item=minig-plastic', each: 25, price: '$25 each', min: 24, minText: 'Minimum 24 per design',
      colors: gearColors('minig', [['black', 'Black', '#151615']]) },
    // The aluminum miniG shows the plastic one's photo for now (no plain aluminum photo exists online); its page says so.
    { name: 'Grooveit miniG club brush, aluminum', brand: 'Grooveit', cat: 'gear', href: 'gear.html?item=minig-aluminum', each: 27, price: '$27 each', min: 24, minText: 'Minimum 24 per design',
      colors: gearColors('minig', [['black', 'Black', '#151615']]) },
    { name: 'Brawn & Fox caddy straps', kind: 'Pack of 3', brand: 'Brawn & Fox', cat: 'gear', href: 'straps.html', each: 20, price: '$20 a pack', min: 24, minText: 'Minimum 24 packs',
      svg: '<svg viewBox="0 0 400 400" role="img" aria-label="Photo to come"><text x="200" y="208" text-anchor="middle" font-family="Figtree, sans-serif" font-size="24" font-weight="600" fill="#4B655D">Photo to come</text></svg>',
      colors: [['Black', '#1F1F1F']] }
  ];
  // A new product's colors as tiles take them: [name, swatch, picture], the picture its page's design picture.
  function gearColors(file, list) { return list.map(function (c) { return [c[1], c[2], 'img/gear-' + file + '-' + c[0] + '.webp']; }); }
  // Straight Down's garments under Polos (D-176, D-213): each its own tile (the owner's pick, session 23: "Own tile
  // each"), named brand + garment like the golf balls, with Straight Down's own photos and a YOUR LOGO placeholder
  // (shared/straight-down.js and img/sd-*-tile.webp, made by tools/straight-down/make.py; D-203), in Chuck's sheet's
  // order. Priced by quote (D-154).
  (function () {
    var SD = window.HonorsStraightDown || {}, at = -1, tiles = [];
    PRODUCTS.forEach(function (p, i) { if (p.straightDown) at = i; });
    Object.keys(SD).forEach(function (k) {
      var G = SD[k];
      tiles.push({ name: 'Straight Down ' + G.name, brand: 'Straight Down', cat: 'apparel', href: 'apparel.html?garment=' + k, each: null, price: 'Priced by quote', min: 24, minText: 'Minimum 24 per design',
        colors: Object.keys(G.colors).map(function (c) { return [G.colors[c].name, G.colors[c].hex, 'img/sd-' + k + '-' + c + '-tile.webp']; }) });
    });
    PRODUCTS.splice.apply(PRODUCTS, [at < 0 ? PRODUCTS.length : at, at < 0 ? 0 : 1].concat(tiles));
  })();
  PRODUCTS = PRODUCTS.filter(function (p) { return !p.hold; });   // products on hold (D-194, D-195) aren't shown
  PRODUCTS.forEach(function (p, i) { p.order = i; });

  var TITLES = { all: ['Shop all', 'Hats, golf balls, tumblers, apparel, towels, caddy kits, speakers, rangefinders and club brushes, all made with your logo.'],
    hats: ['Hats', 'Four styles, each picked as it\u2019s made, with your patch or direct embroidery.'],
    balls: ['Golf balls', 'Titleist or Callaway, printed with your logo, text or monogram. Sold by the dozen.'],
    tumblers: ['Drinkware', 'Brawn & Fox tumblers and water bottles, printed in full color with your logo.'],
    apparel: ['Apparel', 'Straight Down polos, vests and quarter-zips with your logo. Design yours, then send it to us for a quote.'],
    towels: ['Towels', 'Golf towels from Brawn & Fox, with your logo.'],
    'caddy-kit': ['Caddy Kit', 'Bag essentials from Brawn & Fox, with your logo, in one kit for every player.'],
    // The new products' category (D-183, UI-61, UI-62; approved, D-261). The coolers are hidden (D-253, D-259).
    gear: ['Gear', 'Rangefinders, speakers and club brushes, printed with your logo, and Brawn & Fox caddy straps.'] };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function firstImg(p) { var c = p.colors.filter(function (x) { return x[2]; })[0]; return c ? c[2] : ''; }

  function tileHtml(p) {
    var img = p.svg ? p.svg
      : p.polo ? '<img class="tile-polo" src="img/polo-front.webp" alt="">'
      : '<img src="' + firstImg(p) + '" alt="" data-tile-img' + (p.pad ? ' class="is-tall"' : '') + '>';
    var sw = p.colors.map(function (c, i) {
      return '<button type="button" class="sw" data-color="' + i + '" aria-label="' + esc(c[0]) + '" aria-pressed="' + (i === 0) + '"' + (c[2] ? '' : ' data-no-img') + '><span style="background:' + c[1] + '"></span></button>';
    }).join('');
    return '<li class="tile" data-cat="' + p.cat + '"' + (p.brand ? ' data-brand="' + esc(p.brand) + '"' : '') + '>' +
      '<a class="tile-link" href="' + p.href + '"><span class="tile-img' + (p.polo ? ' is-polo' : '') + '">' + img + '</span>' +
      '<span class="tile-name">' + esc(p.name) + '</span>' +
      (p.kind ? '<span class="tile-kind">' + esc(p.kind) + '</span>' : '') +
      '<span class="tile-price">' + (p.each == null ? '' : 'From ') + esc(p.price) + '</span>' +
      '<span class="tile-min">' + esc(p.minText) + '</span></a>' +
      '<div class="swatches-row"><div class="sw-group" role="group" aria-label="Colors for ' + esc(p.name) + '">' + sw + '</div>' +
      '<span class="sw-label" data-sw-label>' + esc(p.colors[0][0]) + (p.more ? ' <span class="sw-more">+' + p.more + ' more colors</span>' : '') + '</span></div>' +
      '</li>';
  }

  var grid = document.getElementById('products'), sortSel = document.getElementById('sort');
  var params = new URLSearchParams(location.search);
  var filter = TITLES[params.get('c')] ? params.get('c') : 'all';

  function render() {
    var list = PRODUCTS.filter(function (p) { return filter === 'all' || p.cat === filter; });
    var s = sortSel.value;
    list.sort(function (a, b) {
      var far = s === 'price-asc' ? Infinity : -Infinity;   // priced by quote: last either way
      var pa = a.each == null ? far : a.each, pb = b.each == null ? far : b.each;
      if (s === 'price-asc') return pa - pb || a.order - b.order;
      if (s === 'price-desc') return pb - pa || a.order - b.order;
      if (s === 'min-asc') return a.min - b.min;
      return a.order - b.order;
    });
    grid.innerHTML = list.map(tileHtml).join('');
    grid.querySelectorAll('.tile').forEach(function (li, i) { li._p = list[i]; });
    document.getElementById('count').textContent = list.length + (list.length === 1 ? ' product' : ' products');
    document.getElementById('shop-title').textContent = TITLES[filter][0];
    document.getElementById('shop-lede').textContent = TITLES[filter][1];
    document.getElementById('crumb-current').textContent = TITLES[filter][0];
    document.title = TITLES[filter][0] + ' | Honors Golf Supply';
    document.querySelectorAll('[data-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === filter)); });
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      if (a.getAttribute('data-nav') === filter) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  document.querySelectorAll('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.getAttribute('data-filter');
      history.replaceState(null, '', filter === 'all' ? 'shop.html' : 'shop.html?c=' + filter);
      render();
    });
  });
  sortSel.addEventListener('change', render);

  // A color swatch switches the tile's picture to that color's render or photo and names the color. A color without a
  // picture yet shows the first color's picture and says so.
  grid.addEventListener('click', function (e) {
    var sw = e.target.closest('.sw'); if (!sw) return;
    var li = sw.closest('.tile'), p = li._p, c = p.colors[Number(sw.getAttribute('data-color'))];
    li.querySelectorAll('.sw').forEach(function (b) { b.setAttribute('aria-pressed', String(b === sw)); });
    var img = li.querySelector('[data-tile-img]');
    if (img) img.src = c[2] || firstImg(p);
    li.querySelector('[data-sw-label]').innerHTML = esc(c[0]) + (c[2] || p.svg ? '' : ' <span class="sw-more">(picture to come)</span>') + (p.more ? ' <span class="sw-more">+' + p.more + ' more colors</span>' : '');
  });

  render();
})();

// The towel page (UI-14; spec A-1, A-4, A-7): describes Brawn & Fox's towels to the shared designer (designer.js) and
// draws them: the MagnaTowel (towel.html; renamed from "golf towel" so the two are told apart, the owner, session 22) and
// the caddy towel (towel.html?towel=caddy, D-196; CADDY below). The towel is data (TOWEL below): a photo for each color, the logo spot placed on each photo with its size
// in inches, the allowed styles and the tier ladder. Another towel is another TOWEL plus its photos; the drawing code
// below stays as it is.
// The logo sizes are Chuck's (D-240): the MagnaTowel's up to 4 x 4 in, the caddy towel's up to 12.5 x 2.5 in. The
// MagnaTowel's pictures are Brawn & Fox's own photos with its marks painted out (owner, session 15; tools/towels/,
// img/CREDITS.md). Its logo goes in the bottom corner, right above the black patch (D-177, Chuck). It was shown on Brawn &
// Fox's corner photo (the owner, session 22: "i want the logo to come in this shot"), but a 4 in logo centred above the
// patch there reaches the towel's side edge, runs over the folded corner with the clip and the magnet, and past the
// photo's top: so the stage shows more of the towel, the whole towel hanging from its clip (tools/towels/front.py's
// pictures, Brawn & Fox's hanging photos; black is the white one recolored), the spot above the patch, turned with it.
// White and black are those pictures redrawn without creases by GPT Image 2.6 Sunburst (the owner, session 34: "use gpt
// 2.6 sunburst redraw the towel to remove creases from both images. also get a folded view drawn. this is both
// towels"; tools/towels/redraw.py, fit.py); the camos keep their real photos, as the redraw changed their print. Every
// stage picture is framed clear of the stage's notes in the owner's window (1440 x 680). The hanging photos, the corner
// photos, the clip close-ups and a drawn folded view (plain: folded, the spot above the patch would run over the clip
// and the magnet) sit beside the stage.
// Both towels are embroidered (D-218, replacing D-156's "printed until Chuck says"; Chuck's Slack message: "Towels-
// Embroidery"; his form's q15: magnetic towels and caddy towels "embroidered"). As the spec says for embroidered areas
// (A-4, A-7), they go through the shared embroidery designer and stitched preview (embroidery.js, AI-3, AI-4), as the
// polo page's spots do: the artwork is split into parts, each with a thread from the chart (the buyer's pick, or one
// that shows on the towel; the chart is our set of standard threads for now, D-222), stitched the standard way (D-141),
// and the stitches are drawn on the towel's photo in the logo spot. Thread covers the towel's weave, so nothing from the
// photo is mixed into the stitches; they cast their own soft shadow on it.
(function () {
  'use strict';

  // A camo swatch shows its three tones as blobs (measured from each photo), not one flat color.
  function camo(light, mid, dark) {
    return 'radial-gradient(circle at 30% 32%, ' + dark + ' 0 26%, transparent 27%), radial-gradient(circle at 74% 70%, ' + light + ' 0 30%, transparent 31%), ' + mid;
  }
  var TOWEL = {
    product: 'towel',
    name: 'Brawn & Fox MagnaTowel',     // as the cart and the recent-design cards name it (Brawn & Fox's own name)
    noun: 'towel',
    page: 'towel.html',
    code: 'HGS-10454',                  // the next free sample design code (ball 10450, hat 10451, tumbler 10452, polo 10453)
    styles: ['logo', 'text', 'monogram'],
    min: 24,
    w: 1800, h: 1200,                   // the design pictures' size in pixels
    // Chuck's size (D-240, his form: "The standard size, then: 4 x 4").
    spot: { name: 'Logo spot', width: 4, height: 4 },
    // The whole towel shows, so its logo is small: the close-up box stays.
    closeup: true,
    // Each color: its design picture, the spot's centre on it (x, y), its turn and the picture's pixels per inch there
    // (from the magnet, taken as 1.5 in wide, as front.py does); `light` towels have text and monograms drawn in Pine,
    // the others in white, before the embroidery designer gives them a thread that shows (its rule).
    // `views`: Brawn & Fox's other photos of that color, shown beside the stage (VIEWS below).
    colors: {
      // Every color: the towel hanging from its clip, the 4 x 4 in spot centred over the black patch at its bottom
      // corner, its bottom 0.25 in above the patch, turned with it, slid along it only to stay on the towel (measured on
      // each picture by tools/towels/fit.py: the camo towels hang their own way, and black's redraw has its own shape).
      white: { name: 'White', hex: '#EDEDED', light: true, photo: 'img/towel-bf-white-stage.webp', at: { x: 908, y: 856, turn: -22.4, ppi: 54 }, views: ['hanging', 'corner', 'top', 'folded'] },
      black: { name: 'Black', hex: '#282828', photo: 'img/towel-bf-black-stage.webp', at: { x: 862, y: 899, turn: 11.4, ppi: 54 }, views: ['corner', 'top', 'folded'] },
      'blue-camo': { name: 'Blue Camo', hex: '#4D6384', swatch: camo('#5F79A3', '#4A5F84', '#33414F'), photo: 'img/towel-bf-blue-camo-stage.webp', at: { x: 872, y: 787, turn: -38.9, ppi: 48.7 }, views: ['hanging', 'corner', 'folded'] },
      'green-camo': { name: 'Green Camo', hex: '#4D5F4D', swatch: camo('#6E846C', '#4F664F', '#2C3D2D'), photo: 'img/towel-bf-green-camo-stage.webp', at: { x: 903, y: 844, turn: -36.7, ppi: 51.6 }, views: ['hanging', 'corner', 'folded'] }
    },
    views: {
      hanging: { label: 'Hanging from its clip', src: 'img/towel-bf-{c}-hanging.webp', thumb: 'img/towel-bf-{c}-hanging-thumb.webp' },
      corner: { label: 'The corner, close up', src: 'img/towel-bf-{c}.webp', thumb: 'img/towel-bf-{c}-corner-thumb.webp' },
      top: { label: 'The clip and magnet, close up', src: 'img/towel-bf-{c}-top.webp', thumb: 'img/towel-bf-{c}-top-thumb.webp' },
      folded: { label: 'Folded (drawn)', src: 'img/towel-bf-{c}-folded.webp', thumb: 'img/towel-bf-{c}-folded-thumb.webp' }
    },
    // `emb`: the buyer's thread picks, part by part (the embroidery designer's choices).
    start: { tab: 'logo', color: 'white', qty: 48, font: 'classic', logoSize: 85, line1: 'Pinecrest', line2: 'Golf Club', mono: 'PGC', emb: {} }
  };
  // The caddy towel (D-196; Chuck, 19 Nov: "We also have caddy towels that i am referring to on the stripes"; the owner:
  // "caddy towel is 20"): white with a black stripe or with a powder-blue stripe, his sheet's two (black first, as he
  // listed them). Its own product in the cart ('caddy-towel', $20, minimum 24). The pictures are Chuck's own photos (D-250;
  // tools/towels/caddy.py): the stage is his towel laid flat, straightened, upright and whole, cut out from the carpet;
  // the band of thin stripes runs along its left long edge, with plain hem bands at both short ends. The logo is his
  // 12.5 x 2.5 in (D-240), "On the bottom of the towel where the fabric is smooth and not like cloth" (D-258): centred
  // across the towel and on that smooth bottom band. The towel is taken as 22 x 44 in (his photos give its 1 : 2
  // proportions; caddy.py says how), so the band is about 3.5 in tall above the hem. Embroidered like the MagnaTowel (D-218).
  // The stage pictures are his towel drawn by GPT Image 2.6 Sunburst hanging over a bar, as the old made-up picture did
  // (the owner, session 34: "in the first photo hang the towel like the placeholder photo for both towels"), from his
  // flat photos redrawn without creases and his close-ups (tools/towels/redraw.py, fit.py), framed clear of the stage's
  // notes in the owner's window (1440 x 680). Beside the stage: a folded view drawn by it too (its smooth band shows, so
  // the buyer's design is drawn on it as on the stage, `folded` below) and his close-ups, redrawn straight on without
  // creases ("i said BOTH PHOTOS"). His golf-bag photo is no longer shown (the owner: "remove the image 8 shot").
  var stripe = function (hex) { return 'linear-gradient(#FFFFFF 0 58%, ' + hex + ' 58% 80%, #FFFFFF 80%)'; };
  var CADDY = Object.assign({}, TOWEL, {
    product: 'caddy-towel',
    closeup: true,                      // the whole towel shows, so its logo is small: the close-up box stays
    spot: { name: 'Logo spot', width: 12.5, height: 2.5 },   // Chuck's size (D-240)
    whole: true,                        // the close-ups beside the stage are shown whole on it, not cropped to fill it
    name: 'Brawn & Fox caddy towel',
    code: 'HGS-10456',                  // the next free sample design code (… towel 10454, caddy kit 10455)
    // The spot is centred across the towel (22 in wide) in the middle of the smooth bottom band, from the hem's stitching
    // to where the terry starts (fit.py measures it on each picture). On the folded drawings it's centred across the
    // face on the band, scaled with the drawing to keep it on the band.
    colors: {
      'black-stripe': { name: 'White with a black stripe', hex: '#EDEDED', light: true, swatch: stripe('#2B2B2B'), photo: 'img/towel-caddy-black-stripe-front.webp', at: { x: 900, y: 965, turn: 0, ppi: 31.32 }, folded: { x: 900, y: 820, turn: 0, ppi: 39 }, views: ['folded', 'close'] },
      'blue-stripe': { name: 'White with a powder blue stripe', hex: '#EDEDED', light: true, swatch: stripe('#A0BCDB'), photo: 'img/towel-caddy-blue-stripe-front.webp', at: { x: 899, y: 965, turn: 0, ppi: 31 }, folded: { x: 900, y: 805, turn: 0, ppi: 26.67 }, views: ['folded', 'close'] }
    },
    // The folded drawing, and Chuck's close-up of each color's stripes (redrawn straight on).
    views: {
      folded: { label: 'Folded (drawn)', src: 'img/towel-caddy-{c}-folded.webp', thumb: 'img/towel-caddy-{c}-folded-thumb.webp', design: true },
      close: { label: 'The stripes, close up', src: 'img/towel-caddy-{c}-close.webp', thumb: 'img/towel-caddy-{c}-close-thumb.webp' }
    },
    start: Object.assign({}, TOWEL.start, { color: 'black-stripe' })
  });
  // Which towel: a saved design opens on its own towel; otherwise ?towel=caddy, or the MagnaTowel.
  var A = (function () {
    var q = new URLSearchParams(location.search), code = q.get('design'), d = null;
    try { d = code && (JSON.parse(localStorage.getItem('honors-recent-designs') || '[]') || []).filter(function (x) { return x.code === code; })[0]; } catch (e) { d = null; }
    if (d && (d.product === 'towel' || d.product === 'caddy-towel')) return d.product === 'caddy-towel' ? CADDY : TOWEL;
    return q.get('towel') === 'caddy' ? CADDY : TOWEL;
  })();
  // The page's name, and a note under it when a towel has one.
  (function () {
    var h1 = document.querySelector('.panel-head h1'); if (h1) h1.textContent = A.name;
    var box = document.querySelector('[data-app-closeup]'); if (box && A.closeup === false) box.closest('figure').hidden = true;
    var stage = document.querySelector('[data-app-stage]'); if (stage && A.whole) stage.classList.add('shows-whole');
    document.title = A.name + ' | Honors (A. Clean)';
    var lede = document.querySelector('.panel-head .lede');
    if (lede && A.note) {
      var note = document.createElement('p'); note.className = 'review-note'; note.setAttribute('data-caddy-note', ''); note.textContent = A.note;
      lede.after(note);
    }
  })();
  // The colors as swatches, before the designer wires them up.
  (function () {
    var root = document.querySelector('.swatches'); if (!root) return;
    root.innerHTML = Object.keys(A.colors).map(function (k) {
      var c = A.colors[k];
      return '<button type="button" class="swatch" data-color="' + k + '" aria-label="' + c.name + '" aria-pressed="' + (k === A.start.color) + '"><span style="background:' + (c.swatch || c.hex) + '"></span></button>';
    }).join('');
  })();

  var REVIEW_STATE = new URLSearchParams(location.search).get('state') || '';   // ?state=stitch-failed, for review
  var FONTS = {
    classic: "'Marcellus', Georgia, serif", block: "'Alfa Slab One', Georgia, serif",
    script: "'Pinyon Script', cursive", clean: "'Figtree', 'Helvetica Neue', sans-serif"
  };
  var FONT_NAMES = { classic: 'Classic', block: 'Block', script: 'Script', clean: 'Clean' };

  function byId(id) { return document.getElementById(id); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  // The spot on a color's photo: its centre, turn and scale there, with the spot's size.
  // `view`: the picture the design is drawn on, the stage picture ('design') or a view beside it that shows the spot.
  var view = 'design';
  function picture(color) { return view === 'design' ? A.colors[color].photo : A.views[view].src.replace('{c}', color); }
  function spotOn(color) { var at = view === 'design' ? A.colors[color].at : A.colors[color][view]; return { x: at.x, y: at.y, turn: at.turn, ppi: at.ppi, width: A.spot.width, height: A.spot.height }; }

  // ---- Photos: every color loaded once ----
  var photos = {}, api = null;
  function photo(color) {
    var key = picture(color);
    if (!photos[key]) {
      var img = new Image();
      photos[key] = img;
      img.onload = function () { if (api) api.render(); };
      img.src = key;
    }
    return photos[key].complete && photos[key].naturalWidth ? photos[key] : null;
  }

  // ---- The spot's place on the photo: its corners (for the dashed line) ----
  function corners(sp) {
    var w = sp.width * sp.ppi / 2, h = sp.height * sp.ppi / 2, t = sp.turn * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
    return [[-w, -h], [w, -h], [w, h], [-w, h]].map(function (p) { return [sp.x + p[0] * c - p[1] * s, sp.y + p[0] * s + p[1] * c]; });
  }

  // ---- The artwork, flat, in its own colors (as on the polo page), before it's stitched ----
  var logoCache = {};
  function logoImage(url) {
    if (!logoCache[url]) {
      var entry = logoCache[url] = { ready: false }, img = new Image();
      img.onload = function () {
        var k = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, c.width, c.height);
        var data = g.getImageData(0, 0, c.width, c.height), d = data.data, clear = 0, p;
        for (p = 3; p < d.length; p += 4) if (d[p] < 128) clear++;
        if (clear < d.length / 4 * 0.02) {   // no transparency: the white background is left off, as a decorator would
          for (p = 0; p < d.length; p += 4) {
            var L = (0.2126 * d[p] + 0.7152 * d[p + 1] + 0.0722 * d[p + 2]) / 255;
            d[p + 3] = Math.round(d[p + 3] * Math.max(0, Math.min(1, (0.95 - L) / 0.12)));
          }
          g.putImageData(data, 0, 0);
        }
        entry.canvas = c; entry.ready = true;
        if (api) api.render();
      };
      img.src = url;
    }
    return logoCache[url].ready ? logoCache[url].canvas : null;
  }
  // The sample logo (pinecrest-logo.jpg), as on the other designers: navy, on its white square when that's kept.
  function sampleLogo(g, k, white) {
    g.save(); g.scale(k, k);
    if (white) { g.fillStyle = '#FFFFFF'; g.fillRect(-78, -78, 156, 156); }
    g.fillStyle = g.strokeStyle = '#1F2E55';
    g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 64, 0, Math.PI * 2); g.stroke();
    g.beginPath(); [[0, -50], [20, -18], [11, -18], [27, 6], [-27, 6], [-11, -18], [-20, -18]].forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
    g.closePath(); g.fill(); g.fillRect(-5, 6, 10, 11);
    g.textAlign = 'center'; g.font = '700 12px Figtree, sans-serif'; spacing(g, 2); g.fillText('PINECREST', 0, 36);
    g.font = '400 8px Figtree, sans-serif'; g.fillText('GOLF CLUB', 0, 50);
    g.restore();
  }
  function spacing(g, px) { if ('letterSpacing' in g) g.letterSpacing = px + 'px'; }

  // Paints the artwork for the spot at `ppi`, in its own colors (the embroidery designer turns them into threads);
  // answers its capitals' height and whether it's on two lines, for the designer's lettering rule.
  function paintArt(state, ppi) {
    var W = Math.round(A.spot.width * ppi), H = Math.round(A.spot.height * ppi), cap = 0, twoLines = false;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), m = 0.05 * Math.min(W, H), sw = W - 2 * m, sh = H - 2 * m, cx = W / 2, cy = H / 2;
    var fam = FONTS[state.font] || FONTS.classic;
    g.fillStyle = A.colors[state.color].light ? '#12342A' : '#FFFFFF';
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; spacing(g, 0);
    if (state.tab === 'logo') {
      var pct = (state.logoSize || 85) / 100, logo = state.logo || {};
      if (logo.sample) {
        var white = !logo.bgRemoved, size = white ? 156 : 132;
        g.save(); g.translate(cx, cy); sampleLogo(g, Math.min(sw, sh) / size * pct, white); g.restore();
      } else if (logo.url && !logo.isPdf) {
        var img = logoImage(logo.url);
        if (img) {
          var k = Math.min(sw / img.width, sh / img.height) * pct;
          g.drawImage(img, cx - img.width * k / 2, cy - img.height * k / 2, img.width * k, img.height * k);
        }
      }
    } else if (state.tab === 'monogram') {
      var letters = state.mono || '';
      if (letters) {
        g.font = '100px ' + fam; spacing(g, 6);
        var mm = g.measureText(letters), mw = mm.actualBoundingBoxLeft + mm.actualBoundingBoxRight, mh = mm.actualBoundingBoxAscent + mm.actualBoundingBoxDescent;
        var km = Math.min(sw / mw, sh * 0.7 / mh);
        g.font = Math.round(100 * km) + 'px ' + fam; spacing(g, Math.round(6 * km));
        g.fillText(letters, cx + (mm.actualBoundingBoxLeft - mm.actualBoundingBoxRight) * km / 2, cy + (mm.actualBoundingBoxAscent - mm.actualBoundingBoxDescent) * km / 2);
        cap = mh * km / ppi;
      }
    } else {
      // Two lines, the second at 72% of the first; as wide as the spot allows, and at most 70% as tall.
      var lines = [state.line1 || '', state.line2 || ''].filter(function (t) { return t.trim(); });
      if (lines.length) {
        var scale = [1, 0.72], gap = 22;
        var ms = lines.map(function (t, i) { g.font = (100 * scale[i]) + 'px ' + fam; return g.measureText(t); });
        var bw = Math.max.apply(null, ms.map(function (x) { return x.actualBoundingBoxLeft + x.actualBoundingBoxRight; }));
        var hs = ms.map(function (x) { return x.actualBoundingBoxAscent + x.actualBoundingBoxDescent; });
        var bh = hs.reduce(function (a, b) { return a + b; }, 0) + (lines.length - 1) * gap;
        var kk = Math.min(sw / bw, sh * 0.7 / bh), y = cy - bh * kk / 2;
        lines.forEach(function (t, i) {
          var px = 100 * scale[i] * kk;
          g.font = px + 'px ' + fam;
          g.fillText(t, cx, y + ms[i].actualBoundingBoxAscent * kk);
          y += hs[i] * kk + gap * kk;
          if (i === 0) cap = px * 0.7 / ppi;
        });
        twoLines = lines.length > 1;
      }
    }
    return { canvas: c, cap: cap, twoLines: twoLines };
  }

  // ---- The embroidery (A-4, AI-3, AI-4): the artwork goes through the shared embroidery designer, which splits it into
  // parts, gives each a thread (the buyer's pick, or one that shows on the towel), stitches it the standard way and checks
  // the rules; its stitches are painted at no less than 300 pixels per inch (the photo's own where it's finer, as on the
  // MagnaTowel's corner shot), so the thread shows on the stage, in the close-up and in the cart's picture. ----
  var EMB = window.HonorsEmbroidery, EMB_LIMIT = 8, memo = null, fontsDone = 0, ui = null;
  function embPpi(color) { return Math.max(300, A.colors[color].at.ppi); }
  // The stitched artwork for the spot, unturned (kept until the artwork, the threads or the towel's color change).
  function stitched(state) {
    var logo = state.logo || {}, ppi = embPpi(state.color);
    var sig = JSON.stringify([state.tab, state.line1, state.line2, state.mono, state.font, logo.name, logo.bgRemoved, !!logo.url, state.logoSize,
      state.color, state.emb || {}, REVIEW_STATE === 'stitch-failed', !!(logo.url && logoImage(logo.url)), fontsDone]);
    if (memo && memo.sig === sig) return memo;
    var art = paintArt(state, ppi), W = art.canvas.width, H = art.canvas.height, col = art.canvas, result = null;
    if (EMB) {
      result = EMB.stitch({
        art: art.canvas, kind: state.tab, area: { x: 0, y: 0, w: W, h: H }, inches: { w: A.spot.width, h: A.spot.height },
        pxPerInch: ppi, base: A.colors[state.color].hex, ground: 'towel', choices: state.emb || {}, limit: EMB_LIMIT,
        letters: state.tab === 'logo' ? null : { font: state.font, capInches: art.cap, twoLines: art.twoLines },
        logoSize: state.tab === 'logo' ? state.logoSize : null, fail: REVIEW_STATE === 'stitch-failed'
      });
      col = document.createElement('canvas'); col.width = W; col.height = H;
      var hgt = document.createElement('canvas'); hgt.width = W; hgt.height = H;
      EMB.paint(result, col, hgt);
    }
    return (memo = { sig: sig, canvas: col, ppi: ppi, result: result, bounds: bounds(col, ppi) });
  }
  // Where the artwork is in its canvas, in inches from the spot's centre (for the close-up's framing).
  function bounds(c, ppi) {
    var d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data, x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (var y = 0; y < c.height; y++) for (var x = 0; x < c.width; x++) {
      if (d[(y * c.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) return null;
    return { cx: ((x0 + x1) / 2 - c.width / 2) / ppi, cy: ((y0 + y1) / 2 - c.height / 2) / ppi, w: (x1 - x0) / ppi, h: (y1 - y0) / ppi };
  }
  // The stitches drawn into a canvas with a 2D transform `k` (scale s, offset x, y from photo pixels), turned with the spot.
  function drawStitches(g, state, k) {
    var m = stitched(state), sp = spotOn(state.color);
    g.save(); g.translate(sp.x * k.s + k.x, sp.y * k.s + k.y); g.rotate(sp.turn * Math.PI / 180);
    var w = sp.width * sp.ppi * k.s, h = sp.height * sp.ppi * k.s;
    g.imageSmoothingQuality = 'high'; g.drawImage(m.canvas, -w / 2, -h / 2, w, h);
    g.restore();
    return m;
  }
  function outline(g, state, alpha, k) {
    var light = !!A.colors[state.color].light;
    g.save(); g.beginPath();
    corners(spotOn(state.color)).forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0] * k.s + k.x, p[1] * k.s + k.y); });
    g.closePath(); g.setLineDash([12 * k.d, 9 * k.d]); g.lineWidth = 3 * k.d;
    g.strokeStyle = light ? 'rgba(18, 52, 42, ' + alpha + ')' : 'rgba(255, 255, 255, ' + (alpha + 0.12) + ')';
    g.stroke(); g.restore();
  }

  // ---- Drawing: the stage, and the close-up of the spot ----
  function drawStage(state) {
    var st = document.querySelector('[data-app-stage]'); if (!st) return false;
    var img = st.querySelector('[data-app-photo]'), src = picture(state.color);
    if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    var canvas = st.querySelector('[data-app-art]'), g = canvas.getContext('2d');
    g.clearRect(0, 0, canvas.width, canvas.height);
    var m = drawStitches(g, state, { s: 1, x: 0, y: 0 });
    outline(g, state, 0.4, { s: 1, x: 0, y: 0, d: 1 });
    st.querySelector('[data-app-chip]').textContent = 'Dashed line: the logo spot, up to ' + A.spot.width + ' × ' + A.spot.height + ' in';
    canvas.setAttribute('aria-label', 'Preview of your towel: ' + describe(state, m.result));
    var close = st.querySelector('[data-app-closeup]');
    if (close && !close.closest('figure').hidden) {
      // Framed on the artwork itself (a round logo is much smaller than the spot), so the stitches show close up.
      var sp = spotOn(state.color), b = m.bounds || { cx: 0, cy: 0, w: sp.width, h: sp.height }, t = sp.turn * Math.PI / 180;
      var side = Math.max(b.w, b.h, 0.8) * sp.ppi * 1.3, mx = sp.x + (b.cx * Math.cos(t) - b.cy * Math.sin(t)) * sp.ppi, my = sp.y + (b.cx * Math.sin(t) + b.cy * Math.cos(t)) * sp.ppi;
      var x0 = mx - side / 2, y0 = my - side / 2;
      var cg = close.getContext('2d'), ph = photo(state.color), s = close.width / side;
      cg.clearRect(0, 0, close.width, close.height);
      if (ph) {
        var f = ph.naturalWidth / A.w;
        cg.drawImage(ph, x0 * f, y0 * f, side * f, side * f, 0, 0, close.width, close.height);
        drawStitches(cg, state, { s: s, x: -x0 * s, y: -y0 * s });
      }
    }
    return m;
  }

  // The picture the cart and the recent-design cards keep: the front of the towel around the spot.
  function snapshot(state) {
    var shown = view; view = 'design';   // always the stage picture, whichever is on the stage
    try { return shot(state); } finally { view = shown; }
  }
  function shot(state) {
    var img = photo(state.color); if (!img) return null;
    // About 6 in around the spot, or more for a long spot (the caddy towel's 12.5 in), kept inside the picture.
    var sp = spotOn(state.color), sh = Math.min(Math.max(6, sp.width * 1.2 * 400 / 432, sp.height * 1.5) * sp.ppi, A.h), sw = sh * 432 / 400;
    var sx = Math.max(0, Math.min(A.w - sw, sp.x - sw / 2)), sy = Math.max(0, Math.min(A.h - sh, sp.y - sh * 0.5));
    var c = document.createElement('canvas'); c.width = 432; c.height = 400;
    var g = c.getContext('2d'), k = 400 / sh, f = img.naturalWidth / A.w;
    g.fillStyle = '#F2F2F0'; g.fillRect(0, 0, 432, 400);   // the stage's grey where the photo has none
    g.drawImage(img, sx * f, sy * f, sw * f, sh * f, 0, 0, 432, 400);
    drawStitches(g, state, { s: k, x: -sx * k, y: -sy * k });
    try { return c.toDataURL('image/webp', 0.9); } catch (e) { return null; }
  }

  // ---- Words: the design in a sentence, with each part's thread (the cart line and the saved design) ----
  // "White towel, embroidered with your logo (pinecrest-logo.jpg). Thread: Navy (EX-107)." With several parts, each is
  // named by its color in the artwork: "Threads: navy part in Navy thread (EX-107); gold part in Gold thread (EX-118)."
  function describe(state, res) {
    var font = FONT_NAMES[state.font] || 'Classic', what;
    if (state.tab === 'logo') what = 'your logo (' + (state.logo ? state.logo.name : 'logo') + ')';
    else if (state.tab === 'monogram') what = 'the monogram “' + (state.mono || '') + '” in ' + font + ' lettering';
    else what = '“' + [state.line1, state.line2].filter(Boolean).join(' / ') + '” in ' + font + ' lettering';
    var parts = EMB && res ? res.parts : [], one = parts.length === 1 && parts[0].thread;
    var threads = one ? ' Thread: ' + one.name + ' (' + one.code + ').' : parts.length ? ' Threads: ' + EMB.partsText(res) + '.' : '';
    return A.colors[state.color].name + ' towel, embroidered with ' + what + '.' + threads;
  }
  function syncControls(state) {
    byId('logo-size').value = String(state.logoSize);
    byId('logo-size-out').textContent = state.logoSize + '%';
    // The threads are picked in the embroidery designer, so the logo's color note stays out of view, as on the polo
    // page (designer.js shows or hides it by tab after this runs, so it's kept out of view with display).
    byId('logo-color-note').style.display = EMB ? 'none' : '';
  }
  // Review links: mark the one that matches this address (once the designer has tidied it, on the first draw).
  var marked = false;
  function markReview() {
    if (marked) return; marked = true;
    $$('.review-switch a[data-review]').forEach(function (a) {
      if (a.getAttribute('data-review') === location.search) a.setAttribute('aria-current', 'page');
    });
  }

  // ---- Real photos beside the stage (as the hat page's, D-148; owner, session 15): thumbnails left of the stage, your
  // design first, then Brawn & Fox's other photos of the color picked, plain. A photo covers the stage until the buyer
  // clicks Your design or changes the artwork (init); a new color swaps the photos, and goes back to the
  // design if that color has no such photo. ----
  var views = null;
  function setUpViews() {
    var row = document.querySelector('[data-towel-views]'), stage = document.querySelector('[data-app-stage]');
    var real = stage && stage.querySelector('[data-towel-real]');
    if (!row || !real) return;
    var current = 'design', color = null;
    function src(c, v, kind) { return A.views[v][kind].replace('{c}', c); }
    function build() {
      var list = ['design'].concat(A.colors[color].views || []);
      row.innerHTML = list.map(function (v) {
        var img = v === 'design' ? A.colors[color].photo : src(color, v, 'thumb');
        return '<button type="button" class="towel-view" data-towel-view="' + v + '" aria-pressed="' + (v === current) + '" aria-label="' +
          (v === 'design' ? 'Your design on the towel' : drawn(v) ? 'Your design on the towel, ' + A.views[v].label.toLowerCase() : 'Photo of the towel, ' + A.views[v].label.toLowerCase()) + '"><img src="' + img + '" alt="">' +
          (v === 'design' ? '<span class="view-tag">Yours</span>' : '') + '</button>';
      }).join('');
      $$('[data-towel-view]').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.towelView); }); });
      row.hidden = list.length < 2; row.parentNode.classList.toggle('has-views', list.length > 1);
    }
    // A view that shows the spot (the caddy towel's folded drawing) has the design drawn on it, on the stage.
    function drawn(v) { return v !== 'design' && A.views[v] && A.views[v].design && A.colors[color][v]; }
    function show(v, drawing) {
      if (v !== 'design' && (A.colors[color].views || []).indexOf(v) === -1) v = 'design';
      current = v;
      $$('[data-towel-view]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.towelView === v)); });
      var was = view;
      view = drawn(v) ? v : 'design';
      stage.classList.toggle('is-real', v !== 'design' && !drawn(v));
      if (view !== was && api && !drawing) api.render();   // (from draw itself, the stage is drawn right after)
      if (v === 'design' || drawn(v)) return;
      real.src = src(color, v, 'src');
      real.alt = 'Photo of the ' + A.colors[color].name + ' towel, ' + A.views[v].label.toLowerCase() + ', before your logo';
    }
    views = {
      show: show,
      back: function () { if (current !== 'design' && !drawn(current)) show('design'); },
      color: function (c) { if (c === color) return; color = c; build(); show(current, true); }
    };
  }

  window.HonorsProduct = {
    product: A.product, name: A.name, noun: A.noun, page: A.page,
    keep: ['logoSize', 'emb'],     // the logo's size and the thread picks are saved with the design
    colors: A.colors,
    line: { product: A.product },   // priced from cart.js (Chuck's price, D-181)
    min: A.min,
    minPx: Math.round(100 * Math.max(A.spot.width, A.spot.height)),   // about 100 pixels per inch across the spot (the polo's rule)
    nextLabel: { 1: 'Next: quantity', 2: 'Next: quantity' },
    unit: {
      count: function (n) { return n + (n === 1 ? ' towel' : ' towels'); },
      each: function (price) { return '$' + price + ' each'; },
      best: 'You’re getting the best price per towel.'
    },
    state: Object.assign({ code: A.code }, A.start),
    draw: function (state) {
      if (!A.colors[state.color]) state.color = Object.keys(A.colors)[0];
      syncControls(state);
      markReview();
      if (views) views.color(state.color);
      var m = drawStage(state), hook = document.querySelector('[data-embroidery-designer]');
      if (hook) {
        hook.hidden = !(m && m.result);
        if (m && m.result && ui) ui.update(m.result);
      }
      // Lettering too small to stitch is flagged by the embroidery designer, with its fix (AI-3), as on the polo page.
      return false;
    },
    design: function (d, state) {
      var m = stitched(state), shot = snapshot(state);
      Object.assign(d, { product: A.product, method: 'embroidery', emb: state.emb || {}, stitch: EMB && m.result ? EMB.file(m.result, state.code) : null,
        logoSize: state.logoSize, summary: describe(state, m.result), preview: shot, noPreview: !shot });
    },
    init: function (a) {
      api = a;
      setUpViews();
      // A change to the artwork brings the design back from a photo, so the buyer sees it (the photos are the plain towel).
      ['block-1'].forEach(function (id) {
        var block = byId(id); if (!block) return;
        ['click', 'input'].forEach(function (type) {
          block.addEventListener(type, function (e) { if (views && e.target.closest('button, input, select, textarea')) views.back(); });
        });
      });
      // Only the allowed styles are offered.
      $$('button[data-tab]').forEach(function (b) { if (A.styles.indexOf(b.dataset.tab) === -1) b.hidden = true; });
      // Load every photo now, so a color changes at once.
      Object.keys(A.colors).forEach(photo);
      byId('logo-size').addEventListener('input', function (e) { a.set({ logoSize: Number(e.target.value) }); });
      // The embroidery designer (UI-36): a part's thread changes the design; a fix it offers for the artwork itself (the
      // logo's size, the lettering, one line) is applied to the designer. Plain, as on the hat and polo pages (D-142).
      var hook = document.querySelector('[data-embroidery-designer]');
      if (hook && EMB) ui = EMB.designer(hook, {
        plain: true,
        onChange: function (choices) { a.set({ emb: choices }); },
        onFix: function (fix) { if (fix.line2 === '') byId('line2').value = ''; a.set(fix); }
      });
      if (document.fonts) {
        Object.keys(FONTS).forEach(function (k) { document.fonts.load('100px ' + FONTS[k]); });
        document.fonts.load('700 12px Figtree');
        // Restitch once the lettering's fonts are in, so the stitches follow the real letters.
        document.fonts.ready.then(function () { fontsDone++; a.render(); });
      }
    }
  };
})();

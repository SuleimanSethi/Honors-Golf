// The hat page (UI-11): describes the hat to the shared designer (designer.js) and paints its decoration.
// After the lock (D-130, D-137) the page opens on the hat the buyer clicked in Shop all, as it's made: its style is
// fixed here (no style picker; the breadcrumb leads back to the hats), its colorway can change, and nothing else about
// the hat can (no hat, rope or strap colors). The front is decorated with a patch (D-55: a logo, text or monogram on
// it, its shape and material, the patch and edge colors, and the thread color) or with direct embroidery (D-121): the
// same artwork stitched straight onto the front, in one thread color, inside an example area.
// The decoration is painted on a square canvas that the 3D view (hat3d.js) projects straight onto the patch, or onto
// the front of the crown, from the front, so nothing ever stretches. A second canvas holds the raised areas (a height
// map) for the stitched or molded look. The Origin has a 3D model; The Axis switches to 3D when the 3D session sends its
// file and its colors (until then ?glb= previews it); the others show their photo, front on, with the decoration drawn
// on it (D-138; hat-colorways.js has the styles, colorways and placements).
// Embroidered work (direct embroidery and the embroidered patch) goes through the shared embroidery designer and
// stitched preview (embroidery.js, UI-36, UI-37, D-139): the artwork is split into parts, each with a thread from the
// example chart and standard stitches for its shape (D-141: the buyer doesn't pick a stitch), and the stitches are
// painted from the stitch plan. Direct embroidery is painted by
// one replaceable function, HonorsHat.paintEmbroidery. PVC patches are painted as before.
// The decoration is picked first (D-140): the page opens with nothing picked, the hat as made with nothing on it, and
// Artwork and the details wait until the buyer picks a patch or direct embroidery. An address or a design that already
// says which opens with it picked (?deco=, a cart line being edited, a saved or recent design); the review states open
// with the patch unless they name one. Switching after that keeps the artwork.
// Two extra spots, embroidery only (D-168): the side and over the back strap opening, each switched on in More spots
// (after the front's details) with its own artwork, +$3 a hat each when it has artwork (cart.js extraSpot); their sizes
// are SPOT_SIZES, and where they sit is a placeholder until Chuck's photos (OQ-7). Each is stitched on its own canvases
// (paintSpots), handed to the 3D view as HonorsHat.latest.spots.
// Colors, color limits, patch and area sizes and the smallest stitchable lettering are examples until the patch maker
// and embroiderer set them (OQ-7); prices are examples until Chuck sets them (OQ-3).
(function () {
  'use strict';

  var QUERY = (function () { try { return new URLSearchParams(window.location.search); } catch (e) { return new URLSearchParams(''); } })();
  // Review state ?state=no-3d (UI-26): the browser refuses WebGL, as on a machine without 3D support, so the page
  // takes its real fallback path (hat3d.js can't start and shows the still picture). Nothing else changes.
  var REVIEW_STATE = QUERY.get('state') || '';
  if (REVIEW_STATE === 'no-3d') {
    var getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type) { return /webgl/i.test(type) ? null : getContext.apply(this, arguments); };
  }

  // ---- The hat the buyer clicked (D-137): ?style= from Shop all (none or unknown = The Origin, as the header's Hats
  // link opens it), ?colorway=NNN optional. A saved design opened with ?design= opens on its own hat. ----
  var STYLES = window.HonorsHatStyles || {};
  function savedDesign(code) {
    try { return (JSON.parse(localStorage.getItem('honors-recent-designs') || '[]') || []).filter(function (d) { return d.code === code; })[0] || null; }
    catch (e) { return null; }
  }
  var fromDesign = QUERY.get('design') && savedDesign(QUERY.get('design'));
  var STYLE_ID = fromDesign && fromDesign.product === 'hat' && STYLES[fromDesign.style] ? fromDesign.style
    : STYLES[QUERY.get('style')] ? QUERY.get('style') : 'the-origin';
  var STYLE = STYLES[STYLE_ID];
  // Preview a model from the 3D session (session 12): ?glb=<url> on this computer only (127.0.0.1 or localhost) shows that
  // file as this style's 3D hat, e.g. hat.html?style=the-axis&glb=http://127.0.0.1:5300/work/axis.glb
  var GLB = QUERY.get('glb');
  if (GLB && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(GLB) && STYLE) STYLE = Object.assign({}, STYLE, { model: GLB });
  function colorway(num) { return STYLE.colorways.filter(function (c) { return c.num === num; })[0] || STYLE.colorways[0]; }
  var START_COLORWAY = colorway(QUERY.get('colorway')).num;

  // ---- Which decoration the page opens with (D-140): none, unless something already says ----
  // A cart line being edited: the cart's Edit design link names the hat's style, colorway and artwork tab (cart.js) but
  // not its decoration, so the line is looked up in the sample cart (cart.js keeps it in sessionStorage). A hat line
  // that doesn't name one is a patch (it was added before direct embroidery). Once the link carries ?deco= this can go.
  function editedCartLine() {
    var from = null; try { from = new URL(document.referrer); } catch (e) { return null; }
    if (from.origin !== window.location.origin || !/\/cart\.html$/.test(from.pathname) || !QUERY.get('style')) return null;
    var lines = []; try { lines = JSON.parse(sessionStorage.getItem('honors-sample-cart')) || []; } catch (e) { lines = []; }
    var kind = QUERY.get('tab') || 'text', cw = QUERY.get('colorway');
    var line = (Array.isArray(lines) ? lines : []).filter(function (l) {
      return l && l.product === 'hat' && (STYLES[l.style] ? l.style : 'the-origin') === STYLE_ID && (!cw || l.colorway === cw) && (l.kind || 'text') === kind;
    })[0];
    return line && line.deco === 'embroidery' ? 'embroidery' : 'patch';
  }
  // The review states show a designed hat, so they open with the patch unless the address names a decoration.
  var REVIEW_STATES = ['upload-failed', 'cart-unreachable', 'no-3d', 'stitch-failed'];
  function startDeco() {
    var asked = QUERY.get('deco');
    if (asked === 'patch' || asked === 'embroidery') return asked;
    if (REVIEW_STATES.indexOf(REVIEW_STATE) !== -1 || QUERY.get('buyer') === 'signed-in') return 'patch';
    return editedCartLine();   // a saved or recent design brings its own (designer.js restores it)
  }

  var SIZE = 2048;   // the decoration's canvases; 2048 keeps small lettering sharp when the buyer zooms in (was 1024, session 12)
  // Each patch's printed face as a share of the square canvas (height over width) and its real width in inches, from
  // the 3D session's v7 model (the-origin.glb, D-143): the whole patch with its rim is 2¼, 2¼ × 2¼ and 3 × 1¾ in, the
  // face a little inside that. The model is 1.40× real size, so these are its sizes ÷ 1.40 (its deliver/the-origin.md).
  var SHAPES = {
    round: { name: 'Round', mesh: 'Round', w: 1, h: 1.000, inches: 2.095 },
    square: { name: 'Square', mesh: 'Square', w: 1, h: 0.994, inches: 2.119 },
    rect: { name: 'Rectangle', mesh: 'Rectangular', w: 1, h: 0.567, inches: 2.869 }
  };
  // Patch sizes (D-170, D-198, tracker t73): Chuck's set sizes, the whole patch to the outside of its edge, never above
  // 2 in tall; the buyer picks one, and the largest is picked first (closest to the 2¼ in example patches before). The
  // edge keeps its real width at every size (the 3D session's rims, deliver/the-origin.md: left, right, bottom, top in
  // inches), so a smaller patch has a smaller printed face, not a thinner edge. The SHAPES above are the files' own
  // patches as built, which the 3D view resizes (hat3d.js); `size` is the step, 0 to 3, so it carries across shapes.
  var SIZES = {
    round: [[1, 1], [1.5, 1.5], [1.75, 1.75], [2, 2]],
    square: [[1, 1], [1.5, 1.5], [1.75, 1.75], [2, 2]],
    rect: [[1.5, 1], [2, 1.4], [2.5, 1.67], [3, 2]]
  };
  var RIMS = { round: [0.078, 0.078, 0.089, 0.079], square: [0.066, 0.066, 0.071, 0.072], rect: [0.065, 0.065, 0.064, 0.061] };
  var LARGEST = 3;
  function sizeStep(state) { var n = Number(state.size); return n >= 0 && n <= LARGEST && n % 1 === 0 ? n : LARGEST; }
  function sizeLabel(shape, step) {
    var wh = SIZES[shape][step];
    return (shape === 'round' ? wh[0] : wh[0] + ' × ' + wh[1]) + ' in';
  }
  // The patch the buyer picked, at their size: its printed face as a share of the square canvas and its real width.
  function patchOf(state) {
    var shape = SHAPES[state.shape] ? state.shape : 'round', step = sizeStep(state), wh = SIZES[shape][step], r = RIMS[shape];
    var fw = wh[0] - r[0] - r[1], fh = shape === 'round' ? fw : wh[1] - r[2] - r[3];
    return { name: SHAPES[shape].name, mesh: SHAPES[shape].mesh, w: 1, h: fh / fw, inches: fw, whole: wh, rim: r, step: step, label: sizeLabel(shape, step) };
  }
  // Direct embroidery's area on the front, Chuck's largest embroidered logo (D-239, replacing D-168's 3.5 × 2): 4 by 2
  // inches, centred where the patch sits. The square canvas spans its width; the artwork fits inside it, with a hair of
  // margin, never stretched.
  var AREA = { name: 'Embroidery area', w: 1, h: 2 / 4, inches: 4, tall: 2, margin: 0.03 };
  // The two extra spots (D-168: "front, side, and over the back loop hole … Side and back will only be embroidery"),
  // their largest artwork in inches: the side 2.5 × 2 (D-239, replacing D-168's 2 × 1); over the back strap opening a
  // text arch 4 × 1 or a logo 2 × 1.5 (D-168). Every size on the page and in the summary comes from here. Each spot sits
  // where it did (D-249), the bigger side growing round the same centre: on the side panel on the wearer's left, and
  // centred just above the strap opening.
  var SPOT_SIZES = { side: { w: 2.5, h: 2 }, arch: { w: 4, h: 1 }, logo: { w: 2, h: 1.5 } };
  // Text and monograms on the front's direct embroidery come in three widths (D-255, Chuck: "small- 1.5 inch wide,
  // medium- 2.5 inch wide, large 4 inch wide"): the lettering is drawn that wide, its height following, within the
  // area's 2 in (so a tall monogram may come out narrower). Large is picked first. Patches keep their patch sizes and
  // the side and back their spot sizes.
  var LETTER_SIZES = { small: { name: 'Small', w: 1.5 }, medium: { name: 'Medium', w: 2.5 }, large: { name: 'Large', w: 4 } };
  function letterSizeOf(state) { return LETTER_SIZES[state.letterSize] ? state.letterSize : 'large'; }
  // The lettering's width in inches for the front, or 0 where it simply fills its patch (patches, logos).
  function letterWidth(state) { return state.deco === 'embroidery' && state.tab !== 'logo' ? LETTER_SIZES[letterSizeOf(state)].w : 0; }
  // A spot as it starts (off). Switched on, the side starts on the buyer's logo (its Text and Monogram on the front's
  // sample line and letters) and the back on a text arch of the sample club's name, both in Classic lettering. Until the
  // buyer picks a thread (`threadPicked`), a spot's thread follows the hat: Forest, or White where Forest barely shows
  // on its crown (spotThreads, on every draw). A spot is always replaced, never changed in place (designer.js set()
  // assigns each key).
  var SPOT_START = {
    side: { on: false, tab: 'logo', text: 'Pinecrest', mono: 'PGC', font: 'classic', color: 'forest', threadPicked: false },
    back: { on: false, kind: 'arch', text: 'Pinecrest Golf Club', font: 'classic', color: 'forest', threadPicked: false }
  };
  var SPOT_IDS = ['side', 'back'], SPOT_TEXT_MAX = 20;   // one line, at most 20 characters (D-223)
  function freshSpot(id) { return Object.assign({}, SPOT_START[id]); }
  // A spot read from a saved design: one saved before the spots (or not a spot at all) starts again, off; a field it
  // doesn't know takes the starting value, so the buyer's other choices survive (one saved before `threadPicked` has its
  // thread follow the hat).
  function cleanSpot(id, v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return freshSpot(id);
    var start = SPOT_START[id], out = {}, changed = false;
    Object.keys(start).forEach(function (k) {
      var x = v[k];
      if (k === 'text' && typeof x === 'string' && x.length > SPOT_TEXT_MAX) { x = x.slice(0, SPOT_TEXT_MAX); changed = true; }
      var ok = k === 'on' || k === 'threadPicked' ? typeof x === 'boolean'
        : k === 'tab' ? x === 'logo' || x === 'text' || x === 'monogram'
        : k === 'kind' ? x === 'arch' || x === 'logo'
        : k === 'text' ? typeof x === 'string'
        : k === 'mono' ? typeof x === 'string' && /^[A-Z]{0,3}$/.test(x)
        : k === 'font' ? FONTS.hasOwnProperty(x)
        : k === 'color' ? THREADS.hasOwnProperty(x) : false;
      out[k] = ok ? x : start[k];
      if (!ok) changed = true;
    });
    return changed ? out : v;
  }
  // A thread that shows, until the buyer picks one: a spot whose thread wasn't picked takes Forest, or White where Forest
  // barely shows on this hat's crown (the embroidery designer's contrast limit), so it follows a colorway change. The
  // spot is replaced only when its thread actually changes.
  function spotThreads(state) {
    var auto = EMB && EMB.contrast(THREADS.forest.hex, crownHex(state)) < EMB.LIMITS.contrast ? 'white' : 'forest';
    SPOT_IDS.forEach(function (id) {
      var sp = state[id];
      if (!sp.threadPicked && sp.color !== auto) state[id] = Object.assign({}, sp, { color: auto });
    });
  }
  // What a spot is set to show: the side's Logo, Text or Monogram; the back's Text arch or Logo.
  function spotMode(id, sp) { return id === 'side' ? sp.tab : sp.kind; }
  // A spot has artwork when it shows the logo (the page always has one), or text or letters that aren't blank.
  function spotHasArt(id, sp) {
    var mode = spotMode(id, sp);
    return mode === 'logo' || !!String((mode === 'monogram' ? sp.mono : sp.text) || '').trim();
  }
  // A spot counts (priced and named) when the front's decoration is picked, the spot is on and it has artwork. The
  // price (priceLine) and the summary (describe) both use this one rule.
  function spotOn(state, id) {
    var sp = state && state[id];
    return !!(state && state.deco && sp && sp.on && spotHasArt(id, sp));
  }
  function spotCount(state) { return SPOT_IDS.filter(function (id) { return spotOn(state, id); }).length; }
  function inchesText(s) { return s.w + ' × ' + s.h + ' in'; }
  // A size in the panel's own words: halves and quarters as fractions (3.5 → "3½"), anything else as it is.
  function fractionText(n) {
    var whole = Math.floor(n), f = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[n - whole];
    return f ? (whole ? String(whole) : '') + f : String(n);
  }
  var MATERIALS = {
    fabric: { name: 'Fabric', short: 'fabric', colors: 8, verb: 'printed', color: 'Lettering color' },   // Angle3D's "Fabric patch" (D-144; was "Embroidered")
    pvc: { name: 'Rubber (PVC)', short: 'PVC', colors: 6, verb: 'molded', color: 'Lettering color' }
  };
  var PATCH_COLORS = {
    offwhite: { name: 'Off-white', hex: '#F4F2EC' }, forest: { name: 'Forest', hex: '#1F4A36' },
    navy: { name: 'Navy', hex: '#232B40' }, black: { name: 'Black', hex: '#262626' },
    khaki: { name: 'Khaki', hex: '#BCB29D' }, grey: { name: 'Grey', hex: '#A3A6A8' }
  };
  var THREADS = {
    white: { name: 'White', hex: '#F4F2EC' }, black: { name: 'Black', hex: '#1A1B1F' },
    forest: { name: 'Forest', hex: '#1F4A36' }, navy: { name: 'Navy', hex: '#1F2E55' },
    gold: { name: 'Gold', hex: '#9A7128' }, red: { name: 'Red', hex: '#C8262B' }
  };
  var FONTS = {
    classic: "'Marcellus', Georgia, serif", block: "'Alfa Slab One', Georgia, serif",
    script: "'Pinyon Script', cursive", clean: "'Figtree', 'Helvetica Neue', sans-serif"
  };
  var FONT_NAMES = { classic: 'Classic', block: 'Block', script: 'Script', clean: 'Clean' };
  // Capitals smaller than this (about 3.3 mm) are hard to stitch or mold cleanly. Two short lines such as
  // "Pinecrest / Golf Club" pass in every lettering on a round patch; "Pinecrest Country Club" doesn't.
  var MIN_CAP_INCHES = 0.13;

  function byId(id) { return document.getElementById(id); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function canvas() { var c = document.createElement('canvas'); c.width = c.height = SIZE; return c; }
  var colorCanvas = canvas(), heightCanvas = canvas(), artCanvas = canvas();

  // ---- Where artwork may go: the patch minus a margin (the safe area, spec H-3), or the embroidery area ----
  function region(state) {
    var shape = state.shape, emb = state.deco === 'embroidery', s = emb ? AREA : patchOf(state), pw = s.w * SIZE, ph = s.h * SIZE, m = (emb ? AREA.margin : 0.12) * Math.min(pw, ph);
    return { shape: emb ? 'area' : shape, round: !emb && shape === 'round', pw: pw, ph: ph, x: (SIZE - pw) / 2, y: (SIZE - ph) / 2,
      r: pw / 2 - m, sw: pw - 2 * m, sh: ph - 2 * m, pxPerInch: SIZE / s.inches };
  }
  // The largest box of this width-to-height ratio that fits the safe area, so artwork re-fits every shape unstretched.
  function fit(aspect, R) {
    if (R.round) { var h = 2 * R.r / Math.sqrt(1 + aspect * aspect); return { w: aspect * h, h: h }; }
    var w = R.sw, hh = w / aspect;
    if (hh > R.sh) { hh = R.sh; w = hh * aspect; }
    return { w: w, h: hh };
  }
  // The scale that fits a logo's visible part (its footprint) to the safe area: on a round patch by how far the
  // logo reaches from its centre, so a round logo fills a round patch; otherwise by its visible box.
  // The same box at `inches` wide (a lettering size), where it fits; `tall` when the area's height holds it narrower.
  function fitWide(aspect, R, inches) {
    var f = fit(aspect, R), want = inches * R.pxPerInch;
    if (!inches || R.round) return f;
    var w = Math.min(f.w, want), tall = f.w < R.sw - 0.5 && f.w < want - 0.5;
    return { w: w, h: w / aspect, tall: tall };
  }
  function fitScale(fp, R) {
    return R.round ? R.r / fp.reach : Math.min(R.sw / fp.w, R.sh / fp.h);
  }
  // The sample logo's footprint in its own units: the ring (radius 66), or its white square when that's kept.
  function sampleFootprint(white) {
    return white ? { cx: 0, cy: 0, w: 156, h: 156, reach: 78 * Math.SQRT2 } : { cx: 0, cy: 0, w: 132, h: 132, reach: 66 };
  }
  // An uploaded logo's footprint, measured from a small copy: the box around its visible pixels, and the farthest
  // visible pixel from that box's centre (in the image's own pixels).
  var footprints = {};
  function footprint(img, key) {
    if (footprints[key]) return footprints[key];
    var n = 128, c = document.createElement('canvas'); c.width = c.height = n;
    var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, n, n);
    var d = g.getImageData(0, 0, n, n).data, x0 = n, y0 = n, x1 = -1, y1 = -1, pts = [];
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      if (d[(y * n + x) * 4 + 3] < 40) continue;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; pts.push(x, y);
    }
    if (x1 < 0) { x0 = y0 = 0; x1 = y1 = n - 1; pts = [0, 0, n - 1, n - 1]; }
    var sx = img.naturalWidth / n, sy = img.naturalHeight / n, mx = (x0 + x1 + 1) / 2, my = (y0 + y1 + 1) / 2, reach = 0;
    for (var i = 0; i < pts.length; i += 2) {
      // The pixel's far corner from the centre.
      var dx = (Math.abs(pts[i] + 0.5 - mx) + 0.5) * sx, dy = (Math.abs(pts[i + 1] + 0.5 - my) + 0.5) * sy;
      reach = Math.max(reach, Math.sqrt(dx * dx + dy * dy));
    }
    return (footprints[key] = { cx: mx * sx, cy: my * sy, w: (x1 - x0 + 1) * sx, h: (y1 - y0 + 1) * sy, reach: reach });
  }

  // ---- Images: the sample logo is drawn directly; uploads load once and repaint when ready ----
  var images = {}, api = null;
  function image(url) {
    if (!images[url]) {
      var img = new Image();
      images[url] = { img: img, ready: false };
      img.onload = function () { images[url].ready = true; if (api) api.render(); };
      img.src = url;
    }
    return images[url].ready ? images[url].img : null;
  }
  // The same sample art as the ball designer, centred on (cx, cy) at k pixels per unit.
  function drawSampleLogo(g, cx, cy, k, withWhite) {
    g.save(); g.translate(cx, cy); g.scale(k, k);
    if (withWhite) { g.fillStyle = '#FFFFFF'; g.fillRect(-78, -78, 156, 156); }
    g.strokeStyle = g.fillStyle = '#1F2E55';
    g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 64, 0, Math.PI * 2); g.stroke();
    g.beginPath(); [[0, -50], [20, -18], [11, -18], [27, 6], [-27, 6], [-11, -18], [-20, -18]].forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
    g.closePath(); g.fill(); g.fillRect(-5, 6, 10, 11);
    g.textAlign = 'center'; g.font = '700 12px Figtree, sans-serif'; spacing(g, 2); g.fillText('PINECREST', 0, 36);
    g.font = '400 8px Figtree, sans-serif'; g.fillText('GOLF CLUB', 0, 50);
    g.restore();
  }
  function spacing(g, px) { if ('letterSpacing' in g) g.letterSpacing = px + 'px'; }

  // ---- Logo colors (spec H-5): reduced to the material's limit, with a notice ----
  var paletteCache = {};
  function logoPalette(img, key, limit) {
    var id = key + '|' + limit;
    if (paletteCache[id]) return paletteCache[id];
    var c = document.createElement('canvas'), n = 64; c.width = c.height = n;
    var g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, n, n);
    var d = g.getImageData(0, 0, n, n).data, clusters = [], total = 0;
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue;
      total++;
      var hit = null;
      for (var j = 0; j < clusters.length && !hit; j++) {
        var cl = clusters[j], dr = cl.r - d[i], dg = cl.g - d[i + 1], db = cl.b - d[i + 2];
        if (dr * dr + dg * dg + db * db < 40 * 40) hit = cl;
      }
      if (hit) { hit.n++; } else clusters.push({ r: d[i], g: d[i + 1], b: d[i + 2], n: 1 });
    }
    // Colors that cover at least 2% of the logo count; anti-aliased edges don't.
    var real = clusters.filter(function (cl) { return cl.n >= total * 0.02; }).sort(function (a, b) { return b.n - a.n; });
    var out = { count: real.length, palette: real.length > limit ? real.slice(0, limit) : null };
    paletteCache[id] = out;
    return out;
  }
  function reduceColors(g, x, y, w, h, palette) {
    x = Math.floor(x); y = Math.floor(y); w = Math.ceil(w); h = Math.ceil(h);
    var data = g.getImageData(x, y, w, h), d = data.data;
    for (var i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      var best = palette[0], bestD = Infinity;
      for (var j = 0; j < palette.length; j++) {
        var p = palette[j], dr = p.r - d[i], dg = p.g - d[i + 1], db = p.b - d[i + 2], dd = dr * dr + dg * dg + db * db;
        if (dd < bestD) { bestD = dd; best = p; }
      }
      d[i] = best.r; d[i + 1] = best.g; d[i + 2] = best.b;
    }
    g.putImageData(data, x, y);
  }

  // ---- Surface texture: twill for the patch fabric (the stitches come from embroidery.js) ----
  function pattern(g, draw, size) {
    var c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
    return g.createPattern(c, 'repeat');
  }
  function twill(p, s) { p.strokeStyle = 'rgba(0,0,0,0.5)'; p.lineWidth = 1.2; for (var i = -s; i <= s; i += 5) { p.beginPath(); p.moveTo(i, s); p.lineTo(i + s, 0); p.stroke(); } }

  // ---- The artwork, painted on its own transparent canvas; answers whether text is too small to stitch ----
  // `target` is the square canvas to paint on: the front's artCanvas, or a side or back spot's own (paintSpots), each
  // with its region R in that canvas's pixels.
  // `wide`: the lettering's width in inches (letterWidth, the front's direct embroidery), or 0 to fill the area.
  function paintArt(state, R, target, wide) {
    var n = target.width, g = target.getContext('2d', { willReadFrequently: true }), cx = n / 2, cy = n / 2, small = false;
    var thread = THREADS[state.color] ? THREADS[state.color].hex : THREADS.forest.hex, fam = FONTS[state.font] || FONTS.classic;
    g.clearRect(0, 0, n, n);
    g.fillStyle = thread; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; spacing(g, 0);
    var info = { reducedFrom: 0 }, emb = state.deco === 'embroidery';

    if (state.tab === 'logo') {
      var pct = (state.logoSize || 85) / 100;
      if (state.logo.sample) {
        var white = !state.logo.bgRemoved, sk = fitScale(sampleFootprint(white), R) * pct;
        drawSampleLogo(g, cx, cy, sk, white);
        info.sample = { cx: cx, cy: cy, k: sk };
      } else if (state.logo.url && !state.logo.isPdf) {
        var img = image(state.logo.url);
        if (img && img.naturalWidth) {
          var fp = footprint(img, state.logo.url), s = fitScale(fp, R) * pct;
          var x = cx - fp.cx * s, y = cy - fp.cy * s, w = img.naturalWidth * s, h = img.naturalHeight * s;
          g.drawImage(img, x, y, w, h);
          // Embroidery (patch or direct) is stitched in up to 8 threads (EMB_COLORS), PVC molded in up to 6.
          var pal = logoPalette(img, state.logo.url, emb ? EMB_COLORS : MATERIALS[state.material].colors);
          if (pal && pal.palette) {
            var rx = Math.max(0, x), ry = Math.max(0, y);
            reduceColors(g, rx, ry, Math.min(n, x + w) - rx, Math.min(n, y + h) - ry, pal.palette);
            info.reducedFrom = pal.count;
          }
        }
      }
      // Embroidered work keeps the logo's own colors here: the embroidery designer splits it into parts, one thread
      // each. White or very light areas (a kept white background) aren't stitched; the fabric shows there.
    } else if (state.tab === 'monogram') {
      var letters = state.mono || '';
      if (letters) {
        g.font = '100px ' + fam; spacing(g, 6);
        var m = g.measureText(letters), mw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, mh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        var mf = fitWide(mw / mh, R, wide), k = mf.h / mh;
        g.font = Math.round(100 * k) + 'px ' + fam; spacing(g, Math.round(6 * k));
        g.fillText(letters, cx + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) * k / 2, cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * k / 2);
        info.capInches = mf.h / R.pxPerInch;   // monogram letters are capitals: their height is the block's
        info.wideInches = mf.w / R.pxPerInch; info.tall = !!mf.tall;
      }
    } else {
      // Two lines: the second at 72% of the first, like a club patch. The block fits the safe area.
      var lines = [state.line1 || '', state.line2 || ''].filter(function (t) { return t.trim(); });
      if (lines.length) {
        var scale = [1, 0.72], gap = 26;
        var ms = lines.map(function (t, i) { g.font = (100 * scale[i]) + 'px ' + fam; return g.measureText(t); });
        var bw = Math.max.apply(null, ms.map(function (x) { return x.actualBoundingBoxLeft + x.actualBoundingBoxRight; }));
        var hs = ms.map(function (x) { return x.actualBoundingBoxAscent + x.actualBoundingBoxDescent; });
        var bh = hs.reduce(function (a, b) { return a + b; }, 0) + (lines.length - 1) * gap;
        var tf = fitWide(bw / bh, R, wide), kk = tf.h / bh, y = cy - tf.h / 2;
        info.wideInches = tf.w / R.pxPerInch; info.tall = !!tf.tall;
        lines.forEach(function (t, i) {
          var size = 100 * scale[i] * kk;
          g.font = size + 'px ' + fam;
          g.fillText(t, cx, y + ms[i].actualBoundingBoxAscent * kk);
          y += hs[i] * kk + gap * kk;
          if (size * 0.7 / R.pxPerInch < MIN_CAP_INCHES) small = true;
          info.capInches = Math.min(info.capInches || Infinity, size * 0.7 / R.pxPerInch);
        });
        info.twoLines = lines.length > 1;
      }
    }
    info.small = small;
    return info;
  }

  // ---- The back's text arch (D-168): one line on an upward arc over the strap opening, highest in the middle, centred,
  // each letter standing square to the curve. The line's ends sit about ARCH_SAG of the area's height below its middle
  // (a very short line turns at most ARCH_TURN each side, so it never curls), and the line is as large as fits the
  // area's safe part, with the front's margin. Lettering and thread are the spot's own. Answers its capitals' height,
  // measured as paintArt measures a line (0.7 of the type size). The curve is Claude's call (the spec leaves it to the
  // builder). ----
  var ARCH_SAG = 0.18, ARCH_TURN = 1;   // a share of the area's height; radians
  function paintArch(spot, R, target) {
    var n = target.width, g = target.getContext('2d', { willReadFrequently: true }), info = { small: false, reducedFrom: 0 };
    var fam = FONTS[spot.font] || FONTS.classic, text = String(spot.text || '').trim();
    g.clearRect(0, 0, n, n);
    if (!text) return info;
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; spacing(g, 0);
    // Each letter at 100 px: its middle along the line (measured from the line's start, so pairs keep their kerning)
    // and its ink around that middle.
    g.font = '100px ' + fam;
    var chars = Array.from(text), len = 0, glyphs = chars.map(function (ch, i) {
      var before = g.measureText(chars.slice(0, i).join('')).width, after = g.measureText(chars.slice(0, i + 1).join('')).width, m = g.measureText(ch);
      len = after;
      return { ch: ch, mid: (before + after) / 2, l: m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent };
    });
    var sag = ARCH_SAG * R.ph;
    // The letters at k times 100 px: each baseline point on a circle under the line's middle, turned to the curve.
    function lay(k) {
      var half = len * k / 2, f0 = 0, f1 = ARCH_TURN;
      // The half-turn φ whose arc of length `half` dips `sag`: (1 − cos φ) / φ = sag / half, rising with φ.
      if ((1 - Math.cos(f1)) / f1 <= sag / half) f0 = f1;
      else for (var j = 0; j < 40; j++) { var mid = (f0 + f1) / 2; if ((1 - Math.cos(mid)) / mid < sag / half) f0 = mid; else f1 = mid; }
      var turn = Math.max(f0, 1e-6), radius = half / turn, box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      var placed = glyphs.map(function (q) {
        var t = (q.mid - len / 2) * k / radius, px = radius * Math.sin(t), py = radius * (1 - Math.cos(t)), cs = Math.cos(t), sn = Math.sin(t);
        [[-q.l, -q.a], [q.r, -q.a], [-q.l, q.d], [q.r, q.d]].forEach(function (c) {
          var x = px + (c[0] * cs - c[1] * sn) * k, y = py + (c[0] * sn + c[1] * cs) * k;
          box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y);
        });
        return { ch: q.ch, x: px, y: py, turn: t };
      });
      return { placed: placed, box: box };
    }
    // The largest size that fits the safe area.
    var lo = 0, hi = 20;
    for (var i = 0; i < 40; i++) {
      var k = (lo + hi) / 2, b = lay(k).box;
      if (b.x1 - b.x0 <= R.sw && b.y1 - b.y0 <= R.sh) lo = k; else hi = k;
    }
    if (!(lo > 0)) return info;
    var L = lay(lo), ox = n / 2 - (L.box.x0 + L.box.x1) / 2, oy = n / 2 - (L.box.y0 + L.box.y1) / 2;
    g.fillStyle = THREADS[spot.color] ? THREADS[spot.color].hex : THREADS.forest.hex;
    g.font = (100 * lo) + 'px ' + fam;
    L.placed.forEach(function (p) {
      g.save(); g.translate(ox + p.x, oy + p.y); g.rotate(p.turn); g.fillText(p.ch, 0, 0); g.restore();
    });
    info.capInches = 100 * lo * 0.7 / R.pxPerInch;
    info.small = info.capInches < MIN_CAP_INCHES;
    return info;
  }

  // ---- The sample logo's parts, for the embroidery designer: the same drawing as drawSampleLogo, one part per canvas
  // (the ring, the tree and the lettering), so each can take its own thread and its own standard stitch. ----
  var sampleCanvases = {};
  function sampleLayers(sp) {
    return [['ring', 'Ring'], ['tree', 'Tree'], ['lettering', 'Lettering']].map(function (p) {
      var c = sampleCanvases[p[0]] = sampleCanvases[p[0]] || canvas(), g = c.getContext('2d', { willReadFrequently: true });   // read back by the designer
      g.clearRect(0, 0, SIZE, SIZE);
      g.save(); g.translate(sp.cx, sp.cy); g.scale(sp.k, sp.k); g.strokeStyle = g.fillStyle = '#1F2E55';
      if (p[0] === 'ring') { g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 64, 0, Math.PI * 2); g.stroke(); }
      else if (p[0] === 'tree') {
        g.beginPath(); [[0, -50], [20, -18], [11, -18], [27, 6], [-27, 6], [-11, -18], [-20, -18]].forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); });
        g.closePath(); g.fill(); g.fillRect(-5, 6, 10, 11);
      } else {
        g.textAlign = 'center'; g.font = '700 12px Figtree, sans-serif'; spacing(g, 2); g.fillText('PINECREST', 0, 36);
        g.font = '400 8px Figtree, sans-serif'; g.fillText('GOLF CLUB', 0, 50);
      }
      g.restore();
      return { id: p[0], name: p[1], canvas: c };
    });
  }

  // ---- Embroidered work (UI-36, UI-37): the artwork goes through the shared embroidery designer (embroidery.js),
  // which splits it into parts, applies the buyer's threads, plans the standard stitches and checks the rules. ----
  var EMB = window.HonorsEmbroidery, EMB_COLORS = 8, stitched = null;
  function designerOn(state) { return state.deco === 'embroidery'; }   // only direct embroidery is stitched (D-144)
  // What the stitches lie on: the crown's color, or the patch's.
  function groundHex(state) { return state.deco === 'embroidery' ? crownHex(state) : PATCH_COLORS[state.patch].hex; }
  function stitchArt(state, R, info) {
    var emb = state.deco === 'embroidery', s = emb ? AREA : patchOf(state);
    return EMB.stitch({
      art: artCanvas, layers: state.tab === 'logo' && info.sample ? sampleLayers(info.sample) : null, kind: state.tab,
      area: { x: R.x, y: R.y, w: R.pw, h: R.ph }, inches: emb ? { w: AREA.inches, h: AREA.tall } : { w: s.inches, h: s.inches * s.h },
      pxPerInch: R.pxPerInch, base: groundHex(state), ground: emb ? 'hat' : 'patch', choices: state.emb || {}, limit: EMB_COLORS,
      letters: state.tab === 'logo' ? null : { font: state.font, capInches: info.capInches || 0, twoLines: !!info.twoLines },
      logoSize: state.tab === 'logo' ? state.logoSize : null, fail: REVIEW_STATE === 'stitch-failed'
    });
  }

  // ---- Direct embroidery (H-10): the one place its artwork is painted, replaceable as HonorsHat.paintEmbroidery.
  // `job` carries everything it needs: job.color and job.height (the two square canvases the 3D view and the photo
  // read, SIZE px; this paints them both), job.art (the artwork alone, fitted to the area in its own colors, on a
  // transparent canvas the same size), job.stitched (the embroidery designer's result: parts, threads, stitch plan),
  // job.thread (the first part's thread),
  // job.area (the area in canvas pixels and inches), the artwork the buyer chose (job.artwork), and the hat
  // (job.style, job.colorway). Return nothing. The default paints the stitches from the stitch plan (UI-37).
  function paintStitched(job) {
    var c = job.color.getContext('2d'), h = job.height.getContext('2d'), n = job.size;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, n, n);
    h.globalCompositeOperation = 'source-over'; h.globalAlpha = 1; h.filter = 'none';
    h.fillStyle = '#404040'; h.fillRect(0, 0, n, n);
    EMB.paint(job.stitched, job.color, job.height);
  }
  function embroideryJob(state, R) {
    var cw = colorway(state.colorway), first = stitched && stitched.parts[0];
    return { size: SIZE, color: colorCanvas, height: heightCanvas, art: artCanvas, stitched: stitched,
      // The first part's thread, for a painter that stitches in one thread (each part has its own in job.stitched).
      thread: first ? { key: first.thread.code, name: first.thread.name, hex: first.thread.hex } : null,
      area: { x: R.x, y: R.y, w: R.pw, h: R.ph, inches: { w: AREA.inches, h: AREA.tall }, pxPerInch: R.pxPerInch },
      artwork: { kind: state.tab, line1: state.line1, line2: state.line2, mono: state.mono, font: state.font, logoSize: state.logoSize,
        logo: { sample: state.logo.sample, name: state.logo.name, url: state.logo.isPdf ? null : state.logo.url, bgRemoved: state.logo.bgRemoved } },
      style: { id: STYLE_ID, name: STYLE.name, model: !!STYLE.model }, colorway: { num: cw.num, name: cw.name } };
  }

  // ---- The whole decoration: color canvas and height canvas, for the patch in its material or the embroidery ----
  function paint(state) {
    // Nothing picked yet (D-140): the hat as made, with nothing painted for it.
    if (!state.deco) {
      stitched = H.embroidery = null;
      colorCanvas.getContext('2d').clearRect(0, 0, SIZE, SIZE);
      var bare = heightCanvas.getContext('2d'); bare.globalCompositeOperation = 'source-over'; bare.globalAlpha = 1; bare.filter = 'none';
      bare.fillStyle = '#404040'; bare.fillRect(0, 0, SIZE, SIZE);
      return { small: false, reducedFrom: 0 };
    }
    var R = region(state), mat = state.material, info = paintArt(state, R, artCanvas, letterWidth(state));
    stitched = designerOn(state) ? stitchArt(state, R, info) : null;
    H.embroidery = stitched;
    if (state.deco === 'embroidery') { H.paintEmbroidery(embroideryJob(state, R)); return info; }
    var c = colorCanvas.getContext('2d'), h = heightCanvas.getContext('2d');
    var patchHex = PATCH_COLORS[state.patch].hex;

    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.fillStyle = patchHex; c.fillRect(0, 0, SIZE, SIZE);
    h.globalCompositeOperation = 'source-over'; h.globalAlpha = 1; h.filter = 'none';
    h.fillStyle = '#404040'; h.fillRect(0, 0, SIZE, SIZE);

    if (mat === 'fabric') {
      // Fabric patch (D-144): the artwork printed flat on twill, the weave showing through the print.
      c.drawImage(artCanvas, 0, 0);
      c.globalAlpha = 0.08; c.fillStyle = pattern(c, twill, 40); c.fillRect(0, 0, SIZE, SIZE); c.globalAlpha = 1;
      h.globalAlpha = 0.35; h.fillStyle = pattern(h, twill, 40); h.fillRect(0, 0, SIZE, SIZE); h.globalAlpha = 1;
    } else {
      // PVC: flat molded color, raised with soft rounded edges.
      c.drawImage(artCanvas, 0, 0);
      h.filter = 'blur(5px)'; h.globalCompositeOperation = 'lighter';
      h.drawImage(whiteOf(artCanvas, 0.7), 0, 0); h.filter = 'none';
    }
    h.globalCompositeOperation = 'source-over';
    return info;
  }
  // The artwork's shape in white (for the height map).
  var whiteCanvas = null;
  function whiteOf(src, alpha) {
    whiteCanvas = whiteCanvas || canvas();
    var w = whiteCanvas.getContext('2d');
    w.globalCompositeOperation = 'source-over'; w.globalAlpha = 1; w.clearRect(0, 0, SIZE, SIZE);
    w.drawImage(src, 0, 0);
    w.globalCompositeOperation = 'source-in'; w.fillStyle = 'rgba(255,255,255,' + alpha + ')'; w.fillRect(0, 0, SIZE, SIZE);
    return whiteCanvas;
  }

  // ---- The side and back spots (D-168): each painted and stitched on its own three square canvases (art, color,
  // height), the square spanning the spot's width with its area centred top to bottom, the way the front's area sits
  // on its canvas; the 3D view and the cards read them from H.latest.spots. A logo is stitched in its own colors, text
  // and monograms in the buyer's thread. embroidery.js keeps one stitch job cached, so a spot is stitched again only
  // when what it shows changes (its own choices, the logo, the hat's color, or its logo image or lettering finishing
  // loading); each time one is, the front's next stitch starts afresh once. ----
  var SPOT_PX = 1024;
  // The panel's six threads (THREADS) as the example chart's (embroidery.js), so a spot's text is stitched in the
  // thread the buyer picked rather than the designer's own contrasting one.
  var SPOT_THREADS = { white: 'EX-101', black: 'EX-106', forest: 'EX-111', navy: 'EX-107', gold: 'EX-119', red: 'EX-122' };
  var spotJobs = {}, spotDraws = { side: null, back: null };
  function spotSize(id, sp) { return id === 'side' ? SPOT_SIZES.side : sp.kind === 'logo' ? SPOT_SIZES.logo : SPOT_SIZES.arch; }
  // A spot's area on its canvas, in the same terms as region(): its full width, centred top to bottom, AREA's margin.
  function spotRegion(s) {
    var pw = SPOT_PX, ph = SPOT_PX * s.h / s.w, m = AREA.margin * Math.min(pw, ph);
    return { shape: 'area', round: false, pw: pw, ph: ph, x: 0, y: (SPOT_PX - ph) / 2, r: pw / 2 - m, sw: pw - 2 * m, sh: ph - 2 * m, pxPerInch: SPOT_PX / s.w };
  }
  function fontReady(font) { try { return !document.fonts || document.fonts.check(font); } catch (e) { return true; } }
  // Everything a spot's stitches depend on: when this is unchanged, its last stitches stand. The logo counts only for a
  // spot showing it, and "ready" is whether its lettering or logo image has finished loading (each repaints the page).
  function spotSignature(state, id) {
    var sp = state[id], logo = state.logo || {}, mode = spotMode(id, sp), art, ready;
    if (mode !== 'logo') { art = null; ready = fontReady('100px ' + (FONTS[sp.font] || FONTS.classic)); }
    else {
      art = [logo.sample, logo.name, logo.url, logo.bgRemoved, logo.isPdf];
      ready = logo.sample ? fontReady('700 12px Figtree') && fontReady('400 8px Figtree') : !!(logo.url && images[logo.url] && images[logo.url].ready);
    }
    return JSON.stringify([sp.tab, sp.kind, sp.text, sp.mono, sp.font, sp.color, art, crownHex(state), ready]);
  }
  function paintSpots(state) {
    var out = {};
    SPOT_IDS.forEach(function (id) {
      var job = spotJobs[id];
      if (!job) {
        job = spotJobs[id] = { sig: null, info: null, stitched: null, version: 0, w: 0, h: 0 };
        ['art', 'color', 'height'].forEach(function (k) { var c = document.createElement('canvas'); c.width = c.height = SPOT_PX; job[k] = c; });
      }
      var row = spotRow(id), note = row && row.querySelector('[data-spot-note]');
      // Off, blank or before the front's decoration is picked: nothing to stitch or show.
      if (!spotOn(state, id)) { out[id] = null; if (note) note.hidden = true; return; }
      var sp = state[id], mode = spotMode(id, sp), sig = spotSignature(state, id);
      if (sig !== job.sig) {
        var s = spotSize(id, sp), R = spotRegion(s), kind = mode === 'arch' ? 'text' : mode;
        var info = mode === 'arch' ? paintArch(sp, R, job.art)
          : paintArt({ tab: mode, line1: sp.text.trim(), line2: '', mono: sp.mono, font: sp.font, color: sp.color, logo: state.logo,
            logoSize: 90, deco: 'embroidery', material: 'fabric' }, R, job.art);   // 90%: a spot has no size control
        var choices = {};
        if (kind !== 'logo') { choices.parts = {}; choices.parts[kind === 'monogram' ? 'monogram' : 'lettering'] = { thread: SPOT_THREADS[sp.color] }; }
        var res = EMB.stitch({
          art: job.art, layers: null, kind: kind, area: { x: R.x, y: R.y, w: R.pw, h: R.ph }, inches: { w: s.w, h: s.h },
          pxPerInch: R.pxPerInch, base: crownHex(state), ground: 'hat', choices: choices, limit: EMB_COLORS,
          letters: kind === 'logo' ? null : { font: sp.font, capInches: info.capInches || 0, twoLines: false }, logoSize: null
        });
        var c = job.color.getContext('2d'), h = job.height.getContext('2d');
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, SPOT_PX, SPOT_PX);
        h.globalCompositeOperation = 'source-over'; h.globalAlpha = 1; h.filter = 'none';
        h.fillStyle = '#404040'; h.fillRect(0, 0, SPOT_PX, SPOT_PX);
        EMB.paint(res, job.color, job.height);
        job.sig = sig; job.info = info; job.stitched = res; job.w = s.w; job.h = s.h; job.version++;
      }
      // The small-lettering note: text, letters or an arch whose capitals come out under the stitchable minimum.
      if (note) note.hidden = !(mode !== 'logo' && job.info.capInches && job.info.capInches < MIN_CAP_INCHES);
      out[id] = { color: job.color, height: job.height, w: job.w, h: job.h, version: job.version };
    });
    spotDraws = out;
  }

  // ---- What the 3D view needs, and a way for it to listen ----
  var H = window.HonorsHat = { SHAPES: SHAPES, AREA: AREA, SPOT_SIZES: SPOT_SIZES, latest: null, listen: null, version: 0,
    style: { id: STYLE_ID, name: STYLE.name, model: typeof STYLE.model === 'string' ? STYLE.model : !!STYLE.model, fileLabel: !!STYLE.fileLabel, frontView: STYLE.frontView || null },
    paintEmbroidery: paintStitched, embroidery: null,
    repaint: function () { if (api) api.render(); } };
  function publish(state) {
    var cw = colorway(state.colorway);
    H.version++;
    // Nothing picked: a decoration that isn't embroidery and a mesh that names no badge, so the 3D hat shows neither.
    H.latest = { version: H.version, deco: state.deco, shape: state.shape, mesh: state.deco === 'patch' ? SHAPES[state.shape].mesh : null, material: state.material,
      size: patchOf(state).whole,
      edge: PATCH_COLORS[state.edge].hex, color: colorCanvas, height: heightCanvas,
      colorway: { num: cw.num, name: cw.name, paint: cw.paint || null },
      // The side and back spots (paintSpots): { color, height, w, h, version } each (w and h in inches; version goes up
      // each time that spot's canvases are repainted), or null while the spot is off or blank.
      spots: { side: spotDraws.side, back: spotDraws.back } };
    if (H.listen) H.listen(H.latest);
    drawPatchCard(state);
    drawSpotCards(state);
    drawOnPhoto(state);
    lastState = state; drawOnRealPhoto(state);
  }

  // ---- When the 3D view can't load (UI-26): the still picture shows the hat but not the buyer's decoration, so it's
  // shown flat beside it (the same artwork the 3D view would use: the patch with its edge, or the embroidery on a
  // swatch of the hat's own color), updated as they design. It's on the page only while the stage is in its failed
  // state (hat.css).
  function outline(g, shape, x, y, w, h) {
    g.beginPath();
    if (shape === 'round') { g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); return; }
    var r = Math.min(w, h) * 0.09;
    if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h);
  }
  // A colorway's crown color: its `crown` where the swatch is a picture under a rope corner, else the swatch's first color.
  function crownHex(state) { var c = colorway(state.colorway), m = (c.crown || c.swatch).match(/#[0-9A-Fa-f]{6}/); return m ? m[0] : '#F4F4F6'; }
  function drawPatchCard(state) {
    var c = document.querySelector('[data-hat-patch] canvas');
    if (!c) return;
    c.parentNode.hidden = !state.deco;   // the fallback figure waits for a pick (D-140)
    if (!state.deco) return;
    var emb = state.deco === 'embroidery', s = emb ? AREA : patchOf(state), rim = emb ? 0 : c.width * 0.024, n = c.width;
    var pw = s.w * SIZE, ph = s.h * SIZE, k = (n - 2 * rim - n * 0.12) / Math.max(pw, ph);
    var w = pw * k, h = ph * k, ch = Math.ceil(h + 2 * rim + n * 0.12);
    if (c.height !== ch) c.height = ch;   // as tall as the patch, so the caption sits just under it
    var g = c.getContext('2d'), x = (n - w) / 2, y = (ch - h) / 2 - n * 0.02;
    g.clearRect(0, 0, n, ch);
    var ground = emb ? crownHex(state) : PATCH_COLORS[state.edge].hex, shape = emb ? 'rect' : state.shape;
    // The patch (or a swatch of the hat) lies on the stage like the product renders do, with a soft contact shadow.
    g.save(); g.shadowColor = 'rgba(18, 52, 42, 0.28)'; g.shadowBlur = n * 0.045; g.shadowOffsetY = n * 0.02;
    outline(g, shape, x - rim, y - rim, w + 2 * rim, h + 2 * rim); g.fillStyle = ground; g.fill(); g.restore();
    g.save(); outline(g, shape, x, y, w, h); g.clip();
    g.drawImage(colorCanvas, (SIZE - pw) / 2, (SIZE - ph) / 2, pw, ph, x, y, w, h);
    g.restore();
    if (emb) return;
    outline(g, state.shape, x, y, w, h);
    g.lineWidth = rim * 2; g.strokeStyle = PATCH_COLORS[state.edge].hex; g.stroke();
  }
  // The side and back spots (D-168) as cards beside the stage, for a hat without a 3D model (its photo shows the front
  // only) and when the 3D view can't load (hat.css shows them only then): each spot that's on, its stitches on a swatch
  // of the hat's color, drawn like the embroidery's patch card, captioned with its size. Both cards are drawn to one
  // scale, the 4 in arch filling a card's full width (CARD_PX, with the patch card's margins), so a 2 in spot is half
  // as wide; hat.css sizes each canvas by its share of that width (--card). A 3D hat that loaded shows the spots on the
  // crown instead.
  var CARD_PX = 264, CARD_PPI = CARD_PX * 0.88 / SPOT_SIZES.arch.w;
  function drawSpotCards(state) {
    var stage = document.querySelector('[data-hat-stage]'), live = !!stage && stage.classList.contains('is-3d');
    SPOT_IDS.forEach(function (id) {
      var fig = document.querySelector('[data-hat-spot="' + id + '"]'), c = fig && fig.querySelector('canvas'), d = spotDraws[id];
      if (!c) return;
      fig.hidden = !d;
      if (!d || live) return;
      var cap = fig.querySelector('figcaption');
      if (cap) cap.textContent = (id === 'side' ? 'Side' : 'Back') + ', ' + inchesText({ w: d.w, h: d.h });
      // The spot's area on its canvas (spotRegion: the full width, centred top to bottom), at the cards' one scale.
      var w = d.w * CARD_PPI, h = d.h * CARD_PPI, m = CARD_PX * 0.06, cw = Math.round(w + 2 * m), ch = Math.ceil(h + CARD_PX * 0.12);
      if (c.width !== cw) { c.width = cw; c.style.setProperty('--card', (cw / CARD_PX).toFixed(4)); }
      if (c.height !== ch) c.height = ch;
      var g = c.getContext('2d'), x = (cw - w) / 2, y = (ch - h) / 2 - CARD_PX * 0.02, ph = SPOT_PX * d.h / d.w;
      g.clearRect(0, 0, cw, ch);
      g.save(); g.shadowColor = 'rgba(18, 52, 42, 0.28)'; g.shadowBlur = CARD_PX * 0.045; g.shadowOffsetY = CARD_PX * 0.02;
      outline(g, 'rect', x, y, w, h); g.fillStyle = crownHex(state); g.fill(); g.restore();
      g.save(); outline(g, 'rect', x, y, w, h); g.clip();
      g.imageSmoothingQuality = 'high';   // stitches are fine detail: scale them down smoothly
      g.drawImage(d.color, 0, (SPOT_PX - ph) / 2, SPOT_PX, ph, x, y, w, h);
      g.restore();
    });
  }

  // ---- A style without a 3D model (D-138): its photo, front on, with the decoration drawn on the front of the crown
  // at that style's place, at the same size in inches as on the 3D hat. It wraps a little round the crown (a slight
  // cylinder, so it narrows towards its sides), with the light falling off at the sides and a soft shadow. ----
  function drawOnPhoto(state) {
    var cv = document.querySelector('[data-hat-decor]');
    if (!cv || STYLE.model) return;
    var g = cv.getContext('2d'), k = cv.width / 800, place = colorway(state.colorway).place || STYLE.place;   // a colorway's own spot where its photo differs (D-272)
    g.clearRect(0, 0, cv.width, cv.height);
    if (!state.deco) return;   // nothing picked: the photo as it is (D-140)
    var flat = flatFront(state, place.ppi * k);
    drawWrapped(g, wrapRound(flat, place.curve * place.ppi * k, 0), place.x * k, place.y * k, state.deco === 'embroidery', k);
  }
  // The front's decoration flat, at `ppi` pixels an inch: the patch at the buyer's size, its printed face and its edge
  // at the real width (as on the 3D hat), or the embroidery alone.
  function flatFront(state, ppi) {
    var emb = state.deco === 'embroidery', s = emb ? AREA : patchOf(state), pw = s.w * SIZE, ph = s.h * SIZE;
    var w = s.inches * ppi, h = w * ph / pw, rim = emb ? 0 : s.rim[0] * ppi;
    var flat = document.createElement('canvas'); flat.width = Math.ceil(w + 2 * rim + 2); flat.height = Math.ceil(h + 2 * rim + 2);
    var f = flat.getContext('2d'), fx = rim + 1, fy = rim + 1;
    if (designerOn(state)) f.imageSmoothingQuality = 'high';   // stitches are fine detail: scale them down smoothly
    if (!emb) {
      outline(f, state.shape, fx - rim, fy - rim, w + 2 * rim, h + 2 * rim); f.fillStyle = PATCH_COLORS[state.edge].hex; f.fill();
      f.save(); outline(f, state.shape, fx, fy, w, h); f.clip();
    }
    f.drawImage(colorCanvas, (SIZE - pw) / 2, (SIZE - ph) / 2, pw, ph, fx, fy, w, h);
    if (!emb) {
      f.restore(); outline(f, state.shape, fx, fy, w, h); f.lineWidth = rim * 2; f.strokeStyle = PATCH_COLORS[state.edge].hex; f.stroke();
    }
    return flat;
  }
  // A side or back spot flat, at `ppi` pixels an inch: its stitches (paintSpots), the area's full width.
  function flatSpot(d, ppi) {
    var w = d.w * ppi, h = d.h * ppi, ph = SPOT_PX * d.h / d.w, flat = document.createElement('canvas');
    flat.width = Math.ceil(w + 2); flat.height = Math.ceil(h + 2);
    var f = flat.getContext('2d'); f.imageSmoothingQuality = 'high';
    f.drawImage(d.color, 0, (SPOT_PX - ph) / 2, SPOT_PX, ph, 1, 1, w, h);
    return flat;
  }
  // A flat decoration wrapped round the crown, one column at a time: the crown read as an upright cylinder of radius
  // `r` px whose cloth under the decoration's centre is turned `turn` degrees from the camera (0 straight on, as on the
  // photo styles; + towards the photo's right). Columns turned away from the camera are left out; the light falls off
  // at the sides and, on a turned spot, as the cloth turns away.
  function wrapRound(flat, r, turn) {
    var t = (turn || 0) * Math.PI / 180, st = Math.sin(t), fw = flat.width, out = document.createElement('canvas');
    out.width = fw; out.height = flat.height;
    var o = out.getContext('2d'), cols = [];
    for (var i = 0; i < fw; i++) {
      var a0 = t + (i - fw / 2) / r, a1 = t + (i + 1 - fw / 2) / r;
      if (Math.cos(a1) < 0.05) continue;
      var x0 = r * (Math.sin(a0) - st) + fw / 2, x1 = r * (Math.sin(a1) - st) + fw / 2;
      o.drawImage(flat, i, 0, 1, flat.height, x0, 0, Math.max(0.5, x1 - x0) + 0.35, flat.height);
      if (t) cols.push([x0, x1, Math.cos((a0 + a1) / 2)]);
    }
    var shade = o.createLinearGradient(0, 0, fw, 0);
    shade.addColorStop(0, 'rgba(0,0,0,0.16)'); shade.addColorStop(0.22, 'rgba(0,0,0,0)'); shade.addColorStop(0.78, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,0.16)');
    o.globalCompositeOperation = 'source-atop'; o.fillStyle = shade; o.fillRect(0, 0, fw, flat.height);
    cols.forEach(function (c) { o.fillStyle = 'rgba(0,0,0,' + (0.3 * (1 - c[2])).toFixed(3) + ')'; o.fillRect(c[0], 0, Math.max(0.5, c[1] - c[0]) + 0.35, flat.height); });
    return out;
  }
  // The wrapped decoration on the photo, centred on (x, y), with its soft shadow (a patch stands off the cloth more).
  function drawWrapped(g, out, x, y, emb, k) {
    g.save();
    g.shadowColor = emb ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.3)'; g.shadowBlur = (emb ? 2 : 6) * k; g.shadowOffsetY = (emb ? 1 : 3) * k;
    g.drawImage(out, x - out.width / 2, y - out.height / 2);
    g.restore();
  }

  // ---- The design on the real photos beside the 3D hat (D-169, task 19.2): the buyer clicks a photo and sees their
  // design on the real hat. Each photo view marks where its spots sit on one colorway's photo (`photoSpots` on the
  // style; a style that marks none, The Axis, uses its photo page's `place` on its front photo), and every other
  // colorway's photo is lined up to that one (hat-photo-fit.js, made by tools/photo_fit.py from the photos). The front
  // is drawn as on the photo styles, turned with the cloth on the three-quarter photo; the side spot shows on the photo
  // that shows the wearer's left; no photo shows the back. ----
  var realView = null, lastState = null;
  function photoSpots(view) {
    if (STYLE.photoSpots) return STYLE.photoSpots[view] || null;
    var pl = STYLE.place;
    return view === 'front' && pl ? { front: { x: pl.x, y: pl.y, ppi: pl.ppi, curve: pl.curve, turn: 0 } } : null;
  }
  function photoFit(num, view) {
    var f = ((window.HonorsHatPhotoFit || {})[STYLE_ID] || {})[num];
    return (f && f[view]) || [1, 0, 0];
  }
  function drawOnRealPhoto(state) {
    var cv = document.querySelector('[data-photo-decor]'), img = document.querySelector('[data-hat-photo]'), chip = document.querySelector('[data-photo-chip]');
    if (!cv || !img || !state) return;
    if (chip) chip.textContent = state.deco ? 'Your design on a photo of the hat' : 'Photo of the hat';
    var spots = realView && photoSpots(realView), g = cv.getContext('2d');
    g.clearRect(0, 0, cv.width, cv.height);
    if (!spots || !img.complete || !img.naturalWidth) return;   // the photo is still loading: drawn when it has (setUpViews)
    if (cv.width !== img.naturalWidth || cv.height !== img.naturalHeight) { cv.width = img.naturalWidth; cv.height = img.naturalHeight; }
    var k = cv.width / 800, f = photoFit(state.colorway, realView);
    function at(m) {
      var ppi = f[0] * m.ppi * k;
      return { x: (f[0] * (m.x - 400) + 400 + f[1]) * k, y: (f[0] * (m.y - 400) + 400 + f[2]) * k, ppi: ppi, r: m.curve * ppi, turn: m.turn || 0 };
    }
    if (state.deco && spots.front) {
      var p = at(spots.front);
      drawWrapped(g, wrapRound(flatFront(state, p.ppi), p.r, p.turn), p.x, p.y, state.deco === 'embroidery', k);
    }
    if (spots.side && spotDraws.side) {
      var q = at(spots.side);
      drawWrapped(g, wrapRound(flatSpot(spotDraws.side, q.ppi), q.r, q.turn), q.x, q.y, true, k);
    }
  }
  // The cart's picture of a photo style: the photo with the decoration on it.
  function photoSnapshot(size) {
    var still = document.querySelector('[data-hat-still]'), cv = document.querySelector('[data-hat-decor]');
    if (!still || !still.complete || !still.naturalWidth || !cv) return null;
    var c = document.createElement('canvas'); c.width = c.height = size;
    var g = c.getContext('2d'); g.drawImage(still, 0, 0, size, size); g.drawImage(cv, 0, 0, size, size);
    try { return c.toDataURL('image/webp', 0.9); } catch (e) { return null; }
  }
  // If the 3D code can't be fetched at all (e.g. the three.js server is unreachable), hat3d.js never runs and the stage
  // would say "Loading" for ever, so it takes the same fallback hat3d.js shows when WebGL fails.
  window.addEventListener('error', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'SCRIPT' || !/hat3d\.js/.test(t.src || '')) return;
    var stage = document.querySelector('[data-hat-stage]'), msg = stage && stage.querySelector('[data-hat-msg]');
    if (!stage || stage.classList.contains('is-3d') || stage.classList.contains('is-photo')) return;
    stage.classList.remove('is-loading'); stage.classList.add('is-failed');
    if (msg) msg.hidden = false;
  }, true);

  // ---- The page names the hat it was opened for (D-137) ----
  function setUpPage() {
    var n = STYLE.colorways.length, kind = STYLE.kind.charAt(0).toLowerCase() + STYLE.kind.slice(1);
    $$('[data-style-name]').forEach(function (e) { e.textContent = STYLE.name; });
    var lede = document.querySelector('[data-style-lede]');
    if (lede) lede.textContent = (/^[aeiou]/i.test(kind) ? 'An ' : 'A ') + kind + ' in ' + n + (n === 1 ? ' colorway' : ' colorways') + '.';   // D-142: no second sentence
    document.title = STYLE.name + ' | Honors (A. Clean)';
    var list = document.querySelector('[data-colorways]');
    if (list) {
      list.innerHTML = '';
      STYLE.colorways.forEach(function (c) {
        var b = document.createElement('button'), sw = document.createElement('span');
        b.type = 'button'; b.className = 'swatch'; b.dataset.colorway = c.num; b.setAttribute('aria-label', c.num + ' ' + c.name); b.setAttribute('aria-pressed', 'false');
        sw.setAttribute('style', 'background:' + c.swatch);
        b.appendChild(sw); list.appendChild(b);
      });
    }
    var stage = document.querySelector('[data-hat-stage]');
    if (stage && !STYLE.model) { stage.classList.remove('is-loading'); stage.classList.add('is-photo'); photoZoom(stage); }
    if (stage && STYLE.model && STYLE.photos && STYLE.photos.length) setUpViews(stage);
  }
  // Real photos beside the 3D hat (D-148): thumbnails beside the stage, 3D first, then the B2B store's photos of
  // the colorway picked, as the hat is made. A photo covers the stage, with the buyer's design drawn on it (D-169,
  // drawOnRealPhoto), until the buyer clicks 3D; changing the design keeps the photo, except a change the photo can't
  // show (reveal); a new colorway swaps the photos. ?photo=front or ?photo=angle opens on a photo, for review.
  var views = null;
  function setUpViews(stage) {
    var row = document.querySelector('[data-hat-views]'), photo = stage.querySelector('[data-hat-photo]');
    if (!row || !photo) return;
    var list = [{ view: '3d', label: '3D' }].concat(STYLE.photos), current = '3d', cw = null;
    var pending = list.some(function (v) { return v.view !== '3d' && v.view === QUERY.get('photo'); }) ? QUERY.get('photo') : null;
    // A photo is img/hat-<style>-<colorway>-<view>.webp, or, for a view that names `from`, that colorway's own picture
    // (The Axis's front photo is the one its photo page shows, img/hat-axis-<colorway>.webp).
    function src(c, view) {
      var v = list.filter(function (x) { return x.view === view; })[0];
      return v && v.from ? c[v.from] : 'img/hat-' + STYLE_ID.replace(/^the-/, '') + '-' + c.num + '-' + view + '.webp';
    }
    row.innerHTML = '';
    var buttons = list.map(function (v) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'hat-view'; b.dataset.photoView = v.view; b.setAttribute('aria-pressed', String(v.view === '3d'));
      if (v.view === '3d') {
        b.setAttribute('aria-label', '3D view, with your design');
        b.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg><span>3D</span>';
      } else {
        b.setAttribute('aria-label', 'Photo of the hat, ' + v.label.toLowerCase());
        var img = document.createElement('img'); img.alt = ''; b.appendChild(img);
      }
      b.addEventListener('click', function () { show(v.view); });
      row.appendChild(b); return b;
    });
    row.hidden = false; row.parentNode.classList.add('has-views');
    photo.addEventListener('load', function () { drawOnRealPhoto(lastState); });
    function show(view) {
      current = view; realView = view === '3d' ? null : view;
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.photoView === view)); });
      stage.classList.toggle('is-real', view !== '3d');
      if (view === '3d' || !cw) { drawOnRealPhoto(lastState); return; }
      var v = list.filter(function (x) { return x.view === view; })[0], url = src(cw, view);
      if (photo.getAttribute('src') !== url) photo.src = url;
      photo.alt = 'Photo of ' + STYLE.name + ' in ' + cw.num + ' ' + cw.name + ', ' + v.label.toLowerCase() + (lastState && lastState.deco ? ', with your design' : '');
      drawOnRealPhoto(lastState);
    }
    // A change to a spot the photo showing can't show: the photo that shows it (the side from the front photo, on The
    // Origin), or the 3D (the back, which no photo shows).
    function reveal(id) {
      if (current === '3d') return;
      var here = photoSpots(current);
      if (here && here[id]) return;
      var other = list.filter(function (x) { var sp = x.view !== '3d' && photoSpots(x.view); return sp && sp[id]; })[0];
      show(other ? other.view : '3d');
    }
    views = {
      show: show, reveal: reveal,
      colorway: function (c) {
        if (cw && cw.num === c.num) return;
        cw = c;
        buttons.forEach(function (b, i) { var img = b.querySelector('img'); if (img) img.src = src(c, list[i].view); });
        if (pending) { var p = pending; pending = null; show(p); } else if (current !== '3d') show(current);
      }
    };
  }
  // Zoom on the photo styles (session 12): scroll or pinch to zoom toward the pointer, drag to move around when zoomed in,
  // double-click to reset. The photo and its decoration move together, so the logo stays on the hat.
  function photoZoom(stage) {
    var els = [stage.querySelector('[data-hat-still]'), stage.querySelector('[data-hat-decor]')].filter(Boolean);
    var z = 1, tx = 0, ty = 0, MAX = 3, drag = null, pts = {}, pinch = null;
    var hint = stage.querySelector('.stage-hint .hint-ready'); if (hint) hint.textContent = 'Scroll to zoom.';
    function apply() {
      var r = stage.getBoundingClientRect(), mx = (z - 1) * r.width / 2, my = (z - 1) * r.height / 2;
      tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
      els.forEach(function (e) { e.style.transform = z === 1 ? '' : 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')'; });
      stage.classList.toggle('is-zoomed', z > 1);
    }
    function zoomAt(nz, cx, cy) {
      var r = stage.getBoundingClientRect(), px = cx - r.left - r.width / 2, py = cy - r.top - r.height / 2;
      nz = Math.max(1, Math.min(MAX, nz)); tx = px - (px - tx) * nz / z; ty = py - (py - ty) * nz / z; z = nz; apply();
    }
    stage.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(z * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY); }, { passive: false });
    stage.addEventListener('dblclick', function () { z = 1; tx = ty = 0; apply(); });
    stage.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button, a')) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY }; var ids = Object.keys(pts);
      if (ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: z }; drag = null; }
      else if (z > 1) drag = { x: e.clientX - tx, y: e.clientY - ty };
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return; pts[e.pointerId] = { x: e.clientX, y: e.clientY }; var ids = Object.keys(pts);
      if (pinch && ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]]; zoomAt(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2); }
      else if (drag) { tx = e.clientX - drag.x; ty = e.clientY - drag.y; apply(); }
    });
    function up(e) { delete pts[e.pointerId]; if (Object.keys(pts).length < 2) pinch = null; drag = null; }
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  }

  // ---- The panel's own controls (colorway, decoration, shape, material, patch and edge colors, logo size) and notes ----
  // The summary (cart line, saved design, the 3D view's label): the hat, the front, then each extra spot with artwork.
  function describe(state) {
    return [describeFront(state)].concat(SPOT_IDS.filter(function (id) { return spotOn(state, id); }).map(function (id) { return describeSpot(state, id); })).join(' ');
  }
  // "Side: embroidered your logo (pinecrest-logo.jpg) in its own colors (white thread where a color wouldn’t show on the hat), up to 2.5 × 2 in."
  // "Back: embroidered text arch “Pinecrest Golf Club”, Classic lettering, forest thread, up to 4 × 1 in."
  // A logo on a spot is stitched in its own colors, but embroidery.js stitches a color that barely shows on the crown in
  // the hat's contrasting thread (on a dark hat white, often the whole logo; on a light one forest green): the summary
  // names it, as the spot's editor does (syncSpots), and both follow the colorway.
  function logoThread(state) { var t = EMB && EMB.contrasting(crownHex(state)); return (t ? t.name.toLowerCase() : 'white') + ' thread'; }
  function logoColors(state) { return 'in its own colors (' + logoThread(state) + ' where a color wouldn\u2019t show on the hat)'; }
  function describeSpot(state, id) {
    var sp = state[id], mode = spotMode(id, sp), font = FONT_NAMES[sp.font], thread = THREADS[sp.color].name.toLowerCase() + ' thread';
    var lettering = ', ' + font + ' lettering, ' + thread, what, size;
    if (id === 'side') {
      size = SPOT_SIZES.side;
      if (mode === 'logo') what = 'your logo (' + state.logo.name + ') ' + logoColors(state);
      else if (mode === 'monogram') what = 'the monogram “' + sp.mono.trim() + '”' + lettering;
      else what = '“' + sp.text.trim() + '”' + lettering;
      return 'Side: embroidered ' + what + ', up to ' + inchesText(size) + '.';
    }
    if (mode === 'logo') return 'Back: embroidered logo (' + state.logo.name + ') ' + logoColors(state) + ', up to ' + inchesText(SPOT_SIZES.logo) + '.';
    return 'Back: embroidered text arch “' + sp.text.trim() + '”' + lettering + ', up to ' + inchesText(SPOT_SIZES.arch) + '.';
  }
  function describeFront(state) {
    var cw = colorway(state.colorway), hat = STYLE.name + ', colorway ' + cw.num + ' ' + cw.name + '. ';
    var what, thread = THREADS[state.color].name.toLowerCase(), font = FONT_NAMES[state.font];
    // Embroidered work names each part's stitch and thread, and the stitch file (UI-36).
    var sewn = stitched && designerOn(state) ? ' Stitched as: ' + EMB.partsText(stitched) + '. ' + EMB.line(stitched) + '.' : '';
    if (!state.deco) return hat.trim();   // nothing picked: the hat as made
    if (state.deco === 'embroidery') {
      // Text and monograms name their size (D-255): "text “Pinecrest / Golf Club”, medium, 2.5 in wide, Classic lettering".
      var ls = LETTER_SIZES[letterSizeOf(state)], wide = ls.name.toLowerCase() + ', ' + ls.w + ' in wide';
      if (lastInfo && lastInfo.tall && lastInfo.wideInches) wide += ' (' + lastInfo.wideInches.toFixed(1) + ' in wide at the area’s ' + AREA.tall + ' in height)';
      if (state.tab === 'logo') what = 'your logo (' + state.logo.name + ')';
      else if (state.tab === 'monogram') what = 'monogram “' + (state.mono || '') + '”, ' + wide + ', ' + font + ' lettering';
      else what = 'text “' + [state.line1, state.line2].filter(Boolean).join(' / ') + '”, ' + wide + ', ' + font + ' lettering';
      return hat + 'Direct embroidery on the front: ' + what + ', in a ' + inchesText({ w: AREA.inches, h: AREA.tall }) + ' area.' + sewn;
    }
    var spec = patchOf(state), patch = spec.name + ' ' + spec.label + ' ' + MATERIALS[state.material].short + ' patch, ' +
      PATCH_COLORS[state.patch].name.toLowerCase() + ' with a ' + PATCH_COLORS[state.edge].name.toLowerCase() + ' edge';
    if (state.tab === 'logo') what = 'your logo (' + state.logo.name + ')';
    else if (sewn) what = (state.tab === 'monogram' ? 'the monogram “' + (state.mono || '') + '”' : '“' + [state.line1, state.line2].filter(Boolean).join(' / ') + '”') + ', ' + font + ' lettering';
    else if (state.tab === 'monogram') what = 'the monogram “' + (state.mono || '') + '” in ' + thread + ', ' + font + ' lettering';
    else what = '“' + [state.line1, state.line2].filter(Boolean).join(' / ') + '” in ' + thread + ', ' + font + ' lettering';
    return hat + patch + ', with ' + what + '.' + sewn;
  }
  // ---- More spots (D-168): a card per spot, its switch, and while it's on its own editor ----
  function spotRow(id) { return document.querySelector('#block-spots [data-spot="' + id + '"]'); }
  // The hints (each spot's largest size and its price a hat, from SPOT_SIZES and cart.js), the lettering chips (FONTS)
  // and the thread swatches (THREADS), made once.
  function buildSpots() {
    var CART = window.HonorsCart, line = window.HonorsProduct.line;
    var extra = CART && CART.unitPrice ? CART.unitPrice(Object.assign({}, line, { spots: 1 })) - CART.unitPrice(line) : 0;
    var price = extra > 0 ? ' +$' + extra + ' a hat' : '';
    function size(s) { return inchesText(s).replace(/ /g, '\u00A0'); }   // a size never breaks across lines
    var hints = { side: 'Embroidered, up to ' + size(SPOT_SIZES.side) + '.' + price,
      back: 'Embroidered, a text arch up to ' + size(SPOT_SIZES.arch) + ' or a logo up to ' + size(SPOT_SIZES.logo) + '.' + price };
    SPOT_IDS.forEach(function (id) {
      var row = spotRow(id); if (!row) return;
      row.querySelector('[data-spot-hint]').textContent = hints[id];
      var fonts = row.querySelector('[data-spot-fonts]'), threads = row.querySelector('[data-spot-threads]');
      Object.keys(FONTS).forEach(function (k) {
        var b = document.createElement('button'), sample = document.createElement('span'), name = document.createElement('span');
        b.type = 'button'; b.className = 'chip'; b.dataset.spotFont = k; b.setAttribute('aria-pressed', 'false');
        sample.className = 'chip-sample'; sample.style.fontFamily = FONTS[k]; sample.textContent = 'Aa';
        name.className = 'chip-name'; name.textContent = FONT_NAMES[k];
        b.appendChild(sample); b.appendChild(name); fonts.appendChild(b);
      });
      Object.keys(THREADS).forEach(function (k) {
        var b = document.createElement('button'), dot = document.createElement('span');
        b.type = 'button'; b.className = 'swatch'; b.dataset.spotThread = k; b.setAttribute('aria-label', THREADS[k].name); b.setAttribute('aria-pressed', 'false');
        dot.style.background = THREADS[k].hex; b.appendChild(dot); threads.appendChild(b);
      });
    });
  }
  function syncSpots(state) {
    var block = byId('block-spots'); if (!block) return;
    block.hidden = !state.deco;   // like Artwork and the details, it waits for the front's decoration (D-140)
    SPOT_IDS.forEach(function (id) {
      var row = spotRow(id); if (!row) return;
      var sp = state[id], mode = spotMode(id, sp);
      function all(sel) { return Array.prototype.slice.call(row.querySelectorAll(sel)); }
      row.querySelector('[data-spot-toggle]').setAttribute('aria-checked', String(sp.on));
      row.classList.toggle('is-on', sp.on);
      row.querySelector('[data-spot-editor]').hidden = !sp.on;
      all('[data-spot-tab]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.spotTab === sp.tab)); });
      all('[data-spot-kind]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.spotKind === sp.kind)); });
      all('[data-spot-pane]').forEach(function (p) { p.hidden = p.dataset.spotPane !== mode; });
      // Lettering and thread are for text and letters; a logo is stitched in its own colors.
      row.querySelector('[data-spot-letters]').hidden = mode === 'logo';
      // On but blank: it isn't stitched or charged, and the editor says so.
      row.querySelector('[data-spot-empty]').hidden = !(sp.on && !spotHasArt(id, sp));
      var text = row.querySelector('[data-spot-text]'), mono = row.querySelector('[data-spot-mono]');
      if (text && text.value !== sp.text) text.value = sp.text;
      all('[data-spot-count]').forEach(function (e) { e.textContent = sp.text.length + ' of ' + SPOT_TEXT_MAX + ' characters'; });
      if (mono && mono.value !== sp.mono) mono.value = sp.mono;
      all('[data-spot-font]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.spotFont === sp.font)); });
      all('[data-spot-thread]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.spotThread === sp.color)); });
      all('[data-spot-thread-name]').forEach(function (e) { e.textContent = THREADS[sp.color].name; });
      all('[data-spot-logo-name]').forEach(function (e) { e.textContent = state.logo.name; });
      all('[data-spot-logo-thread]').forEach(function (e) { e.textContent = logoThread(state); });
    });
  }

  var shownColorway = null, chipHtml = null, ui = null, lastInfo = null;   // lastInfo: the front's last paint (paintArt)
  function syncControls(state, info) {
    var mat = MATERIALS[state.material], emb = state.deco === 'embroidery', cw = colorway(state.colorway);
    $$('[data-colorway]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.colorway === cw.num)); });
    byId('colorway-name').textContent = cw.num + ' ' + cw.name;
    $$('[data-deco]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.deco === state.deco && (!b.dataset.material || b.dataset.material === state.material))); });
    // Decoration first (D-140): Artwork and the details show once it's picked; Quantity and the bar always show.
    byId('block-1').hidden = byId('block-2').hidden = !state.deco;
    if (state.deco) byId('deco-error').hidden = true;
    syncSpots(state);
    // Headings keep their second lines (owner, session 12: D-142 cut them, then "I didn't want it to go away")
    byId('h-2').firstChild.nodeValue = emb ? 'Your embroidery. ' : 'Your patch. ';
    byId('details-q').textContent = emb ? 'A thread for each part.' : 'Shape and colors.';
    byId('artwork-q').textContent = emb ? 'What goes on the front?' : 'What goes on the patch?';
    $$('[data-deco-pane]').forEach(function (p) { p.hidden = p.dataset.decoPane !== state.deco; });
    // The embroidery designer (UI-36) shows for embroidered work: direct embroidery and the embroidered patch.
    var sewing = designerOn(state), hook = document.querySelector('[data-embroidery-designer]');
    if (hook) hook.hidden = !sewing;
    if (ui && stitched) ui.update(stitched);
    $$('[data-shape]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.shape === state.shape)); });
    // The four sizes of the shape picked (D-170, D-198), named for that shape.
    var step = sizeStep(state);
    $$('[data-size]').forEach(function (b) {
      var n = Number(b.dataset.size), label = sizeLabel(state.shape, n);
      b.setAttribute('aria-pressed', String(n === step));
      b.setAttribute('aria-label', label);
      b.querySelector('.chip-title').textContent = label;
    });
    byId('size-name').textContent = sizeLabel(state.shape, step);
    // The lettering's size (D-255): for text and monograms embroidered on the front, beside their own choices.
    var lsField = byId('letter-size-field');
    if (lsField) {
      var lsKey = letterSizeOf(state), ls = LETTER_SIZES[lsKey];
      lsField.hidden = !(emb && state.tab !== 'logo');
      $$('[data-letter-size]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.letterSize === lsKey)); });
      byId('letter-size-name').textContent = ls.name + ', ' + ls.w + ' in wide';
      var lsHint = byId('letter-size-hint'), tall = info.tall && info.wideInches;
      lsHint.hidden = !tall;
      lsHint.textContent = tall ? 'At ' + ls.w + ' in wide these letters would be taller than the area’s ' + AREA.tall +
        ' in, so they come out ' + info.wideInches.toFixed(1) + ' in wide.' : '';
    }
    $$('[data-patch]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.patch === state.patch)); });
    $$('[data-edge]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.edge === state.edge)); });
    byId('patch-name').textContent = PATCH_COLORS[state.patch].name;
    byId('edge-name').textContent = PATCH_COLORS[state.edge].name;
    // The words follow the decoration: a patch's artwork, or what's stitched on the front.
    $$('[data-deco-noun]').forEach(function (e) { e.textContent = emb ? 'embroidery' : 'patch'; });
    $$('[data-deco-small]').forEach(function (e) { e.textContent = emb ? 'the front' : 'a patch'; });
    byId('size-hint').textContent = emb ? 'At 100% your logo fills the embroidery area, never past it.' : 'At 100% your logo fills the patch up to its safe edge, never past it.';
    byId('color-kind').textContent = emb ? 'Thread color' : mat.color;
    // A PVC logo keeps its own colors; embroidered work takes each part's thread in the embroidery designer instead.
    byId('thread-field').hidden = sewing || state.tab === 'logo';
    // Embroidered work says nothing here: its threads are picked part by part just below (D-142). PVC keeps its limit.
    byId('logo-color-note').textContent = sewing ? '' : 'Logos are ' + mat.verb + ' in their own colors, up to ' + mat.colors + '.';
    // Embroidery lettering: each lettering's smallest stitchable capitals, and how tall these are.
    $$('[data-font-min]').forEach(function (e) { e.hidden = !sewing; });
    var letterHint = byId('emb-letter-hint');
    if (letterHint) { letterHint.hidden = !sewing || !info.capInches; letterHint.textContent = info.capInches ? 'Your capitals are ' + info.capInches.toFixed(2) + ' in tall. Each lettering shows the smallest it stitches cleanly (examples).' : ''; }
    // The stage's note: embroidered work is drawn from its stitch file (UI-37); PVC is an approximation, as before.
    var chip = document.querySelector('.stage-chip > span');
    if (chip) {
      if (chipHtml === null) chipHtml = chip.innerHTML;
      // The stage names its preview only when it's an approximation (D-142): PVC (D-55), or embroidery whose stitch
      // file couldn't be made. Stitches drawn from the file need no label.
      var drawn = sewing && stitched && stitched.ok;
      if (sewing && !drawn) chip.textContent = 'Approximate stitched look';
      else if (!sewing && chip.innerHTML !== chipHtml) {
        // The saved copy may come from a page opened on embroidery: name the decoration again after restoring it.
        chip.innerHTML = chipHtml;
        $$('.stage-chip [data-deco-noun]').forEach(function (e) { e.textContent = emb ? 'embroidery' : 'patch'; });
      }
      chip.parentNode.hidden = !state.deco || drawn;   // nothing on the hat yet, or nothing to qualify
    }
    window.HonorsProduct.noun = emb ? 'hat' : 'patch';
    byId('logo-size').value = String(state.logoSize);
    byId('logo-size-out').textContent = state.logoSize + '%';
    var notice = byId('colors-notice');
    notice.hidden = !(state.tab === 'logo' && info.reducedFrom);
    if (!notice.hidden) {
      byId('colors-text').textContent = emb ? 'Your logo has ' + info.reducedFrom + ' colors. Embroidery can use up to ' + EMB_COLORS + ' threads, so the preview shows the closest ' + EMB_COLORS + '. You can still use it.'
        : 'Your logo has ' + info.reducedFrom + ' colors. ' + (state.material === 'fabric' ? 'A fabric' : 'A PVC') +
        ' patch can use up to ' + mat.colors + ', so the preview shows the closest ' + mat.colors + '. You can still use it.';
    }
    // The colorway: the still picture (The Origin) or the photo follows it, and the address keeps it.
    if (shownColorway !== cw.num) {
      shownColorway = cw.num;
      var still = document.querySelector('[data-hat-still]');
      if (still) still.src = STYLE.model ? cw.still || cw.photo : cw.photo;
      try {
        var q = new URLSearchParams(window.location.search); q.set('style', STYLE_ID); q.set('colorway', cw.num);
        history.replaceState(history.state, '', window.location.pathname + '?' + q.toString() + window.location.hash);
      } catch (e) { /* the address just doesn't follow */ }
    }
    if (views) views.colorway(cw);
    var label = 'Preview of your hat: ' + describe(state);
    var view = document.querySelector('[data-hat-canvas]');
    if (view) view.setAttribute('aria-label', label + ' Drag or use the arrow keys to turn it.');
    var pic = document.querySelector('[data-hat-still]');
    if (pic && !STYLE.model) pic.alt = label;
  }

  window.HonorsProduct = {
    product: 'hat',
    colors: THREADS,
    line: { product: 'hat', style: STYLE_ID },   // priced by style from cart.js (Chuck's prices, D-181)
    min: 24,
    minPx: 500,   // about 250 pixels per inch across a 2-inch patch
    nextLabel: { 1: 'Next: decoration', 2: 'Next: quantity' },
    noun: 'patch',
    // Recent designs (UI-27) name the hat and keep which hat and decoration they were, the embroidery's threads
    // (a stitch pick saved before D-141 is ignored by embroidery.js), the lettering's size (D-255) and the side and back spots.
    name: STYLE.name, page: 'hat.html', keep: ['style', 'colorway', 'deco', 'emb', 'size', 'letterSize', 'side', 'back'],
    // Each extra spot with artwork adds to the price a hat (cart.js extraSpot).
    priceLine: function (state) { return { spots: spotCount(state) }; },
    unit: {
      count: function (n) { return n + (n === 1 ? ' hat' : ' hats'); },
      each: function (price) { return '$' + price + ' each'; },
      best: 'You’re getting the best price per hat.'
    },
    state: { tab: 'logo', qty: 48, color: 'forest', font: 'classic', code: 'HGS-10451',
      shape: 'round', size: LARGEST, material: 'fabric', patch: 'offwhite', edge: 'forest', logoSize: 85,
      letterSize: 'large',   // the front's embroidered text and monograms (D-255), Large first
      style: STYLE_ID, colorway: START_COLORWAY, deco: startDeco(),
      // The embroidery designer's choices (UI-36): each part's thread where the buyer picked one, and the
      // flags they chose to keep. Parts left alone follow the artwork and the hat.
      emb: {},
      // The extra spots, embroidery only (D-168), both off until the buyer switches one on.
      side: freshSpot('side'), back: freshSpot('back') },
    draw: function (state) {
      // The style is the page's own (D-137); a colorway this style doesn't have falls back to its first.
      state.style = STYLE_ID; state.colorway = colorway(state.colorway).num;
      // Nothing picked is null (D-140). A saved design always has one: one that doesn't name it predates direct
      // embroidery, so it's a patch.
      if (state.deco !== 'embroidery' && state.deco !== 'patch') state.deco = state.saved ? 'patch' : null;
      // The patch materials are Fabric and Rubber (PVC), as on Angle3D (D-144); a design saved as "embroidered" is fabric.
      if (!MATERIALS[state.material]) state.material = 'fabric';
      // A patch size (D-170): a design saved before sizes, or with an unknown one, takes the largest.
      state.size = sizeStep(state);
      // A lettering size (D-255): a design saved before sizes, or with an unknown one, takes Large.
      state.letterSize = letterSizeOf(state);
      // The side and back spots: a design saved before them opens with both off.
      SPOT_IDS.forEach(function (id) { state[id] = cleanSpot(id, state[id]); });
      spotThreads(state);
      var info = lastInfo = paint(state);
      paintSpots(state);
      publish(state);
      syncControls(state, info);
      return info.small;
    },
    design: function (d, state) {
      var shot = STYLE.model ? (window.HonorsHat3D ? window.HonorsHat3D.snapshot() : null) : photoSnapshot(480);
      Object.assign(d, { product: 'hat', style: STYLE_ID, colorway: state.colorway, deco: state.deco, shape: state.shape, size: state.size, material: state.material,
        patch: state.patch, edge: state.edge, logoSize: state.logoSize, letterSize: state.letterSize, summary: describe(state), preview: shot, noPreview: !shot,
        // The side and back spots go with the design; `spots` (those with artwork) prices the cart line (cart.js).
        side: Object.assign({}, state.side), back: Object.assign({}, state.back), spots: spotCount(state) });
      // Embroidered work carries its stitch file (UI-36): saved with the design for the production sheet, never sent
      // to the vendor automatically (spec B-3).
      if (designerOn(state) && stitched) { d.stitch = EMB.file(stitched, state.code); d.emb = state.emb; }
    },
    init: function (a) {
      api = a;
      setUpPage();
      $$('[data-colorway]').forEach(function (b) { b.addEventListener('click', function () { a.set({ colorway: b.dataset.colorway }); }); });
      // A change to the design keeps a photo showing: the photo shows the design (D-169). A change to the side or the back
      // brings a view that shows that spot if the photo showing can't (views.reveal).
      var spotsBlock = byId('block-spots');
      if (spotsBlock) ['click', 'input'].forEach(function (type) {
        spotsBlock.addEventListener(type, function (e) {
          var spot = e.target.closest('[data-spot]');
          if (views && spot && e.target.closest('button, input, select, textarea')) views.reveal(spot.dataset.spot);
        });
      });
      // One choice of three (D-144): Fabric patch, Rubber (PVC) patch, Embroidered on the hat.
      $$('[data-deco]').forEach(function (b) { b.addEventListener('click', function () { a.set(b.dataset.material ? { deco: b.dataset.deco, material: b.dataset.material } : { deco: b.dataset.deco }); }); });
      // Before a pick (D-140), Add to cart and Save design stay on the bar but add or save nothing: they point to the
      // Decoration step, as the logo-rights box does (designer.js rightsOk). This listener catches the click on its way
      // down, before designer.js's own on the buttons; the phone's Next waits for the pick too.
      document.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('#add-to-cart, #save-design, #step-next') : null;
        if (!b || a.state.deco) return;
        e.preventDefault(); e.stopImmediatePropagation();
        byId('deco-error').hidden = false;
        if (a.state.step !== 1) { a.state.step = 1; a.render(); }
        var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        byId('block-deco').scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
        document.querySelector('[data-deco]').focus({ preventScroll: true });
      }, true);
      $$('[data-shape]').forEach(function (b) { b.addEventListener('click', function () { a.set({ shape: b.dataset.shape }); }); });
      $$('[data-size]').forEach(function (b) { b.addEventListener('click', function () { a.set({ size: Number(b.dataset.size) }); }); });
      $$('[data-patch]').forEach(function (b) { b.addEventListener('click', function () { a.set({ patch: b.dataset.patch }); }); });
      $$('[data-edge]').forEach(function (b) { b.addEventListener('click', function () { a.set({ edge: b.dataset.edge }); }); });
      byId('logo-size').addEventListener('input', function (e) { a.set({ logoSize: Number(e.target.value) }); });
      $$('[data-letter-size]').forEach(function (b) { b.addEventListener('click', function () { a.set({ letterSize: b.dataset.letterSize }); }); });
      // The front's embroidery area, from AREA (its one place).
      var areaHint = byId('emb-area');
      if (areaHint) areaHint.textContent = 'Up to ' + fractionText(AREA.inches) + ' × ' + fractionText(AREA.tall) + ' in, centred on the front.';
      // More spots (D-168). A change always passes a new spot (designer.js set() assigns each key).
      buildSpots();
      function setSpot(id, change) { var patch = {}; patch[id] = Object.assign({}, a.state[id], change); a.set(patch); }
      SPOT_IDS.forEach(function (id) {
        var row = spotRow(id); if (!row) return;
        function each(sel, fn) { Array.prototype.slice.call(row.querySelectorAll(sel)).forEach(fn); }
        row.querySelector('[data-spot-toggle]').addEventListener('click', function () {
          // Its thread follows the hat until the buyer picks one (spotThreads, in draw).
          var on = !a.state[id].on;
          setSpot(id, { on: on });
          // Switching a spot on turns the hat to it (the stage's own Side or Back view).
          var turn = on && document.querySelector('[data-hat-stage] [data-view="' + id + '"]');
          if (turn) turn.click();
        });
        each('[data-spot-tab]', function (b) { b.addEventListener('click', function () { setSpot(id, { tab: b.dataset.spotTab }); }); });
        each('[data-spot-kind]', function (b) { b.addEventListener('click', function () { setSpot(id, { kind: b.dataset.spotKind }); }); });
        each('[data-spot-text]', function (t) { t.addEventListener('input', function () { setSpot(id, { text: t.value.slice(0, SPOT_TEXT_MAX) }); }); });
        each('[data-spot-mono]', function (t) {
          t.addEventListener('input', function () { var v = t.value.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 3); t.value = v; setSpot(id, { mono: v }); });
        });
        each('[data-spot-font]', function (b) { b.addEventListener('click', function () { setSpot(id, { font: b.dataset.spotFont }); }); });
        each('[data-spot-thread]', function (b) { b.addEventListener('click', function () { setSpot(id, { color: b.dataset.spotThread, threadPicked: true }); }); });
      });
      // The embroidery designer (UI-36): a part's thread changes the design; a fix it offers for the artwork
      // itself (the logo's size, the lettering, one line) is applied here.
      var hook = document.querySelector('[data-embroidery-designer]');
      if (hook) ui = EMB.designer(hook, {
        plain: true,   // D-142: no review label, no parts hint, no stitch-file line on the hat page
        onChange: function (choices) { a.set({ emb: choices }); },
        onFix: function (fix) {
          if (fix.line2 === '') byId('line2').value = '';
          a.set(fix);
        }
      });
      // Each lettering's smallest stitchable capitals, shown while the work is embroidered.
      $$('[data-font]').forEach(function (b) {
        var f = EMB.FONTS[b.dataset.font]; if (!f || b.querySelector('[data-font-min]')) return;
        var m = document.createElement('span'); m.className = 'chip-min'; m.setAttribute('data-font-min', ''); m.hidden = true;
        m.textContent = 'from ' + f.min.toFixed(2) + ' in'; b.appendChild(m);
      });
      // A recent design of another hat style opens on that hat's own page, since this page can't switch styles.
      var recent = document.querySelector('[data-recent-list]');
      if (recent) recent.addEventListener('click', function (e) {
        var link = e.target.closest('[data-recent-code]'), d = link && savedDesign(link.dataset.recentCode);
        if (!d || d.product !== 'hat' || !d.style || d.style === STYLE_ID || !STYLES[d.style]) return;
        e.preventDefault(); e.stopPropagation();
        window.location.href = 'hat.html?style=' + d.style + '&design=' + encodeURIComponent(d.code);
      }, true);
      // The photo styles repaint once the photo is in, so the cart picture has it.
      var still = document.querySelector('[data-hat-still]');
      if (still && !STYLE.model) still.addEventListener('load', function () { a.render(); });
      // Lettering uses web fonts: repaint once they've loaded.
      if (document.fonts) {
        Object.keys(FONTS).forEach(function (k) { document.fonts.load('100px ' + FONTS[k]); });
        document.fonts.load('700 12px Figtree');
        document.fonts.ready.then(function () { a.render(); });
      }
    }
  };
})();

// The agent's logo help (UI-17 core, journey 3; AI-5 "help with artwork"). It reads what the browser can measure (size,
// shape, a white background or not, rough colors), takes out a plain white background (the only clean-up for now, as
// the designers' "White background removed" toggle; the full clean-up screen is task 31), and keeps the logo for every
// journey in sessionStorage ('honors-agent-logo'). A big picture is kept at 1024 px at most, as the packs page keeps it.
(function () {
  'use strict';
  var I = window.__HonorsAgentCore; if (!I) return;
  var KEY = 'honors-agent-logo', MAX_SIDE = 1024;

  function get() { try { var v = JSON.parse(sessionStorage.getItem(KEY)); return v && v.original ? withData(v) : null; } catch (e) { return null; } }
  function withData(v) { var x = v.use === 'cleaned' && v.cleaned ? v.cleaned : v.original; v.name = x.name; v.data = x.data; return v; }
  function put(v) { try { sessionStorage.setItem(KEY, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function clear() { try { sessionStorage.removeItem(KEY); } catch (e) { /* storage blocked */ } }
  // The transcript stores a reference instead of the picture (agent.js).
  I.logoRef = function (data) { var v = get(); if (!v) return data; if (v.cleaned && v.cleaned.data === data) return '@logo:cleaned'; if (v.original.data === data) return '@logo:original'; return data; };
  I.logoData = function (ref) { var v = get(); if (!v) return ''; return ref === '@logo:cleaned' && v.cleaned ? v.cleaned.data : v.original.data; };

  function image(src) { return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('not an image')); }; im.src = src; }); }
  function readData(blob) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(String(r.result)); }; r.onerror = rej; r.readAsDataURL(blob); }); }
  // A file as a PNG data URL no bigger than MAX_SIDE (an SVG is drawn to a PNG, so every designer can take it).
  function read(file) {
    var name = file.name || 'logo.png';
    return readData(file).then(function (data) { return image(data).then(function (im) { return { im: im, data: data }; }); }).then(function (x) {
      var w = x.im.naturalWidth || 400, h = x.im.naturalHeight || 400, k = Math.min(1, MAX_SIDE / Math.max(w, h));
      var svg = /svg/.test(file.type) || /\.svg$/i.test(name);
      if (k === 1 && !svg && x.data.length < 1500000) return { name: name, data: x.data, width: w, height: h, format: format(file, name) };
      var c = canvas(Math.round(w * k) || 400, Math.round(h * k) || 400); c.g.drawImage(x.im, 0, 0, c.c.width, c.c.height);
      return { name: svg ? name.replace(/\.svg$/i, '.png') : name, data: c.c.toDataURL('image/png'), width: w, height: h, format: format(file, name) };
    });
  }
  function format(file, name) { return /svg/.test(file.type) || /\.svg$/i.test(name) ? 'SVG' : /jpe?g/i.test(file.type + name) ? 'JPG' : /png/i.test(file.type + name) ? 'PNG' : 'image'; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return { c: c, g: c.getContext('2d', { willReadFrequently: true }) }; }

  // ---- What it is, in plain words ----
  var NAMED = [['black', 20, 20, 22], ['dark grey', 70, 70, 74], ['grey', 140, 140, 144], ['light grey', 205, 205, 208], ['white', 250, 250, 250],
    ['navy', 28, 40, 84], ['blue', 40, 90, 200], ['light blue', 140, 185, 230], ['dark green', 30, 74, 54], ['green', 40, 140, 70], ['light green', 150, 210, 140],
    ['red', 200, 38, 43], ['maroon', 110, 30, 42], ['orange', 235, 120, 30], ['yellow', 240, 205, 50], ['gold', 170, 130, 50], ['brown', 110, 70, 40],
    ['pink', 235, 150, 175], ['purple', 110, 60, 150], ['teal', 30, 130, 130]];
  function nameOf(r, g, b) {
    var best = null, bd = Infinity;
    NAMED.forEach(function (n) { var d = (r - n[1]) * (r - n[1]) * 0.3 + (g - n[2]) * (g - n[2]) * 0.59 + (b - n[3]) * (b - n[3]) * 0.11; if (d < bd) { bd = d; best = n; } });
    return best[0];
  }
  function hex(r, g, b) { return '#' + [r, g, b].map(function (x) { return ('0' + Math.round(x).toString(16)).slice(-2); }).join(''); }
  function isWhite(px, i) { return px[i + 3] > 200 && px[i] >= 232 && px[i + 1] >= 232 && px[i + 2] >= 232; }
  function pixels(data) {
    return image(data).then(function (im) {
      var w = im.naturalWidth || 300, h = im.naturalHeight || 300, k = Math.min(1, 480 / Math.max(w, h));
      w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
      var c = canvas(w, h); c.g.drawImage(im, 0, 0, w, h);
      return { c: c, w: w, h: h, d: c.g.getImageData(0, 0, w, h) };
    });
  }
  function analyze(logo) {
    return pixels(logo.data).then(function (p) {
      var px = p.d.data, w = p.w, h = p.h, edge = 0, white = 0, clear = 0, x, y;
      var at = function (xx, yy) { return (yy * w + xx) * 4; };
      for (x = 0; x < w; x++) [0, h - 1].forEach(function (yy) { var i = at(x, yy); edge++; if (px[i + 3] < 16) clear++; else if (isWhite(px, i)) white++; });
      for (y = 1; y < h - 1; y++) [0, w - 1].forEach(function (xx) { var i = at(xx, y); edge++; if (px[i + 3] < 16) clear++; else if (isWhite(px, i)) white++; });
      var background = clear / edge > 0.5 ? 'clear' : white / edge >= 0.6 ? 'white' : 'other';
      // The artwork: pixels that aren't background; their box and their colors.
      var counts = {}, total = 0, minX = w, minY = h, maxX = -1, maxY = -1;
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
        var i = at(x, y);
        if (px[i + 3] < 40 || (background === 'white' && isWhite(px, i))) continue;
        total++; if (x < minX) minX = x; if (y < minY) minY = y; if (x > maxX) maxX = x; if (y > maxY) maxY = y;
        var n = nameOf(px[i], px[i + 1], px[i + 2]);
        var c = counts[n] || (counts[n] = { n: 0, r: 0, g: 0, b: 0 }); c.n++; c.r += px[i]; c.g += px[i + 1]; c.b += px[i + 2];
      }
      var colors = Object.keys(counts).map(function (k) { var c = counts[k]; return { name: k, hex: hex(c.r / c.n, c.g / c.n, c.b / c.n), share: Math.round(c.n / Math.max(1, total) * 100) }; })
        .filter(function (c) { return c.share >= 6; }).sort(function (a, b) { return b.share - a.share; }).slice(0, 4);
      var ratio = logo.width / logo.height, bw = maxX - minX + 1, bh = maxY - minY + 1, shape;
      // Round: the artwork's box is about square and its corners are empty.
      var cornerEmpty = maxX >= 0 && [[minX, minY], [maxX, minY], [minX, maxY], [maxX, maxY]].every(function (q) { var i = at(q[0], q[1]); return px[i + 3] < 40 || (background === 'white' && isWhite(px, i)); });
      if (maxX >= 0 && Math.abs(bw / bh - 1) < 0.12 && cornerEmpty) shape = 'round';
      else shape = ratio > 1.3 ? 'wide' : ratio < 0.77 ? 'tall' : 'square';
      var read = { name: logo.name, width: logo.width, height: logo.height, format: logo.format, shape: shape, background: background, colors: colors };
      read.words = words(read);
      return read;
    });
  }
  function list(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]; }
  function words(r) {
    var shape = { round: 'a round logo', wide: 'a wide logo, about ' + (r.width / r.height).toFixed(1).replace(/\.0$/, '') + ' times as wide as it is tall', tall: 'a tall logo', square: 'a squarish logo' }[r.shape];
    var bg = r.background === 'white' ? 'on a plain white background' : r.background === 'clear' ? 'with no background (it’s already see-through)' : 'on a background that isn’t plain white';
    var cols = r.colors.filter(function (c) { return c.name !== 'white'; }).map(function (c) { return c.name; });
    return 'It’s ' + shape + ', ' + bg + ', ' + (cols.length ? 'in ' + list(cols) : 'in white') + '. The file is a ' + r.format + ', ' + r.width + ' × ' + r.height + ' pixels; each product page tells you if it’s too small to print sharply.';
  }

  // ---- The clean-up: a plain white background, reached from the edges, taken out; white inside the logo stays ----
  function clean(logo) {
    return image(logo.data).then(function (im) {
      var w = im.naturalWidth || 300, h = im.naturalHeight || 300, k = Math.min(1, MAX_SIDE / Math.max(w, h));
      w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
      var c = canvas(w, h); c.g.drawImage(im, 0, 0, w, h);
      var d = c.g.getImageData(0, 0, w, h), px = d.data, seen = new Uint8Array(w * h), stack = [], x, y;
      function push(xx, yy) { var p = yy * w + xx; if (!seen[p] && isWhite(px, p * 4)) { seen[p] = 1; stack.push(p); } }
      for (x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
      for (y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
      while (stack.length) {
        var p = stack.pop(), px0 = p % w, py0 = (p - px0) / w;
        px[p * 4 + 3] = 0;
        if (px0 > 0) push(px0 - 1, py0); if (px0 < w - 1) push(px0 + 1, py0); if (py0 > 0) push(px0, py0 - 1); if (py0 < h - 1) push(px0, py0 + 1);
      }
      // Soften the edge: light pixels touching the removed background fade with their lightness.
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
        var q = y * w + x; if (seen[q]) continue;
        var near = (x > 0 && seen[q - 1]) || (x < w - 1 && seen[q + 1]) || (y > 0 && seen[q - w]) || (y < h - 1 && seen[q + w]);
        if (!near) continue;
        var i4 = q * 4, lo = Math.min(px[i4], px[i4 + 1], px[i4 + 2]);
        if (lo > 170) px[i4 + 3] = Math.round(px[i4 + 3] * Math.min(1, (255 - lo) / 85));
      }
      c.g.putImageData(d, 0, 0);
      return { name: logo.name.replace(/\.[a-z0-9]+$/i, '') + '-cleaned.png', data: c.c.toDataURL('image/png') };
    });
  }

  // The designers' sample logo (designer.js SAMPLE_LOGO, Pinecrest Golf Club) on a white square, as a PNG upload.
  function sample() {
    var art = '<circle r="64" fill="none" stroke="#1F2E55" stroke-width="4"/><polygon points="0,-50 20,-18 11,-18 27,6 -27,6 -11,-18 -20,-18" fill="#1F2E55"/>' +
      '<rect x="-5" y="6" width="10" height="11" fill="#1F2E55"/><text y="36" font-size="12" font-weight="700" letter-spacing="2" text-anchor="middle" fill="#1F2E55" font-family="Helvetica, Arial, sans-serif">PINECREST</text>' +
      '<text y="50" font-size="8" letter-spacing="2" text-anchor="middle" fill="#1F2E55" font-family="Helvetica, Arial, sans-serif">GOLF CLUB</text>';
    var svg = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="-80 -80 160 160"><rect x="-80" y="-80" width="160" height="160" fill="#FFFFFF"/>' + art + '</svg>');
    return image(svg).then(function (im) {
      var c = canvas(480, 480); c.g.drawImage(im, 0, 0, 480, 480);
      return { name: 'pinecrest-logo.png', data: c.c.toDataURL('image/png'), width: 480, height: 480, format: 'PNG' };
    });
  }

  // The logo as a File, for a page's own upload field.
  function file(x) {
    var m = /^data:([^;,]+)?(;base64)?,(.*)$/.exec(x.data || '');
    if (!m) return null;
    var bytes = m[2] ? atob(m[3]) : decodeURIComponent(m[3]), buf = new Uint8Array(bytes.length);
    for (var i = 0; i < bytes.length; i++) buf[i] = bytes.charCodeAt(i) & 255;
    return new File([buf], x.name || 'logo.png', { type: m[1] || 'image/png' });
  }

  // ---- Every product at once (a preview, as the home page's Try your logo): the product's picture and the spot for
  // the logo on it, in % of the picture. The hat, ball and polo spots are the home page's; the others sit on the
  // product's flat front in its Shop all picture. The product pages place it exactly. ----
  function products() {
    var P = I.facts.product;
    var spots = [
      { id: 'hat', name: 'The Origin hat', img: 'img/hat-front-blank.webp', page: 'hat.html', box: { x: 44.5, y: 47.3, w: 11, h: 11 }, round: true },
      { id: 'ball', name: 'Golf ball', img: '../shared/ball.webp', page: './?tab=logo', box: { x: 30, y: 29, w: 40, h: 40 } },
      { id: 'tumbler', box: { x: 38, y: 40, w: 23, h: 23 } },
      { id: 'bottle', box: { x: 41.5, y: 52, w: 17, h: 17 } },
      { id: 'towel', box: { x: 26, y: 23, w: 23, h: 23 } },
      { id: 'caddy-towel', box: { x: 37, y: 30, w: 26, h: 26 } },
      { id: 'caddy-kit', box: { x: 42, y: 41, w: 24, h: 24 } },
      { id: 'polo', name: 'Polo', img: 'img/polo-white-front.webp', page: 'apparel.html', box: { x: 54.8, y: 26.2, w: 7.3, h: 7.3 } }
    ];
    return spots.map(function (s) {
      var p = !s.img && P(s.id);
      return { id: s.id, name: s.name || (p ? p.name : s.id), img: s.img || (p ? p.img : ''), page: s.page || (p ? p.page : ''), box: s.box, round: !!s.round };
    });
  }

  I.logo = {
    KEY: KEY, get: get, clear: clear, read: read, analyze: analyze, clean: clean, sample: sample, file: file, products: products,
    // A new logo from the buyer: the original, its reading, its cleaned copy (or none).
    setOriginal: function (orig) { var v = { original: { name: orig.name, data: orig.data }, cleaned: null, use: 'original', read: null, width: orig.width, height: orig.height, format: orig.format }; put(v); return withData(v); },
    update: function (patch) { var v = get(); if (!v) return null; Object.keys(patch).forEach(function (k) { v[k] = patch[k]; }); delete v.name; delete v.data; if (!put(v)) { v.cleaned = v.use === 'cleaned' ? v.cleaned : null; put(v); } v = get(); I.emit('logo', { name: v.name, use: v.use, data: v.data }); return v; }
  };
})();

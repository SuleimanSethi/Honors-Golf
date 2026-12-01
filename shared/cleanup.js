// The logo clean-up and logo from a photo (UI-35; spec AI-1, AI-2; D-128, D-277), shared by every designer.
// After a buyer's upload (not the page's own sample logo, and not a PDF, which this build can't preview) the logo pane
// shows *Your upload* beside a *Print-ready version*: background removed, edges redrawn sharp, a logo photographed on
// a cap taken off it and redrawn flat. Your upload is in use to begin with and nothing changes until the buyer picks
// (AI-1: "nothing is swapped without their say"); *Use my original* stays on its card whenever the other is in use.
//
// Where the print-ready version comes from (round 2, the owner's yes): on this Mac the buyer's own upload goes to the
// redraw the clean-up test approved (D-277), through design/serve.py's POST /api/cleanup, and arrives in about 30
// seconds; a progress bar with a timer runs meanwhile and nothing else waits on it. The three sample uploads use the
// redraws already made in that test (img/cleanup/), with the same bar, shorter. On the public link the upload goes to
// the same redraw through the Worker in design/cleanup-worker/ (GitHub Pages is static). Where there's no endpoint
// (another static host) the card says plainly that the store makes one and this preview can't; where the call fails,
// it says so with *Try again*. D-277's limit (small lettering can come back wrong) is the plain "check it"
// line under a print-ready version.
//
// designer.js runs it from the upload step:
//   var c = HonorsCleanup.mount(container, { take: function (file) {}, measure: function (img) {}, changed: function () {} });
//   c.offer(logo, file)    after an upload is accepted (state.logo is the new logo)
//   c.render(logo)         from the file card's render: shows the choice for the logo on the product, if it has one
//   c.inUse(logo)          'clean' | 'original' | null (no choice for this logo)
//   c.originalUrl(logo)    the upload's own address, whichever version is in use
// Choosing swaps logo.url with its shape (ratio) and visible artwork (art, from measure) between the two, then calls
// changed() for the usual edit and render.
(function () {
  'use strict';

  var DIR = 'img/cleanup/';        // beside the designer pages in a-clean/
  // design/serve.py on this Mac; on the public link (GitHub Pages, static) the Worker in design/cleanup-worker/, the same
  // redraw with the key kept on Cloudflare (owner, 2026-12-01: "make sure the logo cleanup functionality works on the
  // github link and ai connection is active").
  var ENDPOINT = /\.github\.io$/.test(location.hostname) ? 'https://cleanup.honorsbuild.automationninja.co/api/cleanup' : '/api/cleanup';
  var LIVE_MS = 30000, SAMPLE_MS = 3000;
  var SMALL = 'We redrew the lettering from a small picture. Check that every word and number is right before you use it.';
  var PHOTO = 'We redrew this from a photo. Check that it matches your logo before you use it.';
  var LIVE = 'We redrew this from your upload, and small lettering can come back wrong. Check every word and number before you use it.';
  // Sample uploads, a review aid for the prototype: each goes through the same path as a real upload.
  var SAMPLES = [
    { label: 'a tiny web picture', file: 'pinecrest-tiny.jpg', type: 'image/jpeg', ready: 'pinecrest-tiny-print-ready.webp',
      done: 'Background removed, edges redrawn sharp', check: SMALL },
    { label: 'an email signature', file: 'pinecrest-email-signature.png', type: 'image/png', ready: 'pinecrest-email-signature-print-ready.webp',
      done: 'Taken out of the signature, redrawn sharp', check: SMALL },
    { label: 'a photo of a cap', file: 'pinecrest-cap-photo.jpg', type: 'image/jpeg', ready: 'pinecrest-cap-photo-print-ready.webp',
      done: 'Taken off the cap, redrawn as flat artwork', check: PHOTO }
  ];

  var TICK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var LOOK = '<svg class="cleanup-check-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
  function card(which, well, name) {
    return '<div class="cleanup-opt" data-opt="' + which + '"><label class="cleanup-hit">' +
      '<input type="radio" name="cleanup-pick" value="' + which + '" class="visually-hidden">' +
      '<span class="cleanup-well">' + well + '</span>' +
      '<span class="cleanup-name">' + name + '</span>' +
      '<span class="cleanup-sub" data-sub></span>' +
      '<span class="cleanup-act">' + TICK + '<span data-act></span></span>' +
      '</label>' + (which === 'clean' ? '<button type="button" class="cleanup-retry" data-retry>Try again</button>' : '') + '</div>';
  }
  var TEMPLATE =
    '<span class="label" id="cleanup-label">Choose the version to use</span>' +
    '<div class="cleanup-progress" data-progress hidden>' +
      '<div class="cleanup-progress-head"><span data-progress-text></span><span class="cleanup-timer" data-timer>0:00</span></div>' +
      '<div class="cleanup-bar" role="progressbar" aria-label="Making your print-ready version" aria-valuemin="0" aria-valuemax="100" data-bar><span class="cleanup-fill" data-fill></span></div>' +
      '<span class="hint">You can keep designing while it’s made.</span>' +
    '</div>' +
    '<div class="cleanup-pair" role="radiogroup" aria-labelledby="cleanup-label">' +
      card('original', '<img class="cleanup-img" data-img="original" alt="">', 'Your upload') +
      card('clean', '<img class="cleanup-ghost" data-img="ghost" alt="">' +
        '<img class="cleanup-img cleanup-clean" data-img="clean" alt="">' +
        '<span class="cleanup-scan" aria-hidden="true"></span>' +
        '<span class="cleanup-note" data-note></span>', 'Print-ready version') +
    '</div>' +
    '<p class="cleanup-check" data-check hidden>' + LOOK + '<span data-check-text></span></p>';

  function loadImage(url) {
    return new Promise(function (resolve, reject) { var im = new Image(); im.onload = function () { resolve(im); }; im.onerror = reject; im.src = url; });
  }
  // What the redraw is sent (the clean-up test's rules, D-277): the upload as a PNG, flattened onto white (onto dark
  // grey for a light logo) where it's see-through, since see-through pixels reach the model as black, and enlarged to
  // 512 px when smaller so the model sees its shapes; very large pictures are brought down to 2048 px.
  function prepare(url) {
    return loadImage(url).then(function (im) {
      var w = im.naturalWidth || 512, h = im.naturalHeight || 512, big = Math.max(w, h);
      var k = big < 512 ? 512 / big : big > 2048 ? 2048 / big : 1, cw = Math.round(w * k), ch = Math.round(h * k);
      var c = document.createElement('canvas'); c.width = cw; c.height = ch;
      var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, cw, ch);
      var d = g.getImageData(0, 0, cw, ch).data, see = false, sum = 0, n = 0;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 250) see = true;
        if (d[i + 3] > 128) { sum += d[i] + d[i + 1] + d[i + 2]; n += 3; }
      }
      if (see) {
        var flat = document.createElement('canvas'); flat.width = cw; flat.height = ch;
        var f = flat.getContext('2d');
        f.fillStyle = n && sum / n > 180 ? '#333333' : '#FFFFFF'; f.fillRect(0, 0, cw, ch); f.drawImage(c, 0, 0);
        c = flat;
      }
      return { image: c.toDataURL('image/png'), ratio: w / h };
    });
  }
  function clock(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  // How full the bar is: steady towards the expected time, then slowing if it runs long; never full before the answer.
  function progress(rec, now) {
    if (rec.full) return 1;
    var t = (now - rec.started) / rec.expect;
    if (rec.sample) return Math.min(0.97, t);
    return t <= 1 ? 0.85 * t : 0.85 + 0.12 * (1 - Math.exp(-(t - 1) * rec.expect / 25000));
  }

  function mount(root, api) {
    var records = new WeakMap();   // logo object -> its clean-up record
    var shown = null, pending = null, ticker = null;
    root.innerHTML = TEMPLATE;
    var q = function (sel) { return root.querySelector(sel); };
    var opt = { original: q('[data-opt="original"]'), clean: q('[data-opt="clean"]') };
    var input = { original: opt.original.querySelector('input'), clean: opt.clean.querySelector('input') };
    var act = { original: opt.original.querySelector('[data-act]'), clean: opt.clean.querySelector('[data-act]') };
    var sub = { original: opt.original.querySelector('[data-sub]'), clean: opt.clean.querySelector('[data-sub]') };
    var img = { original: q('[data-img="original"]'), ghost: q('[data-img="ghost"]'), clean: q('[data-img="clean"]') };
    var cleanWell = opt.clean.querySelector('.cleanup-well'), note = q('[data-note]'), retry = q('[data-retry]');
    var bar = { box: q('[data-progress]'), text: q('[data-progress-text]'), timer: q('[data-timer]'), meter: q('[data-bar]'), fill: q('[data-fill]') };
    var check = q('[data-check]'), checkText = q('[data-check-text]');
    sub.original.textContent = 'As you sent it';

    root.addEventListener('change', function (e) { if (e.target.name === 'cleanup-pick') pick(e.target.value); });
    cleanWell.addEventListener('animationend', function (e) { if (e.target === img.clean) cleanWell.classList.remove('is-revealing'); });
    retry.addEventListener('click', function () { var rec = shown && records.get(shown); if (rec && rec.phase === 'failed') makeLive(shown, rec); });
    addSamples();

    function setSrc(node, url) { if (url) { if (node.getAttribute('src') !== url) node.src = url; } else node.removeAttribute('src'); }

    function offer(logo, file) {
      var sample = pending && pending.file === file ? pending.sample : null;
      pending = null;
      if (logo.isPdf || !logo.url) return;
      var rec = { origUrl: logo.url, sample: sample, phase: 'working', use: 'original', clean: null, orig: null, reveal: false };
      records.set(logo, rec);
      if (sample) makeSample(logo, rec); else makeLive(logo, rec);
    }
    function start(logo, rec, ms) { rec.phase = 'working'; rec.started = Date.now(); rec.expect = ms; rec.full = false; if (shown === logo) draw(); }
    // The bar fills, holds full for a moment, then the print-ready version is wiped in.
    function finish(logo, rec) {
      rec.full = true;
      if (shown === logo) paint(rec);
      setTimeout(function () { rec.phase = 'ready'; rec.reveal = true; if (shown === logo) draw(); }, 450);
    }
    function makeSample(logo, rec) {
      start(logo, rec, SAMPLE_MS);
      loadImage(DIR + rec.sample.ready).then(function (im) {
        rec.clean = { url: im.src, ratio: im.naturalWidth / im.naturalHeight || 1, art: api.measure ? api.measure(im) : null };
        setTimeout(function () { finish(logo, rec); }, Math.max(0, rec.started + SAMPLE_MS - Date.now()));
      }, function () { rec.phase = 'failed'; if (shown === logo) draw(); });
    }
    function makeLive(logo, rec) {
      start(logo, rec, LIVE_MS);
      prepare(rec.origUrl).then(function (sent) {
        return fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sent) });
      }).then(function (r) {
        // A static host (the public link) answers with a page, not JSON: there's no redraw there.
        if ((r.headers.get('Content-Type') || '').indexOf('application/json') === -1) throw { none: true };
        return r.json().then(function (b) { if (!r.ok || !b.image) throw new Error(b.error || 'No redraw'); return b.image; });
      }).then(function (dataUrl) { return fetch(dataUrl); }).then(function (r) { return r.blob(); }).then(function (blob) {
        return loadImage(URL.createObjectURL(blob));
      }).then(function (im) {
        rec.clean = { url: im.src, ratio: im.naturalWidth / im.naturalHeight || 1, art: api.measure ? api.measure(im) : null };
        finish(logo, rec);
      }).catch(function (e) {
        rec.phase = e && e.none ? 'none' : 'failed';
        if (shown === logo) draw();
      });
    }

    function pick(which) {
      var logo = shown, rec = logo && records.get(logo);
      if (!rec || rec.phase !== 'ready' || rec.use === which) return;
      if (which === 'clean') {
        rec.orig = { url: logo.url, ratio: logo.ratio, lowRes: logo.lowRes, art: logo.art };
        logo.url = rec.clean.url; logo.ratio = rec.clean.ratio; logo.art = rec.clean.art; logo.lowRes = false; logo.bgRemoved = true;
      } else {
        logo.url = rec.orig.url; logo.ratio = rec.orig.ratio; logo.art = rec.orig.art; logo.lowRes = rec.orig.lowRes; logo.bgRemoved = false;
      }
      rec.use = which;
      api.changed();
    }

    function render(logo) {
      var rec = logo && records.get(logo);
      root.hidden = !rec;
      shown = rec ? logo : null;
      if (rec) draw(); else tick();
    }

    // The bar and the timer, for the record on show while it's being made.
    function paint(rec) {
      var p = progress(rec, Date.now());
      bar.fill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      bar.meter.setAttribute('aria-valuenow', String(Math.round(p * 100)));
      bar.timer.textContent = clock(Date.now() - rec.started);
    }
    function tick() {
      var rec = shown && records.get(shown), on = !!rec && rec.phase === 'working';
      if (on) paint(rec);
      if (on && !ticker) ticker = setInterval(tick, 200);
      if (!on && ticker) { clearInterval(ticker); ticker = null; }
    }

    function draw() {
      var rec = records.get(shown);
      if (!rec) return;
      root.dataset.phase = rec.phase;
      setSrc(img.original, rec.origUrl);
      setSrc(img.ghost, rec.origUrl);   // the upload, faded, under the redraw while it's made (cleanup.css)
      setSrc(img.clean, rec.clean ? rec.clean.url : null);
      ['original', 'clean'].forEach(function (k) {
        var on = rec.use === k;
        opt[k].classList.toggle('is-selected', on);
        input[k].checked = on;
        act[k].textContent = on ? 'In use' : k === 'original' ? 'Use my original' : 'Use print-ready';
      });
      input.clean.disabled = rec.phase !== 'ready';
      sub.clean.textContent = { working: 'Being made now', ready: rec.sample ? rec.sample.done : 'Background removed, edges redrawn sharp',
        none: 'Made in the store', failed: 'Not made this time' }[rec.phase];
      note.textContent = rec.phase === 'none' ? 'A print-ready version is made in the store. This preview can’t make one.'
        : rec.phase === 'failed' ? 'The print-ready version couldn’t be made just now.' : '';
      retry.hidden = rec.phase !== 'failed';
      img.clean.alt = rec.phase === 'ready' ? 'The print-ready version of your logo' : '';
      if (rec.reveal) { rec.reveal = false; cleanWell.classList.add('is-revealing'); }
      bar.box.hidden = rec.phase !== 'working';
      bar.text.textContent = 'Making your print-ready version, about ' + (rec.sample ? '3' : '30') + ' seconds';
      tick();
      check.hidden = rec.phase !== 'ready';
      checkText.textContent = rec.sample ? rec.sample.check : LIVE;
    }

    function inUse(logo) { var rec = logo && records.get(logo); return rec ? rec.use : null; }
    function originalUrl(logo) { var rec = logo && records.get(logo); return rec ? rec.origUrl : logo && logo.url; }

    // "No logo file handy? Try a sample upload": under the upload button's hint. Each sample is fetched, made into a
    // File and handed to the designer's upload path, which accepts it like any other upload.
    function addSamples() {
      var file = document.getElementById('logo-file');
      if (!file) return;
      var after = file.nextElementSibling && file.nextElementSibling.classList.contains('hint') ? file.nextElementSibling : file;
      var line = document.createElement('p');
      line.className = 'hint cleanup-samples';
      line.appendChild(document.createTextNode('No logo file handy? Try a sample upload: '));
      SAMPLES.forEach(function (s, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'cleanup-sample'; b.textContent = s.label;
        b.addEventListener('click', function () { load(s, b); });
        line.appendChild(b);
        line.appendChild(document.createTextNode(i === 0 ? ', ' : i === 1 ? ' or ' : '.'));
      });
      after.insertAdjacentElement('afterend', line);
    }
    function load(s, button) {
      button.disabled = true;
      fetch(DIR + s.file).then(function (r) {
        if (!r.ok) throw new Error('missing sample');
        return r.blob();
      }).then(function (blob) {
        var file = new File([blob], s.file, { type: s.type });
        pending = { file: file, sample: s };
        api.take(file);
      }).catch(function () {}).then(function () { button.disabled = false; });
    }

    return { offer: offer, render: render, inUse: inUse, originalUrl: originalUrl };
  }

  window.HonorsCleanup = { mount: mount };
})();

// Event packs, the one-page walk-through (UI-16 third try, task 27.1; the eight packs, task 27.2; PK-1, D-202, D-262,
// D-263). A pack costs its own price per player (D-262), plus any extras added in a designer. The buyer stays on this page:
// the steps down the left (the logo, for build-your-own the products, each product, the summary), the current step on
// the right. Each product is designed in its own full designer, its real page in a frame in embedded pack mode
// (shared/pack-flow.js: no header, footer or breadcrumb, one Next button that hands the design back here).
//   ?pack=<id>&players=<n>  starts a pack (from the packs page's Start building) at the logo
//   ?step=0 the logo · p build-your-own's products · c<n> step n's chooser · d<n> its designer · done the summary
// Opened with no pack in progress, it starts The Member for 72 players, so the page can be reviewed on its own.
(function () {
  'use strict';
  var K = window.HonorsPack, C = window.HonorsCart, esc = K.esc, O = K.OPTIONS;
  var q = new URLSearchParams(location.search), s;
  if (q.get('pack')) { s = K.start(q.get('pack'), q.get('players')); q = new URLSearchParams('step=0'); }
  else s = K.read() || K.start('member', 72);
  var PACK = K.PACKS[s.pack], STYLES = window.HonorsHatStyles || {};
  function $(sel) { return document.querySelector(sel); }
  var el = { shell: $('[data-pkf]'), name: $('[data-pkf-name]'), forN: $('[data-pkf-for]'), each: $('[data-pkf-each]'), total: $('[data-pkf-total]'),
    steps: $('[data-pkf-steps]'), note: $('[data-pkf-note]'), pane: $('[data-pk-view]'), frame: $('[data-pkf-frame]'), loading: $('[data-pkf-loading]'),
    bar: $('[data-pkf-bar]'), back: $('[data-pkf-back]'), next: $('[data-pkf-next]'), hint: $('[data-pkf-hint]') };
  var view = el.pane;

  // The sample logo every designer starts with (pinecrest-logo.jpg), drawn as designer.js draws it.
  var SAMPLE = '<svg class="pk-sample" viewBox="-80 -80 160 160" role="img" aria-label="The sample logo, Pinecrest Golf Club">' +
    '<circle r="64" fill="none" stroke="#1F2E55" stroke-width="4"/><polygon points="0,-50 20,-18 11,-18 27,6 -27,6 -11,-18 -20,-18" fill="#1F2E55"/>' +
    '<rect x="-5" y="6" width="10" height="11" fill="#1F2E55"/>' +
    '<text y="36" font-size="12" font-weight="700" letter-spacing="2" text-anchor="middle" fill="#1F2E55" font-family="Figtree, sans-serif">PINECREST</text>' +
    '<text y="50" font-size="8" letter-spacing="2" text-anchor="middle" fill="#1F2E55" font-family="Figtree, sans-serif">GOLF CLUB</text></svg>';
  var INFO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/></svg>';
  var UPLOAD = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>';
  var TICK = '<svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-5"/></svg>';
  // Build your own's products (pack-flow.js's OWN): what each offers, and its picture (the new products' are their own).
  var CHOICES = { hats: 'The Origin, The Local, The Axis or The Performance Dad', balls: 'Pro V1, TruFeel, Chrome Soft or Supersoft',
    caddy: 'Brawn & Fox hard zip case', magna: 'Brawn & Fox golf towel', 'caddy-towel': 'Brawn & Fox, white with a stripe',
    tumbler: 'Brawn & Fox, 20 oz or 30 oz, printed in full color', bottle: 'Brawn & Fox, 20 oz, printed in full color',
    'prism-plus': 'Pinned Prism+', 'sound-stick-pro': 'Pinned speaker', 'own-sound-stick': 'Pinned speaker', 'own-dart': 'Pinned speaker',
    'grooveit-brush': 'Grooveit golf club brush', 'own-minig': 'Grooveit club brush', 'minig-aluminum': 'Grooveit club brush',
    'caddy-straps': 'Brawn & Fox, a pack of 3, no logo' };
  var GROUP_IMG = { hats: 'img/pack-hat.webp', balls: 'img/pack-ball.webp', magna: 'img/pack-towel.webp', tumbler: 'img/pack-tumbler.webp', caddy: 'img/pack-caddy.webp' };
  function groupImg(gid) { return GROUP_IMG[gid] || O[K.GROUPS[gid].options[0]].img; }
  // A step with a choice (D-263: the hat, the golf balls, the towel), by its kind.
  var HEAD = {
    hat: ['Which hat?', 'Pick a style and its color. Its own designer opens next, with your logo on it.'],
    ball: ['Which golf balls?', 'Every player gets a dozen. Their designer opens next, with your logo on them.'],
    towel: ['Which towel?', 'Its designer opens next, with your logo on it.']
  };

  function save() { K.write(s); }
  // How a price reads: golf balls by the dozen (a ball design names no product), the caddy straps by the pack, the rest each.
  function per(line) { return !line.product || line.product === 'ball' ? ' a dozen' : line.product === 'caddy-straps' ? ' a pack' : ' each'; }
  function priceText(line) { return '$' + C.unitPrice(line) + per(line); }
  function rangeText(gid) {
    var ps = K.GROUPS[gid].options.map(function (o) { return C.unitPrice(O[o].line); }), lo = Math.min.apply(null, ps), hi = Math.max.apply(null, ps);
    return (lo === hi ? '$' + lo : '$' + lo + ' to $' + hi) + per(O[K.GROUPS[gid].options[0]].line);
  }
  var FIXED = K.fixed(s);
  function hatColorway(style, num) { var st = STYLES[style]; return st ? st.colorways.filter(function (c) { return c.num === num; })[0] || st.colorways[0] : null; }

  // ---- The screens, in order ----
  function screens() {
    var out = [{ kind: 'logo' }];
    if (PACK.own) out.push({ kind: 'products' });
    s.steps.forEach(function (st, i) { if (st.options.length > 1) out.push({ kind: 'choose', i: i }); out.push({ kind: 'design', i: i }); });
    out.push({ kind: 'summary' });
    return out;
  }
  function key(sc) { return sc.kind === 'logo' ? '0' : sc.kind === 'products' ? 'p' : sc.kind === 'summary' ? 'done' : (sc.kind === 'choose' ? 'c' : 'd') + (sc.i + 1) + (sc.edit ? 'e' : ''); }
  function parse(k) {
    if (k === 'p' && PACK.own) return { kind: 'products' };
    if (k === 'done' && s.steps.length) return { kind: 'summary' };
    var m = /^([cd])(\d+)(e?)$/.exec(k || ''), i = m ? Number(m[2]) - 1 : -1;
    if (m && s.steps[i]) return { kind: m[1] === 'c' && s.steps[i].options.length > 1 ? 'choose' : 'design', i: i, edit: !!m[3] };
    return { kind: 'logo' };
  }
  function at(sc) { var l = screens(); for (var k = 0; k < l.length; k++) if (l[k].kind === sc.kind && l[k].i === sc.i) return k; return 0; }
  function nextOf(sc) { var l = screens(); return l[Math.min(at(sc) + 1, l.length - 1)]; }
  function prevOf(sc) { var l = screens(), k = at(sc); return k > 0 ? l[k - 1] : null; }
  var cur = parse(q.get('step') || '0');
  function go(sc) { cur = sc; history.replaceState(null, '', 'pack.html?step=' + key(sc)); render(); window.scrollTo(0, 0); }

  // ---- The left column: the pack, its players and price, the steps ----
  function totalsText() {
    var t = K.totals(s);
    if (!s.steps.length) return ['No products yet', 'For ' + s.players + ' players'];
    // One of the eight packs: its price, and its extras as their own charge (D-262).
    var parts = FIXED && t.extra ? 'The pack’s ' + K.money(t.price) + ' and ' + K.money(t.extra) + ' of extras. ' : '';
    return [K.money(t.each) + ' per player', parts + s.players + ' players: ' + (t.level ? K.cents(t.total) + ' after the ' + t.level.pct + '% order discount' : K.cents(t.all) + ' in all')];
  }
  function pickText(st) {
    if (!st.design) return O[st.pick].name;
    if (O[st.pick].line.product === 'hat') {
      var cw = hatColorway(st.design.style, st.design.colorway);
      return O[st.pick].name + (cw ? ', ' + cw.num + ' ' + cw.name : '') + (st.design.deco === 'embroidery' ? ', embroidered' : st.design.deco === 'patch' ? ', with a patch' : '');
    }
    return O[st.pick].name;
  }
  function drawRail() {
    var t = totalsText(), undone = -1;
    s.steps.forEach(function (st, i) { if (undone < 0 && !st.design) undone = i; });
    el.name.textContent = PACK.name;
    el.forN.textContent = 'For ' + s.players + ' players';
    el.each.textContent = t[0]; el.total.textContent = s.steps.length ? t[1] : '';
    el.note.hidden = !!PACK.own;
    var items = [{ name: 'Your logo', pick: s.logo ? s.logo.name : 'pinecrest-logo.jpg', done: !!s.logoDone, on: cur.kind === 'logo', open: true, sc: { kind: 'logo' } }];
    if (PACK.own) items.push({ name: 'Your products', pick: s.steps.map(function (st) { return st.name; }).join(', '), done: !!s.productsDone && s.steps.length > 0, on: cur.kind === 'products', open: !!s.logoDone, sc: { kind: 'products' } });
    var ready = !!s.logoDone && (!PACK.own || !!s.productsDone);
    s.steps.forEach(function (st, i) {
      var on = (cur.kind === 'choose' || cur.kind === 'design') && cur.i === i;
      // A step with one product names it from the start (the pack holds it whatever the buyer picks).
      var pick = st.design || on || st.options.length < 2 ? pickText(st) : '';
      if (pick === st.name) pick = O[st.pick].kind;   // "Caddy kit, Caddy kit" says it once: "Caddy kit, Brawn & Fox hard zip case"
      items.push({ name: st.name, pick: pick, done: !!st.design, on: on, open: ready && (!!st.design || i === undone || on),
        sc: st.design || st.options.length < 2 ? { kind: 'design', i: i } : { kind: 'choose', i: i },
        change: on && cur.kind === 'design' && st.options.length > 1 ? i : -1 });
    });
    items.push({ name: 'Summary', pick: '', done: false, on: cur.kind === 'summary', open: s.steps.length > 0 && undone < 0, sc: { kind: 'summary' } });
    el.steps.innerHTML = items.map(function (it, k) {
      var mark = it.done && !it.on ? '<span class="pkf-mark is-done">' + TICK + '</span>' : '<span class="pkf-mark' + (it.on ? ' is-on' : '') + '">' + (k + 1) + '</span>';
      return '<li class="pkf-step' + (it.done ? ' is-done' : '') + (it.on ? ' is-current' : '') + '"' + (it.on ? ' aria-current="step"' : '') + '>' +
        '<button type="button" data-rail="' + k + '"' + (it.open && !it.on ? '' : ' disabled') + '>' + mark +
        '<span class="pkf-step-text"><span class="pkf-step-name">' + esc(it.name) + '</span>' + (it.pick ? '<span class="pkf-step-pick">' + esc(it.pick) + '</span>' : '') + '</span></button>' +
        (it.change >= 0 ? '<button type="button" class="text-btn pkf-change" data-change="' + it.change + '">Change ' + esc(s.steps[it.change].noun) + '</button>' : '') + '</li>';
    }).join('');
    Array.prototype.forEach.call(el.steps.querySelectorAll('[data-rail]'), function (b) { b.addEventListener('click', function () { go(items[Number(b.dataset.rail)].sc); }); });
    Array.prototype.forEach.call(el.steps.querySelectorAll('[data-change]'), function (b) { b.addEventListener('click', function () { go({ kind: 'choose', i: Number(b.dataset.change) }); }); });
  }

  // ---- The bar under a step of this page's own (the designers bring theirs) ----
  function drawBar(label, action, hint) {
    el.bar.hidden = false;
    var prev = prevOf(cur);
    el.back.onclick = function () { if (prev) go(prev); else location.href = 'packs.html'; };
    el.back.textContent = prev ? 'Back' : 'Back to the packs';
    el.next.textContent = label;
    el.next.disabled = !action;
    el.next.onclick = action;
    el.hint.hidden = !hint; el.hint.textContent = hint || '';
  }

  // ---- The players (as on the packs page: minimum 24, D-201) ----
  function playersHtml(id) {
    return '<div class="pk-players"><div class="stepper" role="group" aria-label="Players">' +
      '<button type="button" data-players-step="-1" aria-label="One player fewer">&minus;</button>' +
      '<input id="' + id + '" type="text" inputmode="numeric" autocomplete="off" maxlength="4" value="' + s.players + '" aria-describedby="' + id + '-hint">' +
      '<button type="button" data-players-step="1" aria-label="One player more">+</button></div>' +
      '<span class="hint" id="' + id + '-hint">Minimum ' + K.MIN + ' players.</span></div>';
  }
  function wirePlayers(id, after) {
    var input = document.getElementById(id), hint = document.getElementById(id + '-hint');
    function apply(final) {
      var n = parseInt(input.value.replace(/\D/g, ''), 10) || 0, short = n < K.MIN;
      hint.textContent = short ? 'The minimum is ' + K.MIN + ' players. Prices are for ' + K.MIN + '.' : 'Minimum ' + K.MIN + ' players.';
      hint.classList.toggle('players-short', short);
      s.players = K.clampPlayers(n || K.MIN); save();
      if (final) { input.value = String(s.players); hint.textContent = 'Minimum ' + K.MIN + ' players.'; hint.classList.remove('players-short'); }
      drawRail(); if (after) after();
    }
    input.addEventListener('input', function () { if (/\D/.test(input.value)) input.value = input.value.replace(/\D/g, ''); apply(false); });
    input.addEventListener('blur', function () { apply(true); });
    Array.prototype.forEach.call(view.querySelectorAll('[data-players-step]'), function (b) {
      b.addEventListener('click', function () { input.value = String(Math.max(K.MIN, (parseInt(input.value, 10) || K.MIN) + Number(b.dataset.playersStep))); apply(true); });
    });
  }

  // ---- The logo (added once, every product starts with it) and the players ----
  function logo() {
    view.innerHTML = '<div class="page pk-intro"><div class="layout">' +
      '<div class="studio-col"><div class="studio pk-logo-stage"><div class="pk-logo-art" data-pk-logo-art></div>' +
        '<div class="studio-status"><span data-pk-logo-name></span></div></div>' +
        '<p class="studio-note">' + INFO + '<span>Your logo goes on every product. You can still change it in any designer.</span></p></div>' +
      '<div class="panel pk-panel">' +
        '<div class="panel-head"><h2 class="pkf-h">Your logo</h2><p class="lede">Add it once: every product in the pack starts with it.</p></div>' +
        '<section class="block" aria-labelledby="pk-h-logo"><h3 id="pk-h-logo" class="pkf-h3">Logo</h3>' +
          '<div class="file-row"><div class="file-thumb" aria-hidden="true" data-pk-logo-thumb></div><div class="file-meta"><span class="file-name" data-pk-logo-file></span><span class="hint" data-pk-logo-note></span></div></div>' +
          '<label class="upload-btn" for="pk-logo-file">' + UPLOAD + '<span>Upload a different logo</span></label>' +
          '<input class="visually-hidden" type="file" id="pk-logo-file" accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml">' +
          '<span class="hint" data-pk-logo-hint>PNG, JPG or SVG.</span></section>' +
        '<section class="block" aria-labelledby="pk-h-players"><h3 id="pk-h-players" class="pkf-h3">Players</h3>' + playersHtml('pk-players') +
          '<span class="hint">One of each product for every player; golf balls by the dozen.</span></section>' +
      '</div></div></div>';
    drawLogo();
    wirePlayers('pk-players');
    document.getElementById('pk-logo-file').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0], hint = view.querySelector('[data-pk-logo-hint]');
      if (!file) return;
      if (!/^image\/(png|jpeg|svg\+xml)$/.test(file.type) && !/\.(png|jpe?g|svg)$/i.test(file.name)) { hint.textContent = 'That file isn’t a PNG, JPG or SVG. Try a PNG of your logo.'; hint.classList.add('players-short'); return; }
      hint.textContent = 'PNG, JPG or SVG.'; hint.classList.remove('players-short');
      K.keepableLogo(file, file.name, function (kept) { if (kept) { s.logo = kept; save(); } drawLogo(); drawRail(); });
    });
    var nx = nextOf(cur);
    drawBar(PACK.own ? 'Next: your products' : 'Next: ' + s.steps[0].noun, function () { s.logoDone = true; save(); go(nx); });
  }
  function drawLogo() {
    var name = s.logo ? s.logo.name : 'pinecrest-logo.jpg';
    view.querySelector('[data-pk-logo-art]').innerHTML = s.logo ? '<img src="' + esc(s.logo.data) + '" alt="Your logo, ' + esc(name) + '">' : SAMPLE;
    view.querySelector('[data-pk-logo-thumb]').innerHTML = s.logo ? '<img src="' + esc(s.logo.data) + '" alt="">' : SAMPLE;
    view.querySelector('[data-pk-logo-name]').textContent = name;
    view.querySelector('[data-pk-logo-file]').textContent = name;
    view.querySelector('[data-pk-logo-note]').textContent = s.logo ? 'Uploaded' : 'The sample logo';
  }

  // ---- Build your own: the products ----
  function products() {
    view.innerHTML = '<div class="wrap pk-choose"><div class="pk-head"><h2 class="pkf-h" id="pk-own-title">Your products</h2><p class="lede">Pick one or more. Every player gets one of each; golf balls by the dozen.</p></div>' +
      '<ul class="pk-picks pkf-picks" aria-labelledby="pk-own-title" data-pk-picks></ul></div>';
    var list = view.querySelector('[data-pk-picks]');
    function draw() {
      var on = s.steps.map(function (st) { return st.id; });
      list.innerHTML = K.OWN.map(function (gid) {
        var g = K.GROUPS[gid], picked = on.indexOf(gid) >= 0, example = g.options.length === 1 && C.examplePrice(O[g.options[0]].line);
        return '<li><button type="button" class="pk-pick" role="checkbox" aria-checked="' + picked + '" data-pick="' + gid + '">' +
          '<span class="pk-plan-img">' + (groupImg(gid) ? '<img src="' + esc(groupImg(gid)) + '" alt="">' : '') + '</span><span class="pk-plan-text"><span class="pk-plan-name">' + esc(g.name) + '</span>' +
          '<span class="pk-plan-note">' + esc(CHOICES[gid] || '') + '</span></span>' +
          '<span class="pk-plan-price">' + esc(rangeText(gid)) + (example ? '<span class="pk-example">Example price</span>' : '') + '</span>' +
          '<span class="pk-box" aria-hidden="true">' + TICK + '</span></button></li>';
      }).join('');
      Array.prototype.forEach.call(list.querySelectorAll('[data-pick]'), function (b) {
        b.addEventListener('click', function () {
          var now = s.steps.map(function (st) { return st.id; }), id = b.dataset.pick, k = now.indexOf(id);
          if (k >= 0) now.splice(k, 1); else now.push(id);
          K.setOwnPicks(s, now); save(); draw();
          var again = list.querySelector('[data-pick="' + id + '"]'); if (again) again.focus({ preventScroll: true });
        });
      });
      drawRail();
      if (!s.steps.length) drawBar('Next', null, 'Pick at least one product.');
      else { var nx = nextOf(cur); drawBar('Next: ' + s.steps[0].noun, function () { s.productsDone = true; save(); go(nx); }); }
    }
    draw();
  }

  // ---- A step's chooser ----
  function choose(i) {
    var st = s.steps[i], hat = st.kind === 'hat', head = HEAD[st.kind];
    view.innerHTML = '<div class="wrap pk-choose"><div class="pk-head"><h2 class="pkf-h" id="pk-choose-title">' + esc(head ? head[0] : 'Which ' + st.noun + '?') + '</h2>' +
      '<p class="lede">' + esc(head ? head[1] : '') + (FIXED ? (st.options.length > 2 ? ' Each is in the pack’s price.' : ' Both are in the pack’s price.') : '') + '</p></div>' +
      '<ul class="pk-options" role="radiogroup" aria-labelledby="pk-choose-title" data-pk-options></ul></div>';
    var list = view.querySelector('[data-pk-options]');
    function draw() {
      list.innerHTML = st.options.map(function (id) {
        var o = O[id], picked = st.pick === id, num = picked ? st.colorway : '001', style = STYLES[id];
        var cw = hat ? hatColorway(id, num) : null, img = cw ? cw.still || cw.photo : o.img, photo = hat && style && !style.model;
        var sw = hat && style ? '<div class="pk-sw" role="group" aria-label="Colors for ' + esc(o.name) + '">' + style.colorways.map(function (c) {
          return '<button type="button" class="sw" data-cw="' + c.num + '" data-for="' + id + '" aria-label="' + esc(c.num + ' ' + c.name) + '" aria-pressed="' + (picked && c.num === num) + '"><span style="background:' + esc(c.swatch) + '"></span></button>';
        }).join('') + '</div>' : '';
        return '<li class="pk-opt' + (picked ? ' is-picked' : '') + '"><button type="button" class="pk-opt-pick" role="radio" aria-checked="' + picked + '" data-opt="' + id + '">' +
          '<span class="pk-opt-img' + (photo ? ' is-photo' : '') + (o.line.product === 'ball' ? ' is-ball' : '') + '"><img src="' + esc(img) + '" alt=""><span class="pk-opt-tick" aria-hidden="true">' + TICK + '</span></span>' +
          '<span class="pk-opt-name">' + esc(o.name) + '</span><span class="pk-opt-kind">' + esc(o.kind) + '</span>' +
          (FIXED ? '' : '<span class="pk-opt-price">' + esc(priceText(o.line)) + (C.examplePrice(o.line) ? ' <span class="pk-example">Example price</span>' : '') + '</span>') + '</button>' +
          (cw ? '<p class="pk-opt-cw">' + esc(cw.name) + '</p>' : '') + sw + '</li>';
      }).join('');
      Array.prototype.forEach.call(list.querySelectorAll('[data-opt]'), function (b) { b.addEventListener('click', function () { pick(b.dataset.opt, null); }); });
      Array.prototype.forEach.call(list.querySelectorAll('[data-cw]'), function (b) { b.addEventListener('click', function () { pick(b.dataset.for, b.dataset.cw); }); });
      drawRail();
      var label = hat ? 'Design this hat' : st.kind === 'ball' ? 'Design these golf balls' : 'Design this ' + st.noun;
      drawBar(label, function () { go({ kind: 'design', i: i }); });
    }
    // Another product (or another colorway) is a fresh design in its designer; the pack's logo still goes on it.
    function pick(id, num) {
      var cw = num || (st.pick === id ? st.colorway : '001');
      if (st.pick !== id || cw !== st.colorway) { st.pick = id; st.colorway = cw; st.design = null; save(); }
      draw();
      var b = list.querySelector(num ? '[data-cw="' + num + '"][data-for="' + id + '"]' : '[data-opt="' + id + '"]');
      if (b) b.focus({ preventScroll: true });   // the list was redrawn: keep a keyboard buyer's place
    }
    draw();
  }

  // ---- A product's full designer: its own page in a frame, embedded ----
  function design(i) {
    var st = s.steps[i], name = O[st.pick].name, f = document.createElement('iframe');
    el.bar.hidden = true;
    el.frame.hidden = false;
    el.frame.classList.add('is-loading');
    el.loading.textContent = O[st.pick].plain ? 'Opening the ' + st.noun : 'Opening the ' + (st.kind === 'ball' ? 'golf ball' : st.noun) + ' designer';
    var old = el.frame.querySelector('iframe'); if (old) old.remove();
    f.className = 'pkf-iframe'; f.title = name + ' designer, step ' + (i + 1) + ' of ' + s.steps.length + ' in your pack';
    f.src = K.designerHref(s, i, cur.edit) + '&embed=1';
    el.frame.appendChild(f);
  }
  window.addEventListener('message', function (e) {
    var f = el.frame.querySelector('iframe');
    if (e.origin !== location.origin || !f || e.source !== f.contentWindow || !e.data || !e.data.honorsPack) return;
    if (e.data.honorsPack === 'ready') el.frame.classList.remove('is-loading');
    if (e.data.honorsPack === 'done') { s = K.read() || s; go(e.data.edit ? { kind: 'summary' } : nextOf({ kind: 'design', i: e.data.step })); }
  });

  // ---- The summary ----
  function summary() {
    var ready = s.steps.every(function (st) { return !!st.design; });
    view.innerHTML = '<div class="wrap pk-sum"><div class="pk-head"><h2 class="pkf-h">Your pack</h2><p class="lede">Each product as you designed it. Every player gets one of each.</p></div>' +
      '<div class="cart-layout pk-sum-layout"><ul class="cart-lines pk-lines" data-pk-lines></ul>' +
      '<aside class="summary pk-summary" aria-labelledby="pk-sum-h"><h3 class="pk-sum-h" id="pk-sum-h">Players</h3>' + playersHtml('pk-sum-players') +
        '<div class="sum-row"><span class="sum-label">' + (FIXED ? 'Pack price, per player' : 'Price per player') + '</span><span class="sum-value" data-pk-each></span></div>' +
        '<div class="sum-row" data-pk-extra-row hidden><span class="sum-label">Extras, per player</span><span class="sum-value" data-pk-extra></span></div>' +
        '<div class="sum-row"><span class="sum-label" data-pk-sub-label>Subtotal</span><span class="sum-value" data-pk-sub></span></div>' +
        '<div class="sum-row sum-discount" data-pk-off-row hidden><span class="sum-label" data-pk-off-label>Order discount</span><span class="sum-off" data-pk-off></span></div>' +
        '<div class="sum-row sum-total"><span class="sum-label">Total</span><span class="sum-value" data-pk-total></span></div>' +
        '<button type="button" class="btn btn-primary btn-block" data-pk-add' + (ready ? '' : ' disabled') + '>Add the pack to the cart</button>' +
        '<button type="button" class="btn btn-secondary btn-block" data-pk-quote' + (ready ? '' : ' disabled') + '>Request a quote</button>' +
        '<p class="hint pk-sum-note" data-pk-sum-note></p></aside></div></div>';
    el.bar.hidden = true;
    wirePlayers('pk-sum-players', refresh);
    refresh();
    view.querySelector('[data-pk-add]').addEventListener('click', function (e) { addPack(e.currentTarget); });
    view.querySelector('[data-pk-quote]').addEventListener('click', function (e) { addPack(e.currentTarget, true); location.href = 'quote.html?from=cart'; });
    if (ready && s.steps.every(function (st) { return inCart(cartCode(st)); })) markAdded();
    function refresh() {
      var t = K.totals(s);
      view.querySelector('[data-pk-lines]').innerHTML = s.steps.map(function (st, i) {
        var line = K.lineOf(st), qty = s.players, more = K.extra(st), plain = !!O[st.pick].plain;
        if (!st.design) {
          return '<li class="cart-line pk-line is-todo"><button type="button" class="line-thumb" data-edit="' + i + '"><img class="hat-thumb pk-todo-img" src="' + esc(O[st.pick].img) + '" alt=""></button>' +
            '<div class="line-body"><div class="line-top"><div><h4 class="line-name">' + esc(C.lineName(line)) + '</h4><p class="line-code">Not designed yet</p></div></div>' +
            '<div class="line-actions"><button type="button" class="text-btn" data-edit="' + i + '">Design it</button></div></div></li>';
        }
        // In one of the eight packs a product shows no price of its own, only its extras' (D-262). The caddy straps have
        // no design: no design number and nothing to edit.
        var price = FIXED ? (more ? '+' + K.cents(qty * more) : 'In the pack') : K.cents(qty * C.unitPrice(line));
        var unitText = FIXED ? C.countOf(qty, line) + ', ' + (K.ballPick(st) ? 'a dozen' : 'one') + ' for each player' + (more ? ', plus $' + more + per(line) + ' for extras' : '')
          : C.countOf(qty, line) + ' at ' + priceText(line);
        return '<li class="cart-line pk-line" data-code="' + esc(st.design.code) + '">' +
          (plain ? '<div class="line-thumb">' + C.thumbSvg(line) + '</div>' : '<button type="button" class="line-thumb" data-edit="' + i + '" aria-label="Edit ' + esc(C.lineName(line)) + '">' + C.thumbSvg(line) + '</button>') +
          '<div class="line-body"><div class="line-top"><div><h4 class="line-name">' + esc(C.lineName(line)) + '</h4><p class="line-code">' + (plain ? esc(O[st.pick].kind.replace(/^Brawn & Fox, /, '').replace(/^a/, 'A')) : 'Design ' + esc(st.design.code)) + '</p></div>' +
          '<span class="line-total' + (FIXED && !more ? ' is-in' : '') + '">' + price + '</span></div>' +
          '<p class="line-desc">' + C.describe(line) + '</p>' +
          '<p class="line-unit">' + esc(unitText) + '</p>' +
          (plain ? '' : '<div class="line-actions"><button type="button" class="text-btn" data-edit="' + i + '">Edit design</button></div>') + '</div></li>';
      }).join('');
      view.querySelector('[data-pk-each]').textContent = K.money(t.price);
      view.querySelector('[data-pk-extra-row]').hidden = !t.extra;
      view.querySelector('[data-pk-extra]').textContent = '+' + K.money(t.extra);
      view.querySelector('[data-pk-sub-label]').textContent = s.players + ' players';
      view.querySelector('[data-pk-sub]').textContent = K.cents(t.all);
      view.querySelector('[data-pk-off-row]').hidden = !t.level;
      if (t.level) { view.querySelector('[data-pk-off-label]').textContent = 'Order discount (' + t.level.pct + '%)'; view.querySelector('[data-pk-off]').textContent = '−' + K.cents(t.off); }
      view.querySelector('[data-pk-total]').textContent = K.cents(t.total);
      view.querySelector('[data-pk-sum-note]').textContent = ready
        ? 'Each product goes in your cart as its own line, ' + s.players + ' of each' + (s.steps.some(K.ballPick) ? ' (golf balls: ' + s.players + ' dozen)' : '') +
          (FIXED ? ', together under ' + PACK.name + ' at ' + K.money(t.price) + ' per player' + (t.extra ? ' plus your extras' : '') : '') + '. ' + C.discountNote()
        : 'Design every product first.';
    }
  }
  // Each product becomes its own cart line, as a designer's Add to cart does (cart.js takes the same event), one per
  // player; added last to first so the pack reads in its order at the top of the cart. A design already in the cart
  // isn't added again (cart.js would add to its quantity), so Add then Request a quote doesn't double the pack.
  // One of the eight packs marks its lines with the pack (cart.js prices them together at the pack's price, D-262). The
  // caddy straps' line (one code for every buyer) gets this pack's own, so it stays the pack's.
  function inCart(code) { return C.lines().some(function (l) { return l.code === code; }); }
  function cartCode(st) { return O[st.pick].plain ? st.design.code + '-' + s.key : st.design.code; }
  function addPack(trigger, quiet) {
    var names = [];
    s.steps.slice().reverse().forEach(function (st) {
      if (inCart(cartCode(st))) return;
      var d = JSON.parse(JSON.stringify(st.design));
      d.code = cartCode(st);
      if (FIXED) d.pack = { key: s.key, id: s.pack, name: PACK.name, price: K.PACKS[s.pack].price };
      document.dispatchEvent(new CustomEvent('honors:add-to-cart', { cancelable: true, detail: { design: d, qty: s.players, trigger: trigger } }));
    });
    if (quiet) return;
    markAdded();
    s.steps.forEach(function (st) { names.push(C.countOf(s.players, K.lineOf(st)) + (K.ballPick(st) ? ' golf balls' : '')); });
    var msg = document.querySelector('[data-drawer-msg]');
    if (msg) msg.textContent = PACK.name + ' is in your cart: ' + (names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]) + '.';
  }
  function markAdded() { var b = view.querySelector('[data-pk-add]'); if (b) { b.disabled = true; b.textContent = 'In your cart'; } }

  // ---- Draw the current step ----
  function render() {
    el.frame.hidden = cur.kind !== 'design';
    if (cur.kind !== 'design') { var old = el.frame.querySelector('iframe'); if (old) old.remove(); }
    view.hidden = cur.kind === 'design';
    view.innerHTML = '';
    if (cur.kind === 'logo') logo();
    else if (cur.kind === 'products') products();
    else if (cur.kind === 'choose') choose(cur.i);
    else if (cur.kind === 'design') design(cur.i);
    else summary();
    drawRail();
    document.title = (cur.kind === 'summary' ? 'Your pack' : 'Build your pack') + ': ' + PACK.name + ' | Honors Golf Supply';
  }
  // The summary's Edit design (and its pictures) go back to that product's designer; its Next then returns here.
  view.addEventListener('click', function (e) {
    var b = cur.kind === 'summary' && e.target.closest('[data-edit]'); if (!b) return;
    e.preventDefault(); go({ kind: 'design', i: Number(b.dataset.edit), edit: true });
  });
  // The left column and the frame fill the window under the header.
  function fit() { var h = document.querySelector('header'); el.shell.style.setProperty('--hdr', (h ? h.offsetHeight : 80) + 'px'); }
  fit(); window.addEventListener('resize', fit);
  go(cur);
})();

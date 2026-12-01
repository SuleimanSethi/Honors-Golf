// The bare test panel (UI-17 core). Not a design and not shown to the owner as one: it proves that the public interface
// (window.HonorsAgent, agent.js's contract) is enough to run the three journeys end to end. It uses nothing else.
// Collapsed to one small button at the bottom right until a journey runs; a concept switches it off with
// HonorsAgent.register(); ?agent-panel=off hides it, ?agent-panel=open opens it.
(function () {
  'use strict';
  var I = window.__HonorsAgentCore; if (!I) return;
  var A = window.HonorsAgent, root = null, wanted = true, opened = false;

  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function fmtRect(r) { return r ? Math.round(r.viewport.x) + ',' + Math.round(r.viewport.y) + ' ' + Math.round(r.viewport.w) + '×' + Math.round(r.viewport.h) + ' (page y ' + Math.round(r.page.y) + ')' : ''; }

  function build() {
    if (root || !wanted || A.state().concept) return;
    root = el('div', 'hag');
    root.setAttribute('data-agent-ui', ''); root.setAttribute('data-agent-panel', '');
    root.innerHTML =
      '<button type="button" class="hag-toggle" data-hag-toggle aria-expanded="false">Agent (test panel)</button>' +
      '<section class="hag-body" data-hag-body hidden aria-label="Agent test panel">' +
        '<div class="hag-head"><strong>Agent core: test panel</strong><button type="button" data-hag-close aria-label="Close">×</button></div>' +
        '<p class="hag-progress" data-hag-progress>Idle</p>' +
        '<p class="hag-acting" data-hag-acting></p>' +
        '<div class="hag-row"><button type="button" data-hag-take>Take back control</button><button type="button" data-hag-resume>Resume</button><button type="button" data-hag-stop>Stop</button>' +
          '<select data-hag-speed aria-label="Speed"><option value="human">Human pace</option><option value="fast">Fast</option></select></div>' +
        '<div class="hag-row"><button type="button" data-hag-start="pack">Event pack</button><button type="button" data-hag-start="hat">Navy hats</button><button type="button" data-hag-start="logo">Logo help</button><button type="button" data-hag-reset>Reset</button></div>' +
        '<ol class="hag-log" data-hag-log></ol>' +
        '<form class="hag-form" data-hag-form><input type="text" data-hag-text aria-label="Type to the agent" placeholder="Type to the agent" autocomplete="off"><button type="submit">Send</button></form>' +
        '<label class="hag-file">Logo: <input type="file" data-hag-file accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"></label>' +
      '</section>';
    document.body.appendChild(root);
    var q = function (s) { return root.querySelector(s); };
    q('[data-hag-toggle]').addEventListener('click', function () { open(q('[data-hag-body]').hidden); });
    q('[data-hag-close]').addEventListener('click', function () { open(false); });
    q('[data-hag-take]').addEventListener('click', function () { A.takeControl(); });
    q('[data-hag-resume]').addEventListener('click', function () { A.handBack(); });
    q('[data-hag-stop]').addEventListener('click', function () { A.stop(); });
    q('[data-hag-reset]').addEventListener('click', function () { A.reset(); q('[data-hag-log]').innerHTML = ''; });
    var speed = q('[data-hag-speed]'); speed.value = A.state().speed === 'fast' ? 'fast' : 'human';
    speed.addEventListener('change', function () { A.setSpeed(speed.value); });
    root.querySelectorAll('[data-hag-start]').forEach(function (b) { b.addEventListener('click', function () { A.start(b.getAttribute('data-hag-start')); }); });
    q('[data-hag-form]').addEventListener('submit', function (e) { e.preventDefault(); var t = q('[data-hag-text]'); A.say(t.value); t.value = ''; });
    q('[data-hag-file]').addEventListener('change', function (e) { var f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) A.dropLogo(f); });
    root.addEventListener('dragover', function (e) { e.preventDefault(); });
    root.addEventListener('drop', function (e) { e.preventDefault(); var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) A.dropLogo(f); });
    // Above a designer's bottom bar (price, Add to cart).
    var bar = document.querySelector('.bar');
    function place() { if (!root) return; var h = bar && getComputedStyle(bar).position === 'fixed' && getComputedStyle(bar).display !== 'none' ? Math.round(bar.getBoundingClientRect().height) : 0; root.style.bottom = (h ? h + 12 : 12) + 'px'; }
    place(); window.addEventListener('resize', place);
    A.transcript().forEach(function (x) { draw(x.type, x); });
    status();
  }
  function open(on) {
    if (!root) return;
    opened = !!on;
    root.querySelector('[data-hag-body]').hidden = !on;
    root.querySelector('[data-hag-toggle]').hidden = !!on;
    root.querySelector('[data-hag-toggle]').setAttribute('aria-expanded', String(!!on));
    if (on) scroll();
  }
  function scroll() { var lg = root && root.querySelector('[data-hag-log]'); if (lg) lg.scrollTop = lg.scrollHeight; }

  // ---- One entry in the log, from an event or the transcript ----
  function draw(type, e) {
    if (!root) return;
    var log = root.querySelector('[data-hag-log]'), li;
    if (type === 'say') {
      li = el('li', 'hag-say'); li.appendChild(el('b', null, 'Agent: ')); li.appendChild(document.createTextNode(e.text));
      if (e.source) { var a = el('a', null, ' (from ' + e.source.label + ')'); a.href = e.source.href; li.appendChild(a); }
    } else if (type === 'buyer') {
      li = el('li', 'hag-buyer'); li.appendChild(el('b', null, 'You: ')); li.appendChild(document.createTextNode(e.text));
    } else if (type === 'card') {
      li = el('li', 'hag-card'); li.setAttribute('data-hag-card', e.card.type); li.appendChild(el('b', null, e.card.title || e.card.type)); li.appendChild(cardBody(e.card));
    } else if (type === 'ask') {
      var old = log.querySelector('[data-hag-ask="' + e.id + '"]'); if (old) old.remove();
      li = el('li', 'hag-ask'); li.setAttribute('data-hag-ask', e.id); li.setAttribute('data-hag-key', e.key);
      li.appendChild(el('b', null, e.question));
      var row = el('div', 'hag-choices'), pending = A.state().ask && A.state().ask.id === e.id;
      (e.choices || []).forEach(function (ch) {
        var b = el('button', null, ch.label); b.type = 'button'; b.setAttribute('data-hag-choice', ch.id); b.disabled = !pending;
        b.addEventListener('click', function () { A.answer(ch.id); });
        row.appendChild(b);
      });
      if (e.kind === 'file') row.appendChild(el('span', 'hag-hint', ' or use the Logo field below'));
      li.appendChild(row);
    } else if (type === 'answered') {
      var q = log.querySelector('[data-hag-ask="' + e.id + '"]');
      if (q) q.querySelectorAll('button').forEach(function (b) { b.disabled = true; if (b.getAttribute('data-hag-choice') === String(e.choice)) b.className = 'is-chosen'; });
      return;
    } else if (type === 'handoff') {
      li = el('li', 'hag-say'); li.appendChild(el('b', null, 'Sent to Chuck: ')); li.appendChild(document.createTextNode(e.summary.what + ' (' + e.summary.qty + '), by ' + e.summary.by));
    } else return;
    log.appendChild(li); scroll();
  }
  // Cards as plain lists.
  function rows(pairs) { var ul = el('ul'); pairs.forEach(function (p) { var x = el('li'); x.textContent = p[0] + (p[1] !== undefined && p[1] !== '' ? ': ' + p[1] : ''); ul.appendChild(x); }); return ul; }
  function m(n) { return A.facts.money(n); }
  function img(src, size) { var i = el('img'); i.src = src; i.alt = ''; i.width = size; i.height = size; return i; }
  function cardBody(card) {
    var d = card.data || {};
    switch (card.type) {
      case 'event': return rows([['Players', d.players], ['Date', d.date ? d.date.words : 'not given'], ['Budget', d.budget ? m(d.budget) + ' a player' : 'not given']]);
      case 'date': return rows([['Date', d.words], ['Clear of the ' + d.lead + ' lead time', d.ok ? 'yes' : 'no'], ['Earliest', d.earliest.words]]);
      case 'packs': return rows(d.packs.map(function (p) {
        return [p.name + (p.fits ? ' (fits)' : p.nextUp ? ' (next one up' + (p.adds.length ? ', adds ' + p.adds.join(', ') : '') + ')' : ''),
          m(p.each) + ' a player (first picks ' + m(p.defaultEach) + '); ' + p.products.map(function (x) { return x.name + ' ' + x.priceText; }).join(' + ') +
          '; ' + m(p.total) + (p.discount ? ', ' + p.discount.pct + '% off = ' + m(p.final) : '')];
      }));
      case 'total': return rows([['Price per player', m(d.each)], ['Players', d.players], ['Subtotal', m(d.total)], ['Order discount', d.discount ? d.discount.pct + '%, ' + m(d.discount.off) + ' off' : 'none'], ['Total', m(d.final)]]);
      case 'pack-summary': return rows(d.lines.map(function (l) { return [l.name, l.detail + ', ' + l.total]; }).concat([['Per player', d.each], ['Subtotal', d.subtotal], ['Discount', d.discount ? d.discount.label + ' ' + d.discount.off : 'none'], ['Total', d.total]]));
      case 'hats': return rows(d.hats.map(function (h) { return [h.name, h.colorway.num + ' ' + h.colorway.name + ', ' + h.priceText]; }));
      case 'design': return rows(d.details);
      case 'cart-question': return rows([['What', d.what], ['How many', d.qty], ['Total', d.total]]);
      case 'handoff': return rows([['Who', d.who], ['What', d.what], ['How many', d.qty], ['By when', d.by]]);
      case 'logo-read': return rows([['Size', d.width + ' × ' + d.height + ' ' + d.format], ['Shape', d.shape], ['Background', d.background], ['Colors', d.colors.map(function (c) { return c.name + ' ' + c.share + '%'; }).join(', ')]]);
      case 'logo-compare': {
        var w = el('div', 'hag-pics'), a = el('figure'), b = el('figure');
        a.appendChild(img(d.original.data, 64)); a.appendChild(el('figcaption', null, 'Original'));
        b.appendChild(img(d.cleaned.data, 64)); b.appendChild(el('figcaption', null, 'Cleaned'));
        w.appendChild(a); w.appendChild(b); return w;
      }
      case 'logo-products': {
        var g = el('div', 'hag-pics');
        d.products.forEach(function (p) {
          var f = el('figure', 'hag-mock'), box = el('span', 'hag-mock-img');
          box.appendChild(img(p.img, 72));
          var lg = img(d.logo.data, 10); lg.className = 'hag-mock-logo';
          lg.style.left = p.box.x + '%'; lg.style.top = p.box.y + '%'; lg.style.width = p.box.w + '%'; lg.style.height = p.box.h + '%';
          box.appendChild(lg); f.appendChild(box); f.appendChild(el('figcaption', null, p.name)); g.appendChild(f);
        });
        return g;
      }
      default: return el('pre', null, JSON.stringify(d).slice(0, 400));
    }
  }

  function status() {
    if (!root) return;
    var s = A.state(), p = root.querySelector('[data-hag-progress]');
    p.textContent = (s.journey ? s.journey.name + ': step ' + s.journey.step + ' of ' + s.journey.of + (s.journey.label ? ', ' + s.journey.label : '') + '. ' : '') + 'Status: ' + s.status + (s.control === 'buyer' ? ' (you’re driving)' : '');
    root.querySelector('[data-hag-take]').disabled = s.status !== 'running';
    root.querySelector('[data-hag-resume]').disabled = s.status !== 'paused';
    root.querySelector('[data-hag-stop]').disabled = !s.journey;
    root.setAttribute('data-status', s.status);
  }

  ['say', 'buyer', 'card', 'ask', 'answered', 'handoff'].forEach(function (t) { A.on(t, function (e) { draw(t, e); if (root && (t === 'ask' || t === 'card')) open(true); }); });
  A.on('progress', function (e) { if (!root) return; root.querySelector('[data-hag-progress]').textContent = e.name + ': step ' + e.step + ' of ' + e.of + (e.label ? ', ' + e.label : '') + '. Status: ' + A.state().status; });
  ['status', 'control', 'journey'].forEach(function (t) { A.on(t, function () { status(); }); });
  A.on('journey', function (e) { if (e.phase === 'start' && root) open(true); });
  A.on('act', function (e) { if (!root) return; root.querySelector('[data-hag-acting]').textContent = e.phase === 'before' ? 'Acting: ' + e.action + ' “' + e.label + '” at ' + fmtRect(e.rect) + (e.target.frame ? ' (in the frame)' : '') : ''; });

  I.panel = {
    on: function () { return !!root; },
    show: function (on) { wanted = !!on; if (!on && root) { root.remove(); root = null; } else if (on) { build(); } },
    boot: function (q, link) {
      if (q === 'off') wanted = false;
      build();
      var s = A.state();
      if (q === 'open' || link || (s.journey && s.status !== 'idle')) open(true);
    }
  };
})();

// The agent's page drivers (UI-17 core). They act on the real pages through the pages' own controls (labels, data-*
// attributes, roles, text), never through new hooks: the packs page (pack.html: the logo, each product's chooser, the
// designer in its frame, Next, the summary, Add the pack to the cart), the hat page (decoration, logo), and the golf
// ball, tumbler, water bottle, towel and caddy kit designers (the logo at least). Every action is reported before and
// after with the element it acts on and where it is on screen (agent.js, event `act`).
(function () {
  'use strict';
  var I = window.__HonorsAgentCore; if (!I) return;
  var seq = 0;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function text(sel, root) { var n = typeof sel === 'string' ? $(sel, root) : sel; return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function pageName() { return location.pathname.split('/').pop() || 'index.html'; }
  function pageOf(href) { var p = new URL(href, location.href).pathname.split('/').pop(); return p || 'index.html'; }
  var DESIGNERS = { 'index.html': 'ball', 'hat.html': 'hat', 'accessory.html': 'tumbler', 'towel.html': 'towel', 'caddy.html': 'caddy-kit', 'apparel.html': 'polo' };
  function page() {
    var n = pageName(), q = new URLSearchParams(location.search), kind = { 'home.html': 'home', 'shop.html': 'shop', 'packs.html': 'packs', 'pack.html': 'pack', 'cart.html': 'cart' }[n] || (DESIGNERS[n] ? 'designer' : 'other');
    var product = DESIGNERS[n] || null;
    if (product === 'tumbler' && /bottle/.test(q.get('brand') || '')) product = 'bottle';
    if (product === 'towel' && q.get('towel') === 'caddy') product = 'caddy-towel';
    return { name: n, kind: kind, product: product, style: n === 'hat.html' ? (q.get('style') || 'the-origin') : null };
  }

  // ---- Where an element is: viewport and page rectangles in the top window, frames included ----
  function rect(el) {
    if (!el || !el.getBoundingClientRect) return null;
    var r = el.getBoundingClientRect(), x = r.left, y = r.top, win = el.ownerDocument.defaultView;
    while (win && win !== window.top && win.frameElement) {
      var fe = win.frameElement, fr = fe.getBoundingClientRect();
      x += fr.left + fe.clientLeft; y += fr.top + fe.clientTop; win = win.parent;
    }
    var R = function (n) { return Math.round(n * 10) / 10; };
    return { viewport: { x: R(x), y: R(y), w: R(r.width), h: R(r.height) }, page: { x: R(x + window.scrollX), y: R(y + window.scrollY), w: R(r.width), h: R(r.height) } };
  }
  function inFrame(el) { return !!el && el.ownerDocument !== document; }
  function describe(el) {
    if (!el) return '';
    var lab = el.getAttribute && (el.getAttribute('aria-label') || (el.id && el.ownerDocument.querySelector('label[for="' + el.id + '"]') ? text('label[for="' + el.id + '"]', el.ownerDocument) : ''));
    return (lab || text(el) || el.tagName.toLowerCase() + (el.id ? '#' + el.id : '')).slice(0, 80);
  }
  function inView(el) {
    var r = rect(el); if (!r) return true;
    var v = r.viewport, H = window.innerHeight - fixedBar(), W = window.innerWidth;
    if (inFrame(el)) { var fw = el.ownerDocument.defaultView, fr = el.getBoundingClientRect(); if (fr.top < 0 || fr.bottom > fw.innerHeight) return false; }
    return v.y >= 0 && v.y + Math.min(v.h, H * 0.8) <= H && v.x >= 0 && v.x + Math.min(v.w, W) <= W;
  }
  // A designer page's fixed bottom bar (the total, Add to cart), or the packs page's sticky one (Next), covers what
  // scrolls under it: not "in view" there.
  function fixedBar() {
    var h = 0;
    $$('body > .bar, .pkf-bar').forEach(function (bar) {
      var p = getComputedStyle(bar).position, r = bar.getBoundingClientRect();
      if ((p === 'fixed' || p === 'sticky') && r.height && r.bottom >= window.innerHeight - 2) h = Math.max(h, window.innerHeight - r.top);
    });
    return h;
  }
  function waitFor(fn, ms, c) {
    var end = Date.now() + (ms || 8000);
    return new Promise(function (res, rej) {
      (function poll() {
        if (c && !c.alive()) return rej(I.CANCEL);
        var v; try { v = fn(); } catch (e) { v = null; }
        if (v) return res(v);
        if (Date.now() > end) { var err = new Error('timed out'); err.agentMessage = 'This page didn’t get ready in time, so I’ve stopped here. The page is yours.'; return rej(err); }
        setTimeout(poll, 60);
      })();
    });
  }

  // ---- One action: scrolled into view, reported, done, reported again ----
  function act(c, o) {
    var target = o.show || o.el;
    if (!target) return Promise.reject(Object.assign(new Error('nothing to act on: ' + o.label), { agentMessage: 'I couldn’t find “' + (o.label || 'that') + '” on this page, so I’ve stopped here. The page is yours.' }));
    var p = c.pace(), id = 'act-' + (++seq);
    return c.gate().then(function () {
      if (inView(target)) return null;
      target.scrollIntoView({ block: 'center', inline: 'nearest', behavior: p.scroll ? 'smooth' : 'auto' });
      return c.sleep(p.scroll);
    }).then(function () {
      c.check();
      var r = rect(target), e = { id: id, phase: 'before', action: o.action, label: o.label || describe(target), target: { el: target, frame: inFrame(target), description: describe(target) }, rect: r };
      I.setActing({ action: o.action, label: e.label, rect: r });
      return I.emitWait('act', e).then(function () { return c.sleep(o.action === 'show' ? 0 : p.act); }).then(function () {
        c.check();
        return o.run ? o.run() : null;
      }).then(function (res) {
        return c.sleep(o.action === 'show' ? p.show : Math.max(80, p.act / 2)).then(function () { return res; });
      }).then(function (res) {
        I.emit('act', { id: id, phase: 'after', action: o.action, label: e.label, target: e.target, rect: rect(target) });
        I.setActing(null);
        return res;
      }, function (err) { I.setActing(null); throw err; });
    });
  }
  function click(c, el, label) { return act(c, { el: el, action: 'click', label: label, run: function () { el.click(); } }); }
  function show(c, el, label) { return act(c, { el: el, action: 'show', label: label }); }
  function type(c, el, value, label) {
    return act(c, { el: el, action: 'type', label: label, run: function () {
      var W = el.ownerDocument.defaultView;
      el.value = value;
      el.dispatchEvent(new W.Event('input', { bubbles: true }));
      el.dispatchEvent(new W.Event('change', { bubbles: true }));
      el.dispatchEvent(new W.Event('blur'));
    } });
  }
  // A file through the page's own upload field (as a buyer's pick), made in the field's own window.
  function upload(c, input, file, label, showEl) {
    return act(c, { el: input, show: showEl || input, action: 'upload', label: label, run: function () {
      var W = input.ownerDocument.defaultView, f = new W.File([file], file.name, { type: file.type }), dt = new W.DataTransfer();
      dt.items.add(f); input.files = dt.files;
      input.dispatchEvent(new W.Event('change', { bubbles: true }));
    } });
  }
  function labelFor(input) { return input && $('label[for="' + input.id + '"]', input.ownerDocument); }

  // ---- The designers (designer.js pages: golf ball, hat, tumbler, water bottle, towel, caddy kit) ----
  var designer = {
    stage: function (doc) { return $('[data-hat-stage]', doc) || $('.studio', doc) || $('main', doc); },
    // The Logo tab, then the buyer's logo through the page's upload field (the sample stays if there is none).
    logoOn: function (c, doc) {
      doc = doc || document;
      var tab = $('[data-tab="logo"]', doc), lg = I.logo.get();
      return Promise.resolve().then(function () {
        if (tab && tab.getAttribute('aria-pressed') !== 'true') return click(c, tab, 'Logo');
      }).then(function () {
        if (!lg || text('#file-name', doc) === lg.name) return;
        var input = $('#logo-file', doc);
        if (!input) return;
        return upload(c, input, I.logo.file(lg), 'Your logo, ' + lg.name, labelFor(input) || input).then(function () {
          return waitFor(function () { return text('#file-name', doc) === lg.name; }, 8000, c);
        });
      });
    },
    read: function (doc) {
      doc = doc || document;
      return { name: text('main h1', doc) || text('h1', doc), qty: text('#qty', doc), total: text('#total', doc), each: text('[data-out="qty-summary"]', doc), logo: text('#file-name', doc) };
    },
    add: function (c, doc) {
      doc = doc || document;
      var btn = $('#add-to-cart', doc), C = window.HonorsCart, before = C ? C.count() : 0;
      return click(c, btn, 'Add to cart').then(function () {
        return waitFor(function () { return C && C.count() > before; }, 6000, c);
      }).then(function () { return C.lines()[0]; });
    }
  };

  // ---- The hat page: the front's decoration, read from the page's own chips (D-140, D-144) ----
  var hat = {
    choices: function (doc) {
      return $$('[data-deco]', doc || document).map(function (b) {
        return { id: b.dataset.deco === 'patch' ? 'patch-' + (b.dataset.material || 'fabric') : b.dataset.deco, label: text('.chip-title', b) || text(b), note: text('.chip-name', b), el: b };
      });
    },
    setDeco: function (c, id, doc) {
      var ch = hat.choices(doc).filter(function (x) { return x.id === id; })[0];
      if (!ch) return Promise.reject(new Error('no decoration ' + id));
      if (ch.el.getAttribute('aria-pressed') === 'true') return show(c, ch.el, ch.label);
      return click(c, ch.el, ch.label).then(function () { return waitFor(function () { return ch.el.getAttribute('aria-pressed') === 'true'; }, 4000, c); });
    },
    read: function (doc) {
      doc = doc || document;
      var on = hat.choices(doc).filter(function (x) { return x.el.getAttribute('aria-pressed') === 'true'; })[0];
      return { name: text('h1[data-style-name]', doc), colorway: text('#colorway-name', doc), deco: on ? on.label : '', logo: text('#file-name', doc), qty: text('#qty', doc), total: text('#total', doc) };
    }
  };

  // ---- The packs page (pack.html, D-230): the steps are ?step=0 (logo), c<n> (chooser), d<n> (designer), done ----
  function K() { return window.HonorsPack; }
  function screen() { return new URLSearchParams(location.search).get('step') || '0'; }
  var pack = {
    screen: screen,
    logoStep: function (c) {
      return waitFor(function () { return $('[data-pkf-next]') && (screen() !== '0' || $('#pk-logo-file')); }, 8000, c).then(function () {
        if (screen() !== '0') return;
        var lg = I.logo.get(), players = String(c.vars.players || '');
        return c.say(lg ? 'First your logo: added once here, it goes on every product in the pack.' : 'First the logo. I’m using the sample Pinecrest logo the designers show; give me yours any time and I’ll put it on.', { once: 'pack-logo' }).then(function () {
          if (!lg || text('[data-pk-logo-file]') === lg.name) return;
          var input = $('#pk-logo-file');
          return upload(c, input, I.logo.file(lg), 'Your logo, ' + lg.name, labelFor(input)).then(function () {
            return waitFor(function () { return text('[data-pk-logo-file]') === lg.name; }, 8000, c);
          });
        }).then(function () {
          var input = $('#pk-players');
          if (input && players && input.value !== players) return type(c, input, players, 'Players: ' + players);
        }).then(function () {
          return show(c, $('[data-pk-logo-art]') || $('.pk-logo-stage'), 'Your logo, for every product');
        }).then(function () {
          var next = $('[data-pkf-next]');
          return click(c, next, text(next));
        }).then(function () { return waitFor(function () { return screen() !== '0'; }, 6000, c); });
      });
    },
    // Every product: its chooser set to the pick, then its designer with the logo on, then Next; to the summary.
    walk: function (c) {
      var guard = 0;
      function next() {
        if (++guard > 40) throw new Error('the pack page didn’t move on');
        var k = screen();
        if (k === 'done') return null;
        if (k === '0') return pack.logoStep(c).then(next);
        var m = /^([cd])(\d+)/.exec(k);
        if (!m) throw new Error('unknown pack step ' + k);
        var i = +m[2] - 1, s = K().read(), st = s && s.steps[i];
        if (!st) throw new Error('no pack step ' + k);
        c.progress(st.name + ' (' + (i + 1) + ' of ' + s.steps.length + ')');
        return (m[1] === 'c' ? pack.choose(c, i, st) : pack.design(c, i, st)).then(next);
      }
      return Promise.resolve().then(next);
    },
    choose: function (c, i, st) {
      var want = (c.vars.picks || {})[st.id] || st.pick, o = K().OPTIONS[want], key = 'c' + (i + 1);
      return waitFor(function () { return $('[data-opt="' + want + '"]'); }, 6000, c).then(function (btn) {
        return c.say('For the ' + st.noun + ': ' + o.name + ', ' + I.facts.priceText(o.line) + '.', { once: 'pick-' + i }).then(function () {
          return btn.getAttribute('aria-checked') === 'true' ? show(c, btn, o.name) : click(c, btn, o.name);
        });
      }).then(function () {
        var nx = $('[data-pkf-next]');
        return click(c, nx, text(nx));
      }).then(function () { return waitFor(function () { return screen() !== key; }, 6000, c); });
    },
    frame: function (c) {
      return waitFor(function () {
        var fr = $('.pkf-iframe'), box = $('[data-pkf-frame]');
        if (!fr || !box || box.classList.contains('is-loading')) return null;
        var d = fr.contentDocument;
        return d && d.readyState === 'complete' && d.getElementById('add-to-cart') ? fr : null;
      }, 20000, c);
    },
    design: function (c, i, st) {
      var key = 'd' + (i + 1), o = K().OPTIONS[st.pick], isHat = o.line.product === 'hat', f, d;
      return pack.frame(c).then(function (fr) {
        f = fr; d = fr.contentDocument; I.watch(fr.contentWindow);
        var s = K().read(), want = s && s.logo ? s.logo.name : null;
        // The pack's logo is put on by the page itself (pack-flow.js); give it a moment.
        if (want) return waitFor(function () { return text('#file-name', d) === want; }, 6000, c).catch(function (e) { if (e === I.CANCEL) throw e; });
      }).then(function () {
        if (!isHat) return;
        var choices = hat.choices(d).map(function (x) { return { id: x.id, label: x.label }; });
        return c.ask('packDeco:' + (i + 1), 'The hat’s front: a patch or embroidery?', choices).then(function (id) { return hat.setDeco(c, id, d); });
      }).then(function () {
        return designer.logoOn(c, d);
      }).then(function () {
        return c.say('Here’s the ' + o.name + ' with your logo on it.', { once: 'shown-' + i });
      }).then(function () {
        return show(c, designer.stage(d), o.name + ' with your logo');
      }).then(function () {
        var btn = d.getElementById('add-to-cart');
        return click(c, btn, text(btn));
      }).then(function () { return waitFor(function () { return screen() !== key; }, 12000, c); });
    },
    // The summary as the page shows it.
    read: function () {
      var s = K().read(), off = $('[data-pk-off-row]');
      return { pack: s.pack, name: K().PACKS[s.pack].name, players: s.players,
        lines: $$('.pk-line').map(function (li) { return { name: text('.line-name', li), detail: text('.line-unit', li), total: text('.line-total', li) }; }),
        each: text('[data-pk-each]'), subtotal: text('[data-pk-sub]'),
        discount: off && !off.hidden ? { label: text('[data-pk-off-label]'), off: text('[data-pk-off]') } : null, total: text('[data-pk-total]') };
    },
    summary: function (c) {
      return waitFor(function () { return screen() === 'done' && text('[data-pk-total]'); }, 8000, c).then(function () {
        var r = pack.read();
        return show(c, $('.pk-summary') || $('[data-pk-total]'), 'Your pack’s total').then(function () {
          return c.card('pack-summary', r.name + ' for ' + r.players + ' players', r, { once: 'summary' });
        }).then(function () {
          return c.say('Your pack is ready: ' + r.each + ' a player, ' + r.total + ' for ' + r.players + ' players' + (r.discount ? ', after the ' + r.discount.label.replace(/^Order discount \((.*)\)$/, '$1') + ' order discount' : '') + '.', { once: 'summary-say' });
        }).then(function () { return r; });
      });
    },
    add: function (c) {
      var btn = $('[data-pk-add]'), C = window.HonorsCart, before = C.count();
      return click(c, btn, 'Add the pack to the cart').then(function () {
        return waitFor(function () { return C.count() > before || text(btn) === 'In your cart'; }, 6000, c);
      }).then(function () { return C.count() - before; });
    }
  };

  // ---- The home page's Try your logo (UI-28): the logo through its own upload field ----
  var home = {
    tryLogo: function (c) {
      var input = $('#try-file'), lg = I.logo.get();
      if (!input || !lg) return Promise.resolve(false);
      return upload(c, input, I.logo.file(lg), 'Try your logo', labelFor(input)).then(function () {
        return show(c, $('.try-grid') || input, 'Your logo on a hat, a golf ball and a polo');
      }).then(function () { return true; });
    }
  };

  I.drivers = { $: $, $$: $$, text: text, page: page, pageName: pageName, pageOf: pageOf, rect: rect, describe: describe, waitFor: waitFor,
    act: act, click: click, show: show, type: type, upload: upload, designer: designer, hat: hat, pack: pack, home: home };
})();

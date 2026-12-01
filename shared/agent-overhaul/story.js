// The play-through (step 1 of the overhaul, design section 6): one buyer's visit, scripted, on the real pages. The
// charity scramble, with the photo moment from "like last year's hat". It is a journey defined on the core
// (HonorsAgent.define), so it acts through the pages' own controls, pauses when the buyer clicks, and keeps its place
// across page loads. Every line Honors says has a stable id (LINES below; lines.json lists them for recording).
// Facts come from the store's own scripts through the core's facts layer: prices (cart.js), the packs
// (pack-flow.js), the hat's colorways (hat-colorways.js), the order discount and the lead time (cart.js).
(function () {
  'use strict';
  var O = window.HonorsOverhaul; if (!O) return;
  var api = null, F = null;
  function S() { return O.store.get(); }
  function save() { O.store.save(); }
  function k() { return O.k(); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function text(n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function here() { return location.pathname.split('/').pop() || 'index.html'; }
  var PAGES = new URL('../../a-clean/', O.base).href;
  var EVENT_DATE = '2027-05-15';
  var LOGO_SVG = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-70 -70 140 140"><rect x="-70" y="-70" width="140" height="140" fill="#fff"/><circle r="64" fill="none" stroke="#1F2E55" stroke-width="6"/><polygon points="0,-50 20,-18 11,-18 27,6 -27,6 -11,-18 -20,-18" fill="#1F2E55"/><rect x="-5" y="6" width="10" height="11" fill="#1F2E55"/></svg>');
  var PHOTO = { src: PAGES + 'img/hat-axis-010.webp', name: 'last-years-hat.jpg', alt: 'Last year’s hat: a plain seafoam six-panel cap' };
  var BUYER = { name: 'Alex Morgan', email: 'alex@example.com' };

  // ---- Every line Honors says: id -> [scene, text]. {x} is filled from the store's facts when it's said. ----
  var LINES = {
    'nudge-home': [1, 'Planning something for an event? I’m here if you’d like a hand.'],
    'nudge-hat': [2, 'Designing for an event? I can build it with you.'],
    's4-heard': [4, 'A charity scramble at Pebble Beach in May, for 120 players, in ocean colours. I have your logo.'],
    's4-day': [4, 'Which day in May?'],
    's4-noted': [4, 'Saturday, May 15. I’ll keep all of this to hand, so you’re never asked twice.'],
    's5-ask': [5, 'What would you like for the field?'],
    's5-other': [5, 'In this try-out I build the hat and the towel; the packs come with the real conversation.'],
    's5-fit': [5, 'The Origin and the MagnaTowel come to {each} a player, inside your $45. We’ll start with the hat.'],
    's6-intro': [6, 'I’ll build it one change at a time. Click anything to take over.'],
    's6-colorway': [6, 'Navy with a white rope, for deep water and surf.'],
    's6-deco': [6, 'A fabric patch on the front, soft and flat.'],
    's6-logo': [6, 'Your logo goes on the patch.'],
    's6-patch': [6, 'Khaki on the patch, to pick up the sand.'],
    's7-blue': [7, 'The powder blue, then. Lighter, like the shallows.'],
    's7-blue-pointed': [7, 'That one, then.'],
    's7-edge': [7, 'A navy edge, for the deep water.'],
    's7-next': [7, 'Next, 120 hats, one for every player.'],
    'follow-white': [7, 'White it is. Carry on from here?'],
    's7-keep': [7, 'Your white stays. Now the 120 hats.'],
    's7-undo': [7, 'If that isn’t right, Undo puts it back.'],
    's7-list': [7, 'Every change I’ve made is in this list, so you can go back to any of them.'],
    's8-see': [8, 'A seafoam six-panel cap, with a plain front.'],
    's8-closest': [8, 'The Origin doesn’t come in seafoam. Our closest is 008, powder blue with a white rope.'],
    's8-differs': [8, 'Ours is a little bluer, and The Origin has five panels and a rope.'],
    's8-offer': [8, 'For the exact seafoam, I can fill in a Request a product form for you to send.'],
    's8-skip': [8, 'Then we’ll keep the powder blue.'],
    's8-open': [8, 'Opening Request a product.'],
    's8-filled': [8, 'I’ve filled it in from what you’ve told me. Add your name and email, then send it.'],
    's8-sent': [8, 'Sent. Back to your hat.'],
    's8-back': [8, 'Your hat, as we left it.'],
    's9-happy': [9, 'Happy with the hat?'],
    's9-notyet': [9, 'Take your time. Change anything, then tell me when it’s right.'],
    's9-save': [9, 'I’ll save it, so it’s ready for your cart.'],
    's9-towel': [9, 'Now the towel.'],
    's9-logo': [9, 'The same logo goes on.'],
    's9-colour': [9, 'Blue camo, to carry the blue of the hat.'],
    's9-qty': [9, '120 towels, one for every player.'],
    's9-saved': [9, 'Saved as well.'],
    's10-brief': [10, 'Here’s your event as you’ve told me. It comes with you to every page.'],
    's11-ask': [11, 'Want something to send whoever signs off?'],
    's11-open': [11, 'Making your proposal.'],
    's11-here': [11, 'Here it is: a link to forward, and a PDF to download.'],
    's11-later': [11, 'Any time. It’s one click from here.'],
    's12-ask': [12, 'Shall I put both in your cart? Nothing is paid until you check out.'],
    's12-hats': [12, 'The hats first, from their page.'],
    's12-towels': [12, 'Now the towels.'],
    's12-cart': [12, 'Here’s your cart.'],
    's12-total': [12, 'Your total is {total}, after the {pct}% order discount.'],
    's12-walk-ask': [12, 'Shall I walk you through your order?'],
    's12-w-hat': [12, '120 hats: The Origin in powder blue, with your logo on a khaki patch.'],
    's12-w-towel': [12, '120 MagnaTowels in blue camo, with the same logo.'],
    's12-w-discount': [12, 'Your order is over {from}, so {pct}% comes off the whole order.'],
    's12-w-date': [12, 'Pick the date you need it all by here. Every order takes {lead} from payment, and May 15 is well past that.'],
    's12-w-checkout': [12, 'Check out when you’re ready. I won’t press it for you.'],
    's12-nowalk': [12, 'Of course. I’m here if anything looks unclear.'],
    's13-yes': [13, 'Of course. I’ll open the contact form with your event and designs filled in.'],
    's13-filled': [13, 'Add your name and email, then send it.'],
    's13-sent': [13, 'Sent. Honors replies by email.'],
    'follow-stopped': [0, 'I’ve stopped. Carry on from here?'],
    'follow-scrolled': [0, 'I’ve stopped while you look. Carry on from here?'],
    'follow-yours': [0, 'It’s yours. Say carry on whenever you like.'],
    'off-story': [0, 'In this try-out I can follow the charity scramble; the real conversation comes next.'],
    'off-photo': [0, 'In this try-out I can read one picture: last year’s hat, in the story.'],
    'back-story': [0, 'Whenever you’re ready, I’ll take you back to where we were.'],
    'h-start': [0, 'I’ll light up each step; you click it.'],
    'h-tour-start': [0, 'A short tour of the page, then it’s over to you.'],
    'h-colorway': [0, 'Pick the hat’s colour here.'],
    'h-deco': [0, 'Choose how the front is decorated.'],
    'h-logo': [0, 'Your logo goes here. Upload yours, or keep the sample.'],
    'h-qty': [0, 'Set how many hats you need.'],
    'h-cart': [0, 'When you’re happy, Add to cart. I’ll leave that to you.'],
    'h-tour-end': [0, 'Over to you. I’m here if you need me.']
  };
  var VARS = {};
  function fill(t) { return t.replace(/\{(\w+)\}/g, function (m, x) { return VARS[x] != null ? VARS[x] : m; }); }
  function LINE(id) { return fill((LINES[id] || [0, id])[1]); }
  function money(n) { return F ? F.money(n) : '$' + n; }
  function facts() {
    if (!F) return;
    var hat = F.price({ product: 'hat', style: 'the-origin' }), towel = F.price({ product: 'towel' }), each = hat + towel, total = each * 120, d = F.discount(total);
    VARS.each = money(each); VARS.hat = money(hat); VARS.towel = money(towel);
    VARS.total = money(d ? d.final : total); VARS.pct = d ? d.pct : 0; VARS.from = d ? money(d.from) : '';
    VARS.lead = F.lead().text;
  }

  // ---- The buyer's turns (the story's other half). kind: line, choice, click, photo, form, move, open ----
  var TURNS = {
    't1-go': { kind: 'move', hint: 'the buyer opens a hat. Click Shop, then Hats, or let it play.', button: 'Open the hat page' },
    't2-open': { kind: 'open', hint: 'the buyer opens Honors: the circle in the bottom-right corner.', button: 'Open Honors' },
    't4-event': { kind: 'line', text: 'Charity scramble at Pebble Beach in May, 120 players, ocean colours, here’s our logo.', attach: { src: LOGO_SVG, alt: 'Our logo (the sample Pinecrest logo)' }, hint: 'the buyer’s first line is in the box. Press Send, or the mic.' },
    't4-day': { kind: 'line', text: 'Saturday the 15th.', hint: 'the buyer gives the day. Press Send, or the mic.' },
    't5-after': { kind: 'line', text: 'A hat and a matching towel. About $45 a player.', hint: 'the buyer picks, with a budget. Press Send, or a suggestion.' },
    't7-blue': { kind: 'line', text: 'No, the other blue.', point: '[data-colorway="008"]', hint: 'the buyer says “No, the other blue.” Point at the powder blue too if you like.' },
    't7-click': { kind: 'click', hint: 'click a different colour on the page, as the buyer does. The story picks White.', button: 'Let the buyer click White' },
    't8-photo': { kind: 'photo', text: 'Here’s last year’s hat. Can we get close to it?', photo: PHOTO, hint: 'the buyer shows a photo. Press Send.' },
    't8-offer': { kind: 'choice', answer: 'fill', hint: 'the buyer answers.' },
    't8-form': { kind: 'form', hint: 'add a name and email on the form, then press Send request.', button: 'Fill in and send, as the buyer' },
    't9-happy': { kind: 'choice', answer: 'yes', hint: 'the buyer answers.' },
    't11-ask': { kind: 'choice', answer: 'yes', hint: 'the buyer answers.' },
    't12-ask': { kind: 'choice', answer: 'yes', hint: 'the buyer answers.' },
    't12-walk': { kind: 'choice', answer: 'yes', hint: 'the buyer answers.' },
    't13-talk': { kind: 'line', text: 'Can I talk to someone?', hint: 'the buyer asks for a person. Press Send, or the mic.' },
    't13-form': { kind: 'form', hint: 'add a name and email on the form, then press Send message.', button: 'Fill in and send, as the buyer' },
    'back': { kind: 'choice', answer: 'back', hint: 'back to the story.' },
    'h-next': { kind: 'next', answer: 'next', hint: 'press Next beside the lit-up step.' },
    'h-click': { kind: 'click', hint: 'click the lit-up control.', button: 'Click it, as the buyer' }
  };
  function turnOf(key) { var base = String(key).replace(/:\d+$/, ''); var t = TURNS[base]; if (!t) return null; if (base === 't7-blue') t.via = O.switches.get('point') === 'talk' ? 'spoken' : 'typed'; return t; }
  function norm(s) { return String(s).toLowerCase().replace(/[’']/g, '\'').replace(/[^a-z0-9$ ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function ask(c, key, choices) {
    var t = turnOf(key);
    if (t && (t.kind === 'line' || t.kind === 'photo')) choices = [{ id: 'say', label: t.text, script: true }].concat(choices || []);
    if (t && (t.kind === 'click' || t.kind === 'form' || t.kind === 'move' || t.kind === 'open')) choices = [{ id: 'done', label: 'Done', script: true }];
    return c.ask(key, t ? t.hint : key, choices || [], { kind: t ? t.kind : 'choice' });
  }

  // ---- Saying a line: beside the thing it's about (the "words" switch), once per run ----
  function say(c, id, el) { O.ui.near(el || null); return c.say(LINE(id), { once: id, line: id }); }
  function pause(c, ms) { return c.sleep(ms * k()); }
  function wait(fn, ms, c) {
    var end = Date.now() + (ms || 8000);
    return new Promise(function (res, rej) {
      (function poll() {
        if (c && !c.alive()) return rej({ cancelled: true });
        var v; try { v = fn(); } catch (e) { v = null; }
        if (v) return res(v);
        if (Date.now() > end) return rej(Object.assign(new Error('timed out'), { agentMessage: 'This page didn’t get ready in time, so I’ve stopped here. The page is yours.' }));
        setTimeout(poll, 60);
      })();
    });
  }
  function click(c, el, label) { return c.act({ el: el, action: 'click', label: label, run: function () { el.click(); } }); }
  function show(c, el, label) { return c.act({ el: el, action: 'show', label: label }); }
  function type(c, el, value, label) {
    return c.act({ el: el, action: 'type', label: label, run: function () {
      el.focus(); el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); el.blur();
    } });
  }

  // ---- The products it changes: the hat page and the towel page, through their own controls ----
  function cw(num) { var s = (window.HonorsHatStyles || {})['the-origin']; return s ? s.colorways.filter(function (x) { return x.num === num; })[0] : null; }
  function aria(sel) { var n = $(sel); return n ? n.getAttribute('aria-label') : ''; }
  var HAT = { id: 'hat', page: 'hat.html', pageName: 'hat page', order: ['colorway', 'deco', 'patch', 'edge', 'qty'],
    ready: function () { return $('[data-colorways] [data-colorway]') && $('#qty') && window.HonorsHat; },
    el: { colorway: function (v) { return $('[data-colorway="' + v + '"]'); },
      deco: function (v) { return v === 'embroidery' ? $('[data-deco="embroidery"]') : $('[data-deco="patch"][data-material="' + String(v).replace('patch-', '') + '"]'); },
      patch: function (v) { return $('[data-patch="' + v + '"]'); }, edge: function (v) { return $('[data-edge="' + v + '"]'); },
      qty: function () { return $('#qty') && $('#qty').closest('.stepper'); } },
    read: function () {
      var d = $('[data-deco][aria-pressed="true"]');
      return { colorway: ($('[data-colorway][aria-pressed="true"]') || {}).dataset ? $('[data-colorway][aria-pressed="true"]').dataset.colorway : '',
        deco: d ? (d.dataset.deco === 'patch' ? 'patch-' + (d.dataset.material || 'fabric') : d.dataset.deco) : '',
        patch: d && d.dataset.deco === 'patch' ? (($('[data-patch][aria-pressed="true"]') || {}).dataset || {}).patch || '' : '',
        edge: d && d.dataset.deco === 'patch' ? (($('[data-edge][aria-pressed="true"]') || {}).dataset || {}).edge || '' : '',
        qty: parseInt(text($('#qty')), 10) || 0 };
    },
    name: { colorway: function (v) { var x = cw(v); return x ? x.num + ' ' + x.name : v || 'not picked'; },
      deco: function (v) { return { 'patch-fabric': 'Fabric patch', 'patch-pvc': 'Rubber (PVC) patch', embroidery: 'Embroidered on the hat' }[v] || 'not picked'; },
      patch: function (v) { return aria('[data-patch="' + v + '"]') || v || 'not picked'; }, edge: function (v) { return aria('[data-edge="' + v + '"]') || v || 'not picked'; },
      qty: function (v) { return v + ' hats'; } },
    field: { colorway: 'colour', deco: 'front', patch: 'patch colour', edge: 'edge colour', qty: 'quantity' },
    set: function (field, v) {
      if (field === 'qty') return setQty(v);
      var el = HAT.el[field](v); if (el && el.getAttribute('aria-pressed') !== 'true') el.click();
    }
  };
  var TOWEL = { id: 'towel', page: 'towel.html', pageName: 'towel page', order: ['color', 'qty'],
    ready: function () { return $('.field.colorway [data-color]') && $('#qty') && $('#add-to-cart'); },
    el: { color: function (v) { return $('.field.colorway [data-color="' + v + '"]'); }, qty: function () { return $('#qty') && $('#qty').closest('.stepper'); } },
    read: function () { var s = $('.field.colorway [data-color][aria-pressed="true"]'); return { color: s ? s.dataset.color : '', qty: parseInt(text($('#qty')), 10) || 0 }; },
    name: { color: function (v) { return aria('.field.colorway [data-color="' + v + '"]') || v; }, qty: function (v) { return v + ' towels'; } },
    field: { color: 'colour', qty: 'quantity' },
    set: function (field, v) { if (field === 'qty') return setQty(v); var el = TOWEL.el[field](v); if (el && el.getAttribute('aria-pressed') !== 'true') el.click(); }
  };
  var PRODUCTS = { hat: HAT, towel: TOWEL };
  function setQty(v) {
    var n = 0, cur = function () { return parseInt(text($('#qty')), 10) || 0; };
    while (cur() !== v && n++ < 600) { var b = cur() < v ? $('#qty-inc') : $('#qty-dec'); if (!b) break; b.click(); }
  }
  function current() { return here() === 'hat.html' ? HAT : here() === 'towel.html' ? TOWEL : null; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function owned(P, field) { return !!S().owned[P.id + '.' + field]; }
  // One change by Honors: a short line with its reason, then the change on the real control. A field the buyer set
  // themselves is left alone, unless the buyer asked for this change in words (opts.asked).
  function change(c, P, field, value, lineId, opts) {
    opts = opts || {};
    var el = P.el[field](value);
    if (!el) return Promise.reject(new Error('no control for ' + field + ' ' + value));
    if (!opts.asked && owned(P, field)) return skipOwned(c, P, field);
    var before = P.read()[field], skipped = false;
    return (lineId ? say(c, lineId, el) : Promise.resolve()).then(function () {
      if (P.read()[field] === value) return show(c, el, P.name[field](value));
      return c.act({ el: el, action: 'click', label: cap(P.field[field]) + ': ' + P.name[field](value), run: function () {
        if (!opts.asked && owned(P, field)) { skipped = true; return; }
        P.set(field, value);
      } }).then(function () { return wait(function () { return skipped || P.read()[field] === value; }, 5000, c); }).then(function () {
        if (skipped) return skipOwned(c, P, field);
        record(P, field, before, value, lineId);
      });
    });
  }
  function skipOwned(c, P, field) { return c.say('You set the ' + P.field[field] + ' yourself, so I’ve left it.', { once: 'skip-' + P.id + field }); }
  function record(P, field, before, value, lineId) {
    var s = S(), n = s.changes.length + 1;
    s.changes.push({ n: n, page: P.page, pageName: P.pageName, product: P.id, field: field, before: before, after: value,
      beforeName: P.name[field](before), label: cap(P.field[field]) + ': ' + P.name[field](value), line: lineId || null });
    s[P.id][field] = value; save();
    O.ui.syncHead(); O.ui.markUndo();
  }
  // Coming back to a page (or a scene got ready from a review link): put the design back as it was, quietly.
  function restore(c, P) {
    return wait(P.ready, 15000, c).then(function () {
      var want = S()[P.id] || {}, now = P.read();
      P.order.forEach(function (f) { if (want[f] != null && want[f] !== '' && now[f] !== want[f]) P.set(f, want[f]); });
    });
  }

  // ---- Undo, the buyer's own clicks, pointing, and the line when the buyer takes over ----
  function lastUndoable() {
    var list = S().changes.filter(function (x) { return !x.undone && x.page === here(); });
    var last = S().changes.filter(function (x) { return !x.undone; }).slice(-1)[0];
    return last && list.indexOf(last) >= 0 && last.line ? last : null;
  }
  function undo(n) {
    var ch = S().changes.filter(function (x) { return x.n === n; })[0];
    if (!ch || ch.undone) return;
    if (ch.page !== here()) { api.reply('That change is on the ' + ch.pageName + '. Open it and I can put it back there.'); return; }
    var P = PRODUCTS[ch.product];
    api.heard('Undo: ' + ch.label + '.', 'click');
    if (!ch.before) { api.reply('The ' + P.field[ch.field] + ' can’t go back to nothing picked; choose another one instead.'); return; }
    var el = P.el[ch.field](ch.before);
    if (el) O.ui.flash(el);
    setTimeout(function () {
      P.set(ch.field, ch.before);
      ch.undone = true; S()[P.id][ch.field] = ch.before; save();
      O.ui.syncHead(); O.ui.markUndo();
      api.reply('Back to ' + P.name[ch.field](ch.before) + '.');
    }, 420);
  }
  function identify(t) {
    if (!t || !t.closest) return null;
    var P = current(); if (!P) return null;
    var m = [['colorway', '[data-colorway]', 'colorway'], ['deco', '[data-deco]', null], ['patch', '[data-patch]', 'patch'], ['edge', '[data-edge]', 'edge'], ['qty', '#qty-inc, #qty-dec', null], ['color', '.field.colorway [data-color]', 'color']];
    for (var i = 0; i < m.length; i++) {
      var el = t.closest(m[i][1]); if (!el) continue;
      var f = m[i][0]; if (!P.el[f]) continue;
      var v = f === 'deco' ? (el.dataset.deco === 'patch' ? 'patch-' + (el.dataset.material || 'fabric') : el.dataset.deco) : f === 'qty' ? null : el.dataset[m[i][2]];
      return { P: P, field: f, value: v, el: el };
    }
    return null;
  }
  function shortName(hit) {
    if (hit.field === 'colorway') { var x = cw(hit.value); return x ? x.name.split('/')[0].trim() : 'That colour'; }
    if (hit.field === 'qty') return null;
    return hit.P.name[hit.field](hit.value);
  }
  var clickWait = null, scripted = false;   // scripted: the pause came from the story's own turn (scene 7)
  function buyerClicked(t) {
    var hit = identify(t); if (!hit) return;
    setTimeout(function () {
      S().owned[hit.P.id + '.' + hit.field] = true;
      Object.assign(S()[hit.P.id], hit.P.read()); save();
      if (clickWait && hit.P.id === 'hat' && hit.field === 'colorway') { var w = clickWait; clickWait = null; w(hit); }
    }, 160);
  }
  function followLine(target, reason) {
    var hit = identify(target), name = hit && shortName(hit);
    if (name === 'White' && hit.field === 'colorway') return { text: LINE('follow-white'), line: 'follow-white' };
    if (name) return { text: name + ' it is. Carry on from here?', line: null };
    if (reason === 'scrolled') return { text: LINE('follow-scrolled'), line: 'follow-scrolled' };
    return { text: LINE('follow-stopped'), line: 'follow-stopped' };
  }
  var pointedHit = null;
  function pointable(t) { return (t.closest && t.closest('[data-colorway], [data-deco], [data-patch], [data-edge], [data-color], .swatch, .chip, button, a, input, label')) || t; }
  function pointed(el) {
    pointedHit = identify(el);
    var a = api.state().ask, t = a && turnOf(a.key);
    if (t && t.kind === 'line') return;   // it goes with the buyer's words ("the other blue")
    api.reply(pointedHit ? 'That’s ' + pointedHit.P.name[pointedHit.field](pointedHit.value) + '. In this try-out I follow the story, so I’ll leave it.' : 'In this try-out I follow the story, so I’ll leave that.');
  }

  // ---- A step is on the page it needs: wait for it, or take the buyer back (asked first if they went elsewhere) ----
  function onPage(c, name, href, P) {
    if (here() === name) {
      S().jump = false; save();
      return P ? restore(c, P) : Promise.resolve();
    }
    if (S().ff || S().jump) { return c.open(PAGES + href, 'Opening the page this scene needs', { again: true }); }
    var key = 'back:' + (++S().wander); save();
    return say(c, 'back-story').then(function () {
      return c.ask(key, 'Back to the story', [{ id: 'back', label: 'Back to the story', primary: true }], { kind: 'choice' });
    }).then(function () { return c.open(PAGES + href, 'Back to the story', { again: true }); });
  }
  function enter(c, n) {
    var s = S();
    if (s.scene !== n) { s.scene = n; save(); }
    if (s.ff && n >= s.ff) { s.ff = 0; save(); O.ui.veil(null); O.pace(api); O.ui.redraw(); if (s.open) O.ui.openBox(); }
    O.syncReview();
    return Promise.resolve();
  }
  function step(scene, id, label, fn) { return { id: id, label: label, do: function (c, v) { return enter(c, scene).then(function () { return fn(c, v); }); } }; }
  function brief(o) { Object.assign(S().brief, o); save(); O.ui.syncHead(); }
  function ffSkip() { return !!S().ff; }

  // ---- The story: 13 scenes ----
  var STEPS = [
    step(1, 's1', 'First visit', function (c) {
      if (ffSkip()) return;
      if (here() === 'hat.html') return;   // the buyer went to the hat page already
      return onPage(c, 'home.html', 'home.html').then(function () {
        O.ui.closeBox();
        return pause(c, 3800);
      }).then(function () { return say(c, 'nudge-home'); }).then(function () {
        return ask(c, 't1-go');
      }).then(function () { return c.open(PAGES + 'hat.html?style=the-origin', 'The buyer opens The Origin'); });
    }),
    step(2, 's2', 'Stuck on the hat page', function (c) {
      return onPage(c, 'hat.html', 'hat.html?style=the-origin', HAT).then(function () {
        if (ffSkip()) { O.ui.openBox(); return; }
        O.ui.closeBox();
        return pause(c, 6500).then(function () { return say(c, 'nudge-hat'); }).then(function () {
          if (O.ui.isOpen()) return;
          return ask(c, 't2-open');
        });
      });
    }),
    step(3, 's3', 'Honors opens', function (c) {
      return onPage(c, 'hat.html', 'hat.html?style=the-origin', HAT).then(function () {
        O.ui.openBox();
        return ask(c, 't4-event');
      });
    }),
    step(4, 's4', 'The event in one line', function (c) {
      brief({ event: 'Charity scramble', place: 'Pebble Beach', when: 'May', players: '120', colours: 'Ocean colours', logo: 'pinecrest-logo.jpg (the sample)', logoSrc: LOGO_SVG });
      return say(c, 's4-heard').then(function () { return say(c, 's4-day'); }).then(function () { return ask(c, 't4-day'); }).then(function () {
        brief({ when: F.dateWords(EVENT_DATE) });
        return say(c, 's4-noted');
      });
    }),
    step(5, 's5', 'What they’re after', function (c) {
      var K = window.HonorsPack, turn = K && K.PACKS.turn;
      var chips = [];
      if (turn) chips.push({ id: 'pack', label: turn.name + ' pack: a hat, golf balls and a towel, ' + money(K.defaultEach('turn')) + ' a player' });
      chips.push({ id: 'hat-towel', label: 'A hat and a matching towel', primary: true });
      chips.push({ id: 'hats', label: 'Just hats' });
      var tries = 0;
      function q() {
        return ask(c, 't5-after' + (tries ? ':' + tries : ''), chips).then(function (a) {
          if (a === 'say' || a === 'hat-towel' || tries > 1) return;
          tries++;
          return say(c, 's5-other').then(q);
        });
      }
      return say(c, 's5-ask').then(q).then(function () {
        brief({ after: 'A hat and a matching towel', budget: 'About $45 a player' });
        return say(c, 's5-fit');
      });
    }),
    step(6, 's6', 'Building the hat', function (c) {
      return onPage(c, 'hat.html', 'hat.html?style=the-origin', HAT).then(function () {
        return say(c, 's6-intro');
      }).then(function () { return change(c, HAT, 'colorway', '005', 's6-colorway'); })
        .then(function () { return change(c, HAT, 'deco', 'patch-fabric', 's6-deco'); })
        .then(function () { return wait(function () { return $('#file-name') && $('#file-name').offsetParent; }, 4000, c).catch(function () { return null; }); })
        .then(function () { var row = $('.file-row'); return say(c, 's6-logo', row).then(function () { return row && row.offsetParent ? show(c, row, 'Your logo on the patch') : null; }); })
        .then(function () { return change(c, HAT, 'patch', 'khaki', 's6-patch'); });
    }),
    step(7, 's7a', '“No, the other blue”', function (c) {
      return onPage(c, 'hat.html', 'hat.html?style=the-origin', HAT).then(function () {
        pointedHit = null;
        return ask(c, 't7-blue');
      }).then(function () {
        var p = pointedHit && pointedHit.field === 'colorway' && pointedHit.value !== S().hat.colorway ? pointedHit.value : null;
        pointedHit = null;
        return change(c, HAT, 'colorway', p || '008', p && p !== '008' ? 's7-blue-pointed' : 's7-blue', { asked: true });
      }).then(function () { return change(c, HAT, 'edge', 'navy', 's7-edge'); });
    }),
    step(7, 's7b', 'The buyer clicks White', function (c) {
      return onPage(c, 'hat.html', 'hat.html?style=the-origin', HAT).then(function () {
        var stepper = HAT.el.qty();
        return say(c, 's7-next', stepper).then(function () { return show(c, stepper, 'Quantity'); }).then(function () {
          if (!ffSkip()) O.ui.light(stepper);   // what it was about to change, while the buyer's turn is open
          return new Promise(function (res, rej) {
            // Their own click on a colour answers this turn (buyerClicked); "Let the buyer click White" does it for them.
            clickWait = function (hit) { scripted = true; if (hit && !hit.story) api.heard('Clicked ' + hit.P.name[hit.field](hit.value) + '.', 'click'); if (api.state().ask && turnOf(api.state().ask.key) && turnOf(api.state().ask.key).kind === 'click') O.ui.answerOpen('done', 'click'); res(hit); };
            ask(c, 't7-click').then(function () { if (clickWait) { var w = clickWait; clickWait = null; w(identify($('[data-colorway][aria-pressed="true"]'))); } }, rej);
          });
        });
      }).then(function (hit) {
        // It stops at once and follows: the core pauses and Honors says "White it is. Carry on from here?"
        O.ui.light(null);
        if (ffSkip()) return;
        api.takeControl(hit && hit.el);
        return c.gate();
      });
    }),
    step(7, 's7c', '120 hats, undo, the list', function (c) {
      return onPage(c, 'hat.html', 'hat.html?style=the-origin', HAT).then(function () {
        return say(c, 's7-keep', HAT.el.qty());
      }).then(function () { return change(c, HAT, 'qty', 120, null); })
        .then(function () { var last = S().changes[S().changes.length - 1]; if (last && last.field === 'qty') { last.line = 's7-keep'; save(); O.ui.markUndo(); } })
        .then(function () { return say(c, 's7-undo', HAT.el.qty()); })
        .then(function () { if (!ffSkip()) O.ui.view('changes'); return say(c, 's7-list'); })
        .then(function () { return pause(c, 3800); })
        .then(function () { if (!ffSkip()) O.ui.view('talk'); });
    }),
    step(8, 's8a', 'Last year’s hat', function (c) {
      return onPage(c, 'hat.html', 'hat.html?style=the-origin', HAT).then(function () {
        return ask(c, 't8-photo');
      }).then(function () { return say(c, 's8-see'); })
        .then(function () { return change(c, HAT, 'colorway', '008', 's8-closest', { asked: true }); })
        .then(function () { return say(c, 's8-differs'); })
        .then(function () { return say(c, 's8-offer'); })
        .then(function () { return ask(c, 't8-offer', [{ id: 'fill', label: 'Fill it in', primary: true }, { id: 'no', label: 'No, this is fine' }]); })
        .then(function (a) {
          if (a !== 'fill') return say(c, 's8-skip').then(function () { return { goto: 's9' }; });
          if (ffSkip()) return { goto: 's9' };
          return say(c, 's8-open').then(function () { return c.open(PAGES + 'request.html', 'Request a product'); });
        });
    }),
    step(8, 's8b', 'The Request a product form', function (c) {
      if (ffSkip()) return { goto: 's9' };
      return onPage(c, 'request.html', 'request.html').then(function () {
        return wait(function () { return $('#request-form #what'); }, 8000, c);
      }).then(function () {
        var what = 'The Origin rope hat in seafoam, to match last year’s event hat (photo in my chat with Honors). Today’s closest is 008 Powder Blue / White Rope, with a khaki fabric patch, a navy edge and our logo.';
        return type(c, $('#what'), what, 'What you’re looking for')
          .then(function () { return type(c, $('#request-form #qty'), '120', 'How many'); })
          .then(function () { return type(c, $('#need-by'), EVENT_DATE, 'Need it by'); })
          .then(function () { return type(c, $('#request-form #club'), 'Charity scramble at Pebble Beach', 'Event or company'); });
      }).then(function () { return say(c, 's8-filled', $('#request-form #name')); })
        .then(function () { return formTurn(c, 't8-form', 'request-form'); })
        .then(function () { S().sent.request = true; save(); return say(c, 's8-sent'); })
        .then(function () { return c.open(PAGES + 'hat.html?style=the-origin&colorway=' + (S().hat.colorway || '008'), 'Back to your hat'); });
    }),
    step(9, 's9', 'Happy with the hat?', function (c) {
      var back = S().sent.request && !S().nudged.back;
      return onPage(c, 'hat.html', 'hat.html?style=the-origin&colorway=' + (S().hat.colorway || '008'), HAT).then(function () {
        if (back) { S().nudged.back = true; save(); return say(c, 's8-back'); }
      }).then(function () {
        var tries = 0;
        function q() {
          return say(c, tries ? 's9-happy' : 's9-happy').then(function () {
            return ask(c, 't9-happy' + (tries ? ':' + tries : ''), [{ id: 'yes', label: 'Yes', primary: true }, { id: 'no', label: 'Not yet' }]);
          }).then(function (a) { if (a === 'yes' || tries > 2) return; tries++; return say(c, 's9-notyet').then(function () { return pause(c, 6000); }).then(q); });
        }
        return q();
      }).then(function () { return say(c, 's9-save', $('#save-design')); })
        .then(function () { return saveDesign(c, 'hat'); })
        .then(function () { return say(c, 's9-towel'); })
        .then(function () { return c.open(PAGES + 'towel.html', 'Now the towel'); });
    }),
    step(9, 's9b', 'Now the towel', function (c) {
      return onPage(c, 'towel.html', 'towel.html', TOWEL).then(function () {
        var row = $('.file-row') || $('[data-app-stage]');
        return say(c, 's9-logo', row).then(function () { return show(c, $('[data-app-stage]') || row, 'The same logo on the towel'); });
      }).then(function () { return change(c, TOWEL, 'color', 'blue-camo', 's9-colour'); })
        .then(function () { return change(c, TOWEL, 'qty', 120, 's9-qty'); })
        .then(function () { return saveDesign(c, 'towel'); })
        .then(function () { return say(c, 's9-saved'); });
    }),
    step(10, 's10', 'The event brief', function (c) {
      return onPage(c, 'towel.html', 'towel.html', TOWEL).then(function () {
        if (!ffSkip()) O.ui.view('brief');
        return say(c, 's10-brief');
      }).then(function () { return pause(c, 4200); });
    }),
    step(11, 's11', 'The proposal', function (c) {
      if (!ffSkip()) O.ui.view('talk');
      return say(c, 's11-ask').then(function () {
        return ask(c, 't11-ask', [{ id: 'yes', label: 'Yes, make one', primary: true }, { id: 'no', label: 'Not now' }]);
      }).then(function (a) {
        if (a !== 'yes') return say(c, 's11-later').then(function () { return { goto: 's12' }; });
        return say(c, 's11-open').then(function () { return c.open(PAGES + 'proposal.html', 'Your proposal'); });
      });
    }),
    step(11, 's11b', 'The proposal page', function (c) {
      return onPage(c, 'proposal.html', 'proposal.html').then(function () {
        return wait(function () { return $('[data-prop-link]'); }, 8000, c);
      }).then(function () { return say(c, 's11-here', $('.prop-btns') || $('[data-prop-actions]')); })
        .then(function () { return show(c, $('[data-prop-link]'), 'A link to forward'); })
        .then(function () { return show(c, $('[data-prop-pdf]'), 'A PDF to download'); });
    }),
    step(12, 's12', 'Both in the cart?', function (c) {
      return say(c, 's12-ask').then(function () {
        return ask(c, 't12-ask', [{ id: 'yes', label: 'Add both', primary: true }, { id: 'no', label: 'Not yet' }]);
      }).then(function (a) {
        if (a !== 'yes') return { goto: 's13' };
        return say(c, 's12-hats').then(function () { return c.open(PAGES + 'hat.html?design=' + encodeURIComponent(S().codes.hat || ''), 'The hats, from their page'); });
      });
    }),
    step(12, 's12b', 'The hats into the cart', function (c) {
      return onPage(c, 'hat.html', 'hat.html?design=' + encodeURIComponent(S().codes.hat || ''), HAT).then(function () {
        return addToCart(c);
      }).then(function () { return say(c, 's12-towels'); })
        .then(function () { return c.open(PAGES + 'towel.html?design=' + encodeURIComponent(S().codes.towel || ''), 'Now the towels'); });
    }),
    step(12, 's12c', 'The towels into the cart', function (c) {
      return onPage(c, 'towel.html', 'towel.html?design=' + encodeURIComponent(S().codes.towel || ''), TOWEL).then(function () {
        return addToCart(c);
      }).then(function () { return say(c, 's12-cart'); })
        .then(function () { return c.open(PAGES + 'cart.html', 'Your cart'); });
    }),
    step(12, 's12d', 'The cart and the walk-through', function (c) {
      return onPage(c, 'cart.html', 'cart.html').then(function () {
        return wait(function () { return $('#cart-lines .cart-line') && $('[data-c="total"]'); }, 8000, c);
      }).then(function () {
        var tot = text($('#cart [data-c="total"]')) || text($('#cart [data-c="subtotal"]')), dl = text($('#cart [data-c="discount-label"]'));
        if (tot) VARS.total = tot;
        var m = /(\d+(?:\.\d+)?)%/.exec(dl); if (m) VARS.pct = m[1];
        return say(c, 's12-total', $('#cart .summary')).then(function () { return show(c, $('#cart .summary'), 'Your total'); });
      }).then(function () { return say(c, 's12-walk-ask'); })
        .then(function () { return ask(c, 't12-walk', [{ id: 'yes', label: 'Yes, walk me through', primary: true }, { id: 'no', label: 'No, thanks' }]); })
        .then(function (a) {
          if (a !== 'yes') return say(c, 's12-nowalk');
          if (ffSkip()) return;
          var lines = $$('#cart-lines .cart-line'), hat = lines.filter(function (l) { return /hat|origin/i.test(text(l)); })[0], towel = lines.filter(function (l) { return /towel/i.test(text(l)); })[0];
          return Promise.resolve()
            .then(function () { return hat ? say(c, 's12-w-hat', hat).then(function () { return show(c, hat, 'The hats'); }) : null; })
            .then(function () { return towel ? say(c, 's12-w-towel', towel).then(function () { return show(c, towel, 'The towels'); }) : null; })
            .then(function () { var d = $('#cart [data-c="discount-row"]'); return d && !d.hidden ? say(c, 's12-w-discount', d).then(function () { return show(c, d, 'The order discount'); }) : null; })
            .then(function () { var n = $('#cart [data-c="need-by-input"]'); return n ? say(c, 's12-w-date', n).then(function () { return show(c, n, 'Need it by'); }) : null; })
            .then(function () { var b = $('#checkout'); return b ? say(c, 's12-w-checkout', b).then(function () { return show(c, b, 'Check out'); }) : null; });
        });
    }),
    step(13, 's13', 'Talk to someone', function (c) {
      return ask(c, 't13-talk').then(function () { return say(c, 's13-yes'); })
        .then(function () { return c.open(PAGES + 'contact.html', 'The contact form'); });
    }),
    step(13, 's13b', 'The contact form', function (c) {
      return onPage(c, 'contact.html', 'contact.html').then(function () {
        return wait(function () { return $('#contact-form #message'); }, 8000, c);
      }).then(function () {
        var topic = $('#contact-form input[name="topic"][value="A new order"]');
        return click(c, topic.closest('label') || topic, 'A new order').then(function () { if (!topic.checked) topic.click(); });
      }).then(function () { return type(c, $('#contact-form #club'), 'Charity scramble at Pebble Beach', 'Event or company'); })
        .then(function () {
          var msg = 'Charity scramble at Pebble Beach on ' + F.dateWords(EVENT_DATE) + ', 120 players, in ocean colours. In my cart: 120 hats (The Origin, design ' + (S().codes.hat || 'saved') + ') and 120 towels (the MagnaTowel, design ' + (S().codes.towel || 'saved') + '). I’d like to talk it through before I order.';
          return type(c, $('#contact-form #message'), msg, 'Your message');
        })
        .then(function () { return say(c, 's13-filled', $('#contact-form #name')); })
        .then(function () { return formTurn(c, 't13-form', 'contact-form'); })
        .then(function () { S().sent.contact = true; save(); return say(c, 's13-sent'); })
        .then(function () { return { end: true }; });
    })
  ];

  // Save design (the page's own button); the code it gets is kept for the proposal and the cart.
  function saveDesign(c, id) {
    var btn = $('#save-design');
    return click(c, btn, 'Save design').then(function () {
      return wait(function () { var m = /HGS-\d+/.exec(text($('#toast')) + ' ' + text($('[data-out="status-main"]'))); return m && m[0]; }, 5000, c).catch(function () {
        try { var r = JSON.parse(localStorage.getItem('honors-recent-designs')) || []; return r[0] && r[0].code; } catch (e) { return null; }
      });
    }).then(function (code) {
      if (code) { S().codes[id] = code; save(); keepSaved(code); }
    });
  }
  function keepSaved(code) {
    try { var l = JSON.parse(localStorage.getItem('honors-overhaul-saved')) || []; if (l.indexOf(code) < 0) l.push(code); localStorage.setItem('honors-overhaul-saved', JSON.stringify(l.slice(-20))); } catch (e) { /* storage blocked */ }
  }
  function addToCart(c) {
    var btn = $('#add-to-cart'), C = window.HonorsCart, before = C ? C.count() : 0;
    return click(c, btn, 'Add to cart').then(function () { return wait(function () { return !C || C.count() > before; }, 6000, c); })
      .then(function () { return pause(c, 1400); });
  }
  // A form the buyer finishes: they add their name and email and press Send; the page's own "sent" view answers it.
  function formTurn(c, key, formId) {
    var done = false;
    var watch = setInterval(function () {
      var sent = $('[data-sent-view]');
      if (sent && !sent.hidden && !done) { done = true; clearInterval(watch); var a = api.state().ask; if (a && a.key === key) O.ui.answerOpen('done', 'click'); }
    }, 200);
    return ask(c, key).then(function (r) { clearInterval(watch); return r; }, function (e) { clearInterval(watch); throw e; });
  }

  // ---- The buyer's part, played by the story (the "play" switch, the turn's own button, or a scene got ready) ----
  function perform(key) {
    var base = String(key).replace(/:\d+$/, ''), a = api.state().ask;
    if (!a || a.key !== key) return;
    if (base === 't1-go') { O.ui.answerOpen('done', 'click'); return; }
    if (base === 't2-open') { O.ui.openBox(); O.ui.answerOpen('done', 'click'); return; }
    if (base === 't7-click') {
      var w = $('[data-colorway="002"]');
      if (!w) return O.ui.answerOpen('done', 'click');
      if (!S().ff) w.scrollIntoView({ block: 'center', behavior: 'smooth' });
      setTimeout(function () { O.ui.tap(w); }, S().ff ? 0 : 650);
      setTimeout(function () {
        w.click();
        S().owned['hat.colorway'] = true; Object.assign(S().hat, HAT.read()); save();
        api.heard('Clicked ' + HAT.name.colorway('002') + '.', 'click');
        if (clickWait) { var cb = clickWait; clickWait = null; cb({ P: HAT, field: 'colorway', value: '002', el: w, story: true }); }
      }, S().ff ? 0 : 1050);
      return;
    }
    if (base === 't8-form' || base === 't13-form') {
      var f = $(base === 't8-form' ? '#request-form' : '#contact-form'); if (!f) return;
      var steps = [['#name', BUYER.name], ['#email', BUYER.email]], i = 0, kk = S().ff ? 0 : Math.max(0.4, k());
      (function next() {
        if (i < steps.length) {
          var el = $(steps[i][0], f), v = steps[i][1]; i++;
          O.ui.tap(el); el.focus(); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
          return setTimeout(next, 700 * kk);
        }
        var b = $('button[type="submit"]', f); O.ui.tap(b); setTimeout(function () { b.click(); }, 400 * kk);
      })();
      return;
    }
    if (base === 'h-click') { var t = howLit; if (t) { O.ui.tap(t.target()); t.target().click(); } return; }
    O.ui.answerOpen('done', 'click');
  }

  // ---- "Show me how" (its own short story on the hat page): it lights up each step, or a short tour first ----
  var howLit = null;
  var STOPS = [
    { id: 'colorway', line: 'h-colorway', el: function () { return $('[data-colorways]'); }, target: function () { return $('[data-colorway="005"]'); }, done: function (t) { return t.closest('[data-colorway]'); } },
    { id: 'deco', line: 'h-deco', el: function () { return $('[data-deco]') && $('[data-deco]').parentNode; }, target: function () { return $('[data-deco="patch"][data-material="fabric"]'); }, done: function (t) { return t.closest('[data-deco]'); } },
    { id: 'logo', line: 'h-logo', el: function () { return $('.file-row'); }, look: true },
    { id: 'qty', line: 'h-qty', el: function () { return HAT.el.qty(); }, target: function () { return $('#qty-inc'); }, done: function (t) { return t.closest('#qty-inc, #qty-dec'); } },
    { id: 'cart', line: 'h-cart', el: function () { return $('#add-to-cart'); }, look: true }
  ];
  var HOWTO = [
    { id: 'h0', label: 'Show me how', do: function (c) {
      return enterHow().then(function () { return onPage(c, 'hat.html', 'hat.html?style=the-origin', null); }).then(function () {
        return wait(HAT.ready, 15000, c);
      }).then(function () { O.ui.openBox(); return say(c, O.switches.get('how') === 'tour' ? 'h-tour-start' : 'h-start'); });
    } }
  ].concat(STOPS.map(function (s, i) {
    return { id: 'h-' + s.id, label: s.id, do: function (c) {
      var el = s.el(); if (!el || !el.offsetParent) return;
      var tour = O.switches.get('how') === 'tour';
      if (!ffSkip()) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return pause(c, 500).then(function () { return say(c, s.line, el); }).then(function () {
        O.ui.light(el);
        if (tour || s.look) {
          return c.act({ el: el, action: 'show', label: s.id }).then(function () { return c.ask('h-next:' + i, 'Next', [{ id: 'next', label: i === STOPS.length - 1 ? 'Done' : 'Next', primary: true }], { kind: 'choice' }); });
        }
        howLit = s;
        return new Promise(function (res, rej) {
          var key = 'h-click:' + i, off = function (e) {
            if (!e.isTrusted && !e.__story) return;
            if (s.done(e.target)) { window.removeEventListener('click', off, true); var a = api.state().ask; if (a && a.key === key) setTimeout(function () { O.ui.answerOpen('done', 'click'); }, 200); }
          };
          window.addEventListener('click', off, true);
          ask(c, key).then(function () { window.removeEventListener('click', off, true); res(); }, rej);
        });
      }).then(function () { O.ui.light(null); howLit = null; });
    } };
  })).concat([{ id: 'h-end', label: 'Over to you', do: function (c) {
    O.ui.light(null);
    var tour = O.switches.get('how') === 'tour';
    return (tour ? say(c, 'h-tour-end') : Promise.resolve()).then(function () { return pause(c, 1600); }).then(function () { O.ui.closeBox(); return { end: true }; });
  } }]);
  function enterHow() { S().story = 'howto'; S().scene = 0; save(); O.syncReview(); return Promise.resolve(); }

  // ---- Starting: the story at a scene (earlier scenes done quickly behind a veil), or "show me how" ----
  function clean() {
    try { sessionStorage.setItem('honors-sample-cart', '[]'); sessionStorage.removeItem('honors-need-by'); } catch (e) { /* storage blocked */ }
    try {
      var mine = JSON.parse(localStorage.getItem('honors-overhaul-saved')) || [], list = JSON.parse(localStorage.getItem('honors-recent-designs')) || [];
      localStorage.setItem('honors-recent-designs', JSON.stringify(list.filter(function (d) { return mine.indexOf(d.code) < 0; })));
    } catch (e) { /* storage blocked */ }
  }
  function begin(n) {
    n = Math.max(1, Math.min(13, n || 1));
    O.voice.stop();
    api.reset(); O.store.reset();
    var s = S(); s.story = 'story'; s.jump = true; s.ff = n > 1 ? n : 0; s.open = false; save();
    clean();
    O.ui.redraw(); O.ui.closeBox(); O.ui.view('talk'); O.ui.syncHead();
    if (n > 1) { O.ui.veil('Getting scene ' + n + ' ready: ' + O.SCENES[n - 1]); api.setSpeed('fast'); } else O.pace(api);
    O.syncReview();
    api.start('story', { quiet: true });
  }
  function howto() {
    O.voice.stop();
    api.reset(); O.store.reset();
    var s = S(); s.story = 'howto'; s.jump = true; s.open = true; save();
    O.ui.redraw(); O.ui.view('talk'); O.pace(api);
    api.start('howto', { quiet: true });
  }
  function init(a, link) {
    api = a; F = api.facts; facts();
    api.define('story', { name: 'The charity scramble', steps: STEPS });
    api.define('howto', { name: 'Show me how', steps: HOWTO });
    var m = /^scene-(\d+)$/.exec(link || '');
    if (link === 'story') begin(1);
    else if (m) begin(+m[1]);
    else if (link === 'howto') howto();
    else if (link === 'reset') { api.reset(); O.store.reset(); O.ui.redraw(); O.ui.closeBox(); }
    else if (S().ff) { O.ui.veil('Getting scene ' + S().ff + ' ready: ' + O.SCENES[S().ff - 1]); api.setSpeed('fast'); }
    O.syncReview();
  }

  O.story = {
    init: init, begin: begin, howto: howto, LINES: LINES, LINE: LINE, TURNS: TURNS, turn: turnOf, perform: perform,
    matches: function (t, typed) { var a = norm(t.text), b = norm(typed); return a === b || (b.length > 6 && a.indexOf(b) === 0); },
    attachmentFor: function (txt) {
      if (txt === TURNS['t4-event'].text) return TURNS['t4-event'].attach;
      if (txt === TURNS['t8-photo'].text) return { src: PHOTO.src, alt: PHOTO.alt };
      return null;
    },
    undo: undo, lastUndoable: lastUndoable,
    undoFor: function (line) { var l = lastUndoable(); return l && l.line === line ? l.n : null; },
    buyerClicked: buyerClicked, followLine: followLine, pointable: pointable, pointed: pointed,
    circleOpened: function () { var a = api.state().ask; if (a && /^t2-open/.test(a.key)) O.ui.answerOpen('done', 'click'); },
    autoCarryOn: function () { var v = scripted; scripted = false; return v; },
    // All lines with their ids and scenes, the facts filled in (for lines.json).
    lines: function () { facts(); return Object.keys(LINES).map(function (id) { return { id: id, scene: LINES[id][0], text: LINE(id) }; }); }
  };
})();

// The agent's journeys as data, and its typed-text matching (UI-17 core). Each journey is a list of steps run in order
// by the runner (agent.js): a step `do`es its work through the context (say, card, ask, act, open, progress) or
// `open`s a page; `page` names the page a step must run on (the runner opens it if the buyer is elsewhere). The
// buyer's lines are fixed (HonorsAgent.LINES) so every concept runs the same script; the facts come from facts.js.
// Typed text is matched to a journey, a fact answer (with its source page) or a hand-off to Chuck with a written
// summary (who, what, how many, by when), as the side-panel chat does (ui/chat-assistant, chat.js: findDate, findQty,
// wantedThing and the hand-off, copied here).
(function () {
  'use strict';
  var I = window.__HonorsAgentCore; if (!I) return;
  var F = I.facts, D = I.drivers, L = I.logo;

  // ---- The buyer's words: a date, a number of players, a budget per player, what they want ----
  var MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  var WORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  // "May 2", "2 May", "5/2", "2027-05-02", "in 2 weeks", "tomorrow". No year: the next one after today.
  function findDate(raw) {
    var t = raw.toLowerCase(), now = F.today(), d = null, m, yearGiven = false;
    var mon = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?';
    if ((m = t.match(/\b(\d{4})-(\d{2})-(\d{2})\b/))) { d = new Date(+m[1], m[2] - 1, +m[3]); yearGiven = true; }
    else if ((m = t.match(new RegExp('\\b' + mon + '\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(\\d{4}))?')))) { d = new Date(m[3] ? +m[3] : now.getFullYear(), MONTHS.indexOf(m[1]), +m[2]); yearGiven = !!m[3]; }
    else if ((m = t.match(new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?' + mon + '(?:,?\\s+(\\d{4}))?')))) { d = new Date(m[3] ? +m[3] : now.getFullYear(), MONTHS.indexOf(m[2]), +m[1]); yearGiven = !!m[3]; }
    else if ((m = t.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/))) { d = new Date(m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : now.getFullYear(), m[1] - 1, +m[2]); yearGiven = !!m[3]; }
    else if ((m = t.match(/\bin\s+(\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten)\s+(day|week|month)s?\b/))) {
      var n = WORDS[m[1]] || +m[1]; d = new Date(now); yearGiven = true;
      if (m[2] === 'day') d.setDate(d.getDate() + n); else if (m[2] === 'week') d.setDate(d.getDate() + 7 * n); else d.setMonth(d.getMonth() + n);
    }
    else if ((m = t.match(/\btomorrow\b/))) { d = new Date(now); d.setDate(d.getDate() + 1); yearGiven = true; }
    else if ((m = t.match(/\bnext week\b/))) { d = new Date(now); d.setDate(d.getDate() + 7); yearGiven = true; }
    if (!d || isNaN(d)) return null;
    if (!yearGiven && d < now) d.setFullYear(d.getFullYear() + 1);
    return { iso: F.isoOf(d), text: m[0] };
  }
  // How many, in the buyer's words: "60", "2 dozen". Order numbers, years, prices and percents don't count.
  function findQty(raw, date) {
    var s = raw.toLowerCase().replace(date ? date.text : '\u0000', ' ').replace(/#\s?\d+/g, ' ').replace(/\b(19|20)\d{2}\b/g, ' ')
      .replace(/\$\s?[\d,.]+/g, ' ').replace(/[\d.]+\s?%/g, ' ').replace(/\b\d+\s*(weeks?|days?|months?)\b/g, ' ');
    var m = s.match(/\b(\d{1,3}(?:,\d{3})+|\d+)\s*(dozen)?\b/);
    if (m && +m[1].replace(/,/g, '') > 0) return m[1].replace(/,/g, '') + (m[2] ? ' dozen' : '');
    m = s.match(/\b(a|one|two|three|four|five|six|seven|eight|nine|ten)\s+dozen\b/);
    return m ? WORDS[m[1]] + ' dozen' : '';
  }
  function findPlayers(t) {
    var m = t.match(/\b(\d{1,4}(?:,\d{3})?)\s*(?:-\s*)?(?:players?|golfers?|people|guests|attendees|participants|person field|teams? of)\b/) || t.match(/\bfield of (\d{1,4})\b/);
    return m ? parseInt(m[1].replace(/,/g, ''), 10) : null;
  }
  function findBudget(t) {
    var m = t.match(/\$\s?(\d+(?:\.\d+)?)\s*(?:a|per|each|\/)\s*(?:player|head|person|golfer|guest)/) || t.match(/\b(\d+(?:\.\d+)?)\s*(?:dollars|bucks)\s*(?:a|per|each)\s*(?:player|head|person|golfer)/) ||
      t.match(/\bbudget (?:of|is)?\s*\$?\s?(\d+(?:\.\d+)?)\s*(?:a|per)\s*(?:player|head|person)/);
    return m ? parseFloat(m[1]) : null;
  }
  // "Do you sell umbrellas?" -> "umbrellas"
  function wantedThing(t) {
    var m = t.match(/\b(?:do you|can you|could you|can i|can we|could we|would you)\s+(?:sell|have|make|carry|do|offer|get|supply|stock|print on|customi[sz]e)\s+(?:any\s+|some\s+|custom\s+|branded\s+)?([a-z][a-z\- ]{1,30}?)(?=\s+(?:with|for|by|in|that|too|like)\b|\s*[?.!,]|\s*$)/) ||
      t.match(/\b(?:looking for|we need|i need|we want|i want|interested in)\s+(?:\d+\s+)?(?:some\s+|custom\s+|branded\s+)?([a-z][a-z\- ]{1,30}?)(?=\s+(?:with|for|by|in|that|too|like)\b|\s*[?.!,]|\s*$)/);
    if (!m) return '';
    var w = m[1].replace(/^(a|an|the)\s+/, '').trim();
    return /^(it|that|this|them|something|anything|help|a quote|quote|more|you|me|us|an? order|order|discount|discounts|logo|my logo)$/.test(w) ? '' : w;
  }
  function productIn(t) {
    if (/\b(polos?|vests?|quarter.?zips?|apparel|golf shirts?|polo shirts?|shirts?)\b/.test(t)) return 'polo';
    if (/\bcaddy towels?\b/.test(t)) return 'caddy-towel';
    if (/\btowels?\b|magnatowel/.test(t)) return 'towel';
    if (/\bcaddy( kits?)?\b/.test(t)) return 'caddy-kit';
    if (/\b(water )?bottles?\b/.test(t)) return 'bottle';
    if (/\btumblers?\b/.test(t)) return 'tumbler';
    if (/\b(golf )?balls?\b|pro ?v1|trufeel|chrome soft|supersoft|titleist|callaway/.test(t)) return 'ball';
    if (/\b(hats?|caps?|the origin|the local|the axis|performance dad|dad hats?|rope hats?)\b/.test(t)) return 'hat';
    return null;
  }
  function list(xs) { return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]; }
  function fixed(n) { return Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 }); }

  // ---- The journeys ----
  var J = {};

  // 1. Build an event pack: "We're hosting 120 players on May 2, about $60 a player."
  J.pack = { id: 'pack', name: 'Build an event pack', steps: [
    { id: 'event', label: 'Reading your event', do: function (c, v) {
      var raw = v.text || '', t = ' ' + raw.toLowerCase() + ' ';
      if (v.players == null) v.players = findPlayers(t);
      if (v.date === undefined) { var d = findDate(raw); v.date = d ? d.iso : null; }
      if (v.budget === undefined) v.budget = findBudget(t);
      var p = Promise.resolve();
      if (!v.players) p = p.then(function () { return c.ask('players', 'How many players are in your field?', [72, 120, 144].map(function (n) { return { id: String(n), label: n + ' players' }; })).then(function (a) { v.players = parseInt(a, 10) || 72; }); });
      if (v.budget == null) p = p.then(function () { return c.ask('budget', 'About how much a player?', [40, 60, 80].map(function (n) { return { id: String(n), label: 'About $' + n + ' a player' }; }).concat([{ id: 'none', label: 'No set budget' }])).then(function (a) { v.budget = a === 'none' ? 0 : parseFloat(a); }); });
      return p.then(function () {
        var min = window.HonorsPack.MIN, note = '';
        if (v.players < min) { note = ' Packs start at ' + min + ' players, so I’ll price ' + min + '.'; v.players = min; }
        var data = { players: v.players, date: v.date ? { iso: v.date, words: F.dateWords(v.date) } : null, budget: v.budget || null };
        return c.card('event', 'Your event', data, { once: 'event' }).then(function () {
          return c.say(v.players + ' players' + (v.date ? ' on ' + F.dateWords(v.date) : '') + (v.budget ? ', at about ' + F.money(v.budget) + ' a player' : '') + '. I’ll check the date, then fit Chuck’s packs to that.' + note, { once: 'event' });
        });
      });
    } },
    { id: 'date', label: 'Checking your date', do: function (c, v) {
      var L2 = F.lead(), src = { label: 'your cart', href: 'cart.html' };
      if (!v.date) return c.say('No date yet: every order takes ' + L2.text + ' from payment to delivery, so the earliest need-by date today is ' + F.dateWords(L2.earliest) + '.', { source: src, once: 'date' });
      var ok = L2.ok(v.date);
      return c.card('date', 'Your date', { iso: v.date, words: F.dateWords(v.date), ok: ok, earliest: { iso: L2.earliest, words: F.dateWords(L2.earliest) }, lead: L2.text }, { once: 'date' }).then(function () {
        if (ok) return c.say(F.dateWords(v.date) + ' is clear: every order takes ' + L2.text + ' from payment to delivery, and the earliest date today is ' + F.dateWords(L2.earliest) + '.', { source: src, once: 'date' });
        return c.say(F.dateWords(v.date) + ' is sooner than the ' + L2.text + ' an order takes: the earliest date today is ' + F.dateWords(L2.earliest) + '. The store doesn’t offer rush orders, so I can’t promise it.', { source: src, once: 'date' }).then(function () {
          return c.ask('tooSoon', 'Shall I ask Chuck whether it’s possible?', [{ id: 'chuck', label: 'Ask Chuck about my date', primary: true }, { id: 'go', label: 'Carry on with the packs' }]);
        }).then(function (a) {
          if (a !== 'chuck') return null;
          return handoff(c, 'quote', { what: 'An event pack for ' + v.players + ' players, needed sooner than ' + L2.text, qty: v.players + ' players', by: v.date, words: v.text }).then(function (sent) { return { end: true, how: sent ? 'handoff' : 'finish' }; });
        });
      });
    } },
    { id: 'fit', label: 'Fitting the packs to your budget', do: function (c, v) {
      var fit = F.packFit(v.players, v.budget), packs = fit.packs, byId = {};
      packs.forEach(function (p) { byId[p.id] = p; });
      v.fit = { fits: fit.fits, nextUp: fit.nextUp, picks: {} };
      packs.forEach(function (p) { var o = {}; p.products.forEach(function (x) { o[x.group] = x.id; }); v.fit.picks[p.id] = o; });
      var lowestFirst = packs.slice().sort(function (a, b) { return a.defaultEach - b.defaultEach; })[0];
      var swaps = {}; packs.forEach(function (p) { p.products.forEach(function (x) { if (x.changed) swaps[x.id] = x.name + ' (' + x.priceText + ')'; }); });
      var swapList = Object.keys(swaps).map(function (k) { return swaps[k]; });
      var lines = [];
      var firsts = {}; packs.forEach(function (p) { p.products.forEach(function (x) { if (x.changed) firsts[x.first] = x.firstName + ' at ' + x.firstPriceText; }); });
      if (v.budget) {
        lines.push('At the packs’ first picks (' + list(Object.keys(firsts).map(function (k) { return firsts[k]; })) + ') even the smallest pack is ' + F.money(lowestFirst.defaultEach) + ' a player.');
        if (fit.fits.length) {
          lines.push('With ' + list(swapList) + ', ' + (fit.fits.length === 1 ? 'one fits: ' : (['', '', 'two', 'three', 'four', 'five'][fit.fits.length] || fit.fits.length) + ' fit: ') + list(fit.fits.map(function (id) { return byId[id].name + ' at ' + F.money(byId[id].each); })) + ' a player.');
        } else lines.push('Even with ' + list(swapList) + ', none comes to about ' + F.money(v.budget) + ' a player.');
        if (fit.nextUp) { var n = byId[fit.nextUp]; lines.push('The next one up is ' + n.name + ' at ' + F.money(n.each) + (n.adds.length ? ', which adds ' + (n.adds.length === 1 ? 'a ' : '') + list(n.adds) + (n.addsTo ? ' to ' + n.addsTo : '') : '') + '.'); }
      } else {
        lines.push('Here are Chuck’s five packs at their lowest prices per player, with ' + list(swapList) + '.');
      }
      var card = { players: fit.players, budget: fit.budget, packs: packs, fits: fit.fits, nextUp: fit.nextUp, source: fit.source };
      return c.card('packs', 'Packs for ' + v.players + ' players', card, { once: 'packs' }).then(function () {
        return lines.reduce(function (p, line, k) { return p.then(function () { return c.say(line, { source: k === lines.length - 1 ? fit.source : null, once: 'fit-' + k }); }); }, Promise.resolve());
      });
    } },
    { id: 'pick', label: 'Choosing a pack', do: function (c, v) {
      var fit = F.packFit(v.players, v.budget), byId = {};
      fit.packs.forEach(function (p) { byId[p.id] = p; });
      var ids = v.budget ? fit.fits.concat(fit.nextUp ? [fit.nextUp] : []) : fit.packs.map(function (p) { return p.id; });
      if (!ids.length) ids = fit.packs.map(function (p) { return p.id; });
      var choices = ids.map(function (id, k) { return { id: id, label: byId[id].name + ', ' + F.money(byId[id].each) + ' a player', primary: k === 0 }; });
      return c.ask('pack', 'Which pack shall I build?', choices).then(function (id) {
        v.pack = id; v.picks = v.fit.picks[id];
      });
    } },
    { id: 'total', label: 'Your order total', do: function (c, v) {
      var p = F.packFit(v.players, v.budget).packs.filter(function (x) { return x.id === v.pack; })[0];
      var d = F.discount(p.total), note = d ? '' : window.HonorsCart.discountNote();
      var data = { pack: p.id, name: p.name, players: v.players, each: p.each, total: p.total, discount: d ? { pct: d.pct, off: d.off } : null, final: d ? d.final : p.total, note: note };
      return c.card('total', p.name + ' for ' + v.players + ' players', data, { once: 'total' }).then(function () {
        return c.say(v.players + ' players at ' + F.money(p.each) + ' is ' + F.money(p.total) + '.' + (d ? ' That reaches the ' + d.pct + '% order discount: ' + F.money(d.off) + ' off, ' + F.money(d.final) + ' in all.' : ' ' + note),
          { source: { label: 'your cart’s order discounts', href: 'cart.html' }, once: 'total' });
      });
    } },
    { id: 'open', label: 'Opening your pack', do: function (c, v) {
      var name = window.HonorsPack.PACKS[v.pack].name;
      return c.say('I’ll set up ' + name + ' for ' + v.players + ' players on the packs page, with your logo on every product.', { once: 'open' }).then(function () {
        return c.open('pack.html?pack=' + encodeURIComponent(v.pack) + '&players=' + v.players, 'The packs page: ' + name);
      });
    } },
    { id: 'logo', label: 'Your logo', page: 'pack.html', do: function (c) { return D.pack.logoStep(c); } },
    { id: 'products', label: 'Each product with your logo', page: 'pack.html', do: function (c) { return D.pack.walk(c); } },
    { id: 'summary', label: 'Your pack', page: 'pack.html', do: function (c) { return D.pack.summary(c); } },
    { id: 'cart', label: 'Your cart', page: 'pack.html', do: function (c) {
      var r = D.pack.read();
      return c.card('cart-question', 'Add this pack to your cart?', { what: r.name + ', one of each product for every player', qty: r.players + ' players', total: r.total }, { once: 'cartq' }).then(function () {
        return c.ask('addPack', 'Add this pack to your cart?', [{ id: 'yes', label: 'Yes, add it', primary: true }, { id: 'no', label: 'Not now' }]);
      }).then(function (a) {
        if (a !== 'yes') return c.say('Okay, nothing was added. Your pack stays on this page, and Add the pack to the cart is there when you want it.');
        return D.pack.add(c).then(function (n) {
          return c.say('Added: ' + n + (n === 1 ? ' line' : ' lines') + ' in your cart, one for each product, ' + r.players + ' of each. Pick your need-by date in the cart before you check out.', { source: { label: 'your cart', href: 'cart.html' } });
        });
      });
    } }
  ] };

  // 2. Find and set up a product: "Navy hats with our logo on the front."
  J.hat = { id: 'hat', name: 'Find and set up a product', steps: [
    { id: 'find', label: 'Finding the hats', do: function (c, v) {
      var t = ' ' + (v.text || '').toLowerCase() + ' ';
      if (v.color === undefined) v.color = F.hatColors().filter(function (k) { return new RegExp('\\b' + k + '\\b').test(t); }).sort(function (a, b) { return b.length - a.length; })[0] || '';
      var hats = F.hats(v.color), src = { label: 'Shop all’s hats', href: 'shop.html?c=hats' };
      var named = hats.filter(function (h) { return t.indexOf(h.name.toLowerCase().replace(/^the /, '')) >= 0; });
      if (named.length === 1) v.style = named[0].style;
      v.hats = hats.map(function (h) { return { style: h.style, num: h.colorway.num }; });
      if (!hats.length) return c.say('None of the hats comes in ' + v.color + '. They come in ' + list(F.hatColors().slice(0, 8)) + ', and more.', { source: src, once: 'find' }).then(function () { return { end: true }; });
      var lead = v.color ? (hats.length === F.hats('').length ? 'Every hat style comes in ' + v.color + ':' : hats.length + ' hat styles come in ' + v.color + ':') : 'Here are the four hat styles:';
      return c.card('hats', (v.color ? v.color.charAt(0).toUpperCase() + v.color.slice(1) + ' hats' : 'Hats'), { color: v.color, hats: hats, source: src }, { once: 'hats' }).then(function () {
        return c.say(lead + ' ' + list(hats.map(function (h) { return h.name + ' (' + h.colorway.num + ' ' + h.colorway.name + ', ' + F.money(h.price) + ')'; })) + '.', { source: src, once: 'find' });
      });
    } },
    { id: 'style', label: 'Choosing a style', do: function (c, v) {
      if (v.style) return null;
      if (v.hats.length === 1) { v.style = v.hats[0].style; return null; }
      var hats = F.hats(v.color);
      return c.ask('style', 'Which style?', hats.map(function (h, k) { return { id: h.style, label: h.name + ', ' + h.colorway.num + ' ' + h.colorway.name + ', ' + F.money(h.price) + ' a hat', primary: k === 0 }; }))
        .then(function (id) { v.style = id; });
    } },
    { id: 'open', label: 'Opening the hat page', do: function (c, v) {
      var h = v.hats.filter(function (x) { return x.style === v.style; })[0] || { num: '001' };
      v.colorway = h.num;
      var name = window.HonorsHatStyles[v.style].name;
      return c.say('Opening ' + name + ' in ' + h.num + '.', { once: 'open' }).then(function () { return c.open('hat.html?style=' + v.style + '&colorway=' + v.colorway, name); });
    } },
    { id: 'deco', label: 'The front', page: 'hat.html', reopen: function (v) { return 'hat.html?style=' + v.style + '&colorway=' + v.colorway; }, do: function (c) {
      return D.waitFor(function () { return D.hat.choices().length; }, 8000, c).then(function () {
        var choices = D.hat.choices().map(function (x, k) { return { id: x.id, label: x.label, primary: k === 0 }; });
        return c.ask('deco', 'A patch or embroidery on the front?', choices);
      }).then(function (id) { return D.hat.setDeco(c, id); });
    } },
    { id: 'logo', label: 'Your logo on the front', page: 'hat.html', reopen: function (v) { return 'hat.html?style=' + v.style + '&colorway=' + v.colorway; }, do: function (c) {
      var lg = L.get();
      return (lg ? Promise.resolve() : c.say('I’ve left the sample logo on. Give me yours any time and I’ll put it on.', { once: 'nologo' })).then(function () {
        return D.designer.logoOn(c);
      }).then(function () {
        return D.show(c, D.designer.stage(), 'Your hat with your logo on the front');
      }).then(function () {
        var r = D.hat.read();
        return c.card('design', r.name, { product: 'hat', name: r.name, page: location.pathname.split('/').pop() + location.search,
          details: [['Colorway', r.colorway], ['Front', r.deco], ['Logo', r.logo], ['Quantity', r.qty + ' hats'], ['Total', r.total]] }, { once: 'design' });
      });
    } },
    { id: 'cart', label: 'Your cart', page: 'hat.html', reopen: function (v) { return 'hat.html?style=' + v.style + '&colorway=' + v.colorway; }, do: function (c) {
      var r = D.hat.read();
      return c.card('cart-question', 'Add these hats to your cart?', { what: r.name + ', ' + r.colorway + ', ' + r.deco.toLowerCase(), qty: r.qty + ' hats', total: r.total }, { once: 'cartq' }).then(function () {
        return c.ask('add', 'Add ' + r.qty + ' hats to your cart (' + r.total + '), or change something?', [{ id: 'yes', label: 'Add to cart', primary: true }, { id: 'change', label: 'Change something' }, { id: 'no', label: 'Not now' }]);
      }).then(function (a) {
        if (a === 'yes') return D.designer.add(c).then(function (line) { return c.say('Added to your cart: ' + r.qty + ' hats, design ' + (line && line.code || '') + '.', { source: { label: 'your cart', href: 'cart.html' } }); });
        if (a === 'change') return c.say('It’s yours: change the colorway, the quantity or anything on the page. Ask me when you want it added.');
        return c.say('Okay, nothing was added.');
      });
    } }
  ] };

  // 3. Logo help: the buyer drops a logo.
  J.logo = { id: 'logo', name: 'Logo help', steps: [
    { id: 'file', label: 'Your logo', do: function (c, v) {
      if (v.dropped && L.get()) return null;
      return c.ask('file', 'Drop your logo here, or choose a file (PNG, JPG or SVG).', [{ id: 'sample', label: 'Use the sample logo' }], { kind: 'file' }).then(function (a) {
        if (a === 'sample') return L.sample().then(function (s) { L.setOriginal(s); I.emit('logo', { name: s.name, use: 'original', data: s.data }); });
      });
    } },
    { id: 'read', label: 'Reading your logo', do: function (c) {
      var lg = L.get();
      if (!lg) throw Object.assign(new Error('no logo'), { agentMessage: 'I don’t have a logo to look at. Drop one here and I’ll start again.' });
      return L.analyze({ name: lg.original.name, data: lg.original.data, width: lg.width, height: lg.height, format: lg.format }).then(function (read) {
        L.update({ read: read });
        return c.card('logo-read', lg.original.name, read, { once: 'read' }).then(function () { return c.say(read.words, { once: 'read' }); });
      });
    } },
    { id: 'clean', label: 'Taking out the white background', do: function (c) {
      var lg = L.get(), read = lg.read || {};
      if (read.background !== 'white') {
        return c.say(read.background === 'clear' ? 'It already has no background, so there’s nothing to take out. I’ll use it as it is.' : 'It doesn’t sit on a plain white background, so I won’t clean it without guessing. I’ll use it as it is; Chuck can help with a clean-up.', { once: 'clean' });
      }
      return (lg.cleaned ? Promise.resolve(lg.cleaned) : L.clean(lg.original)).then(function (cl) {
        if (!lg.cleaned) L.update({ cleaned: cl });
        return c.card('logo-compare', 'Your logo, cleaned', { name: lg.original.name, original: lg.original, cleaned: cl }, { once: 'compare' }).then(function () {
          return c.say('I took out the plain white background around it, so only your logo is printed, not a white box. White inside the logo stays. The shape and colors are the same.', { once: 'clean' });
        }).then(function () {
          return c.ask('use', 'Which one shall I use?', [{ id: 'cleaned', label: 'The cleaned one', primary: true }, { id: 'original', label: 'My original' }]);
        }).then(function (use) { L.update({ use: use }); });
      });
    } },
    { id: 'everywhere', label: 'Your logo on every product', do: function (c) {
      var lg = L.get();
      return c.card('logo-products', 'Your logo on every product', { logo: { name: lg.name, data: lg.data }, products: L.products() }, { once: 'products' }).then(function () {
        return D.home.tryLogo(c);
      }).then(function () {
        return c.say('Here it is on every product. I’ll keep ' + lg.name + ' for your event pack and your hats. Each product page places it exactly and tells you if anything needs a look.', { once: 'keep' });
      });
    } }
  ] };

  // Another product: its page, the logo on, offer to add (the golf ball, tumbler, water bottle, towels, caddy kit).
  function pv(v) { return F.product(v.product) || F.product('ball'); }
  J.product = { id: 'product', name: 'Set up a product', steps: [
    { id: 'find', label: 'Finding the product', do: function (c, v) {
      var p = pv(v); v.product = p.id;
      return c.say(p.name + (p.kind ? ' (' + p.kind + ')' : '') + ', ' + p.priceText + (p.line.product === 'ball' ? '' : ' each') + '. I’ll open it and put your logo on.', { source: { label: 'Shop all', href: 'shop.html' }, once: 'find' });
    } },
    { id: 'open', label: 'Opening its page', do: function (c, v) { var p = pv(v); return c.open(p.page, p.name); } },
    { id: 'logo', label: 'Your logo on it', page: function (v) { return D.pageOf(pv(v).page); }, reopen: function (v) { return pv(v).page; }, do: function (c) {
      return D.designer.logoOn(c).then(function () { return D.show(c, D.designer.stage(), 'Your logo on it'); }).then(function () {
        var r = D.designer.read();
        return c.card('design', r.name, { product: pv(c.vars).id, name: r.name, page: location.pathname.split('/').pop() + location.search, details: [['Logo', r.logo], ['Quantity', r.each || r.qty], ['Total', r.total]] }, { once: 'design' });
      });
    } },
    { id: 'cart', label: 'Your cart', page: function (v) { return D.pageOf(pv(v).page); }, reopen: function (v) { return pv(v).page; }, do: function (c) {
      var r = D.designer.read();
      return c.ask('add', 'Add ' + (r.each || 'this design') + ' to your cart (' + r.total + ')?', [{ id: 'yes', label: 'Add to cart', primary: true }, { id: 'no', label: 'Not now' }]).then(function (a) {
        if (a !== 'yes') return c.say('Okay, nothing was added.');
        return D.designer.add(c).then(function (line) { return c.say('Added to your cart: design ' + (line && line.code || '') + '.', { source: { label: 'your cart', href: 'cart.html' } }); });
      });
    } }
  ] };

  // A hand-off to Chuck on its own (typed text the store's pages don't answer).
  J.handoff = { id: 'handoff', name: 'Hand-off to Chuck', steps: [
    { id: 'send', label: 'A note for Chuck', do: function (c, v) { return handoff(c, v.kind || 'quote', v.summary || {}).then(function (sent) { return { end: true, how: sent ? 'handoff' : 'finish' }; }); } }
  ] };

  // ---- The hand-off: the summary (who, what, how many, by when), then Send ----
  function handoff(c, kind, s) {
    var by = s.by ? F.dateWords(s.by) : 'No date yet';
    var sum = { kind: kind, who: s.who || 'You (your name and email go with it when you send)', what: s.what || '', qty: s.qty || 'Not said yet', by: by, words: s.words || '' };
    return c.card('handoff', (kind === 'product' ? 'Product request' : 'Quote request') + ' for Chuck', sum, { once: 'handoff' }).then(function () {
      return c.ask('send', 'Send this to Chuck?', [{ id: 'send', label: 'Send to Chuck', primary: true }, { id: 'cancel', label: 'Don’t send' }]);
    }).then(function (a) {
      if (a !== 'send') return c.say('Okay, nothing was sent.').then(function () { return false; });
      var extra = c.vars['@send:extra'] || {};
      Object.keys(extra).forEach(function (k) { if (extra[k]) sum[k] = extra[k]; });
      var e = { kind: kind, summary: sum, sent: true };
      I.record('handoff', e); I.emit('handoff', e);
      return c.say('Sent to Chuck as a ' + (kind === 'product' ? 'product request' : 'quote request') + ': ' + sum.what + ' (' + sum.qty + '), by ' + sum.by + '. He replies by email. (In this prototype nothing leaves the page.)').then(function () { return true; });
    });
  }

  function runStep(s, c) {
    if (s.do) return Promise.resolve(s.do(c, c.vars));
    return Promise.resolve();
  }

  // ---- The buyer's logo, dropped or picked ----
  function dropLogo(file) {
    var name = (file && file.name) || 'logo.png';
    if (!file) return;
    var bad = !/^image\/(png|jpeg|svg\+xml)$/.test(file.type || '') && !/\.(png|jpe?g|svg)$/i.test(name);
    var c = I.ctx();
    if (bad) { I.buyer(I.LINES.logo, 'file'); return c.say(/\.pdf$/i.test(name) ? 'I can’t read a PDF here. Upload it on a product’s page, where it’s checked for printing, or use a PNG, JPG or SVG.' : 'I can’t read that file as a logo. Use a PNG, JPG or SVG.'); }
    if (file.size > 25 * 1024 * 1024) { I.buyer(I.LINES.logo, 'file'); return c.say('That file is over 25 MB, the most a logo can be. Try a smaller copy.'); }
    return L.read(file).then(function (lg) {
      L.setOriginal(lg);
      I.emit('logo', { name: lg.name, use: 'original', data: lg.data });
      var S = I.st();
      I.buyer(I.LINES.logo, 'file');
      if (S.journey === 'logo' && S.ask && S.ask.key === 'file') { S.vars.dropped = true; I.answer('dropped', null, true); }
      else I.start('logo', { vars: { dropped: true }, quiet: true });
    }, function () { I.buyer(I.LINES.logo, 'file'); return c.say('I can’t open that file as an image. Try saving it again as a PNG or JPG.'); });
  }

  // ---- Typed text ----
  var STOP = { the: 1, a: 1, an: 1, on: 1, with: 1, my: 1, your: 1, it: 1, of: 1, to: 1, and: 1, or: 1, at: 1, for: 1, player: 1, hat: 0 };
  function stem(w) { return w.slice(0, 5); }
  function matchChoice(ask, t) {
    var yes = /\b(yes|yeah|yep|sure|ok|okay|please do|go ahead|add it|do it|send it)\b/.test(t), no = /\b(no|nope|not now|don'?t|later|cancel)\b/.test(t);
    var ids = (ask.choices || []).map(function (ch) { return ch.id; });
    if (no && ids.indexOf('no') >= 0) return 'no';
    if (no && ids.indexOf('cancel') >= 0) return 'cancel';
    if (yes && ids.indexOf('yes') >= 0) return 'yes';
    if (yes && ids.indexOf('send') >= 0) return 'send';
    var words = t.replace(/[^a-z0-9$ ]+/g, ' ').split(/\s+/).filter(Boolean), stems = words.map(stem);
    var best = null, bestScore = 0;
    (ask.choices || []).forEach(function (ch) {
      var toks = (String(ch.id).replace(/-/g, ' ') + ' ' + ch.label).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(function (w) { return w && w.length > 2 && !STOP[w] && !/^\d+$/.test(w); });
      var seen = {}, score = 0;
      toks.forEach(function (w) { if (seen[w]) return; seen[w] = 1; if (words.indexOf(w) >= 0 || stems.indexOf(stem(w)) >= 0) score++; });
      if (score > bestScore) { best = ch.id; bestScore = score; }
    });
    if (best) return best;
    var num = t.match(/\b(\d+)\b/);
    if (num && ids.indexOf(num[1]) >= 0) return num[1];
    return null;
  }
  function factSay(topic, prod) {
    var a = F.answer(topic, prod), c = I.ctx();
    if (!a) return cantAnswer('', null, null);
    return a.lines.reduce(function (p, line, k) { return p.then(function () { return c.say(line, { source: k === a.lines.length - 1 ? a.source : null }); }); }, Promise.resolve());
  }
  function cantAnswer(raw, qty, date, kind, what, lead) {
    var c = I.ctx(), busy = I.st().journey && I.st().journey !== 'handoff';
    // In the middle of a journey the note waits: starting it would end the journey.
    if (busy) return c.say((lead ? lead + ' ' : 'I can’t find that on the store’s pages, so I won’t guess. ') + 'When we’ve finished here, ask me again and I’ll write it up for Chuck.');
    return c.say(lead || 'I can’t find that on the store’s pages, so I won’t guess. Here’s a note for Chuck; send it and he replies by email.').then(function () {
      I.start('handoff', { quiet: true, vars: { kind: kind || 'quote', summary: { what: what || raw.slice(0, 140), qty: qty || '', by: date ? date.iso : '', words: raw } } });
    });
  }
  function route(raw) {
    var t = ' ' + raw.toLowerCase().replace(/[’']/g, '\'') + ' ', S = I.st();
    I.buyer(raw, 'typed');
    if (S.status === 'paused' && /\b(resume|carry on|continue|go on|go ahead|keep going|your turn|take over|hand(ing)? (it )?back)\b/.test(t)) return window.HonorsAgent.handBack();
    if (/^\s*(stop|cancel|never ?mind|quit)\b/.test(t) && S.journey && !(S.ask && matchChoice(S.ask, t))) return window.HonorsAgent.stop();
    if (S.ask && S.ask.kind !== 'file') { var m = matchChoice(S.ask, t); if (m) return I.answer(m, null, true); }
    var date = findDate(raw), qty = findQty(raw, date), prod = productIn(t), players = findPlayers(t), budget = findBudget(t);
    var c = I.ctx();
    if (prod === 'polo') {
      var what = /\bvests?\b/.test(t) ? 'Vests with your logo' : /quarter.?zips?/.test(t) ? 'Quarter-zips with your logo' : 'Polos with your logo';
      return cantAnswer(raw, qty, date, 'quote', what, 'Polos are priced by quote, since they’re ordered from the brand for each event, so there’s no price on the site for me to give. Here’s a quote request for Chuck.');
    }
    if (players || budget || /\b(event packs?|packs?|tournament|outing|scramble|member.guest|hosting|our event|golf day|field)\b/.test(t)) {
      return I.start('pack', { text: raw, quiet: true, vars: { players: players || null, date: date ? date.iso : undefined, budget: budget == null ? undefined : budget } });
    }
    var wanted = wantedThing(t);
    if (wanted && !prod) return cantAnswer(raw, qty, date, 'product', wanted.charAt(0).toUpperCase() + wanted.slice(1), 'The store doesn’t list ' + wanted + ', so I can’t tell you more about them. Chuck looks into products the store doesn’t list; here’s a product request for him.');
    if (/\b(minimum|minimums|min|moq|at least|how few|smallest order)\b/.test(t)) return factSay('minimums');
    if (/\b(discount|discounts|bulk|volume|price breaks?|cheaper|deal|savings)\b|% off|percent off/.test(t)) return factSay('discounts');
    if (/\bhow long\b|\blead time\b|\bturnaround\b|\bwhen will\b|\barrive\b|\bdeliver(y)?\b|\bneed (it|them) by\b|\bdeadline\b|\bin time\b/.test(t) || (date && !prod)) {
      var L2 = F.lead();
      if (date && !L2.ok(date.iso)) return c.say(F.dateWords(date.iso) + ' is sooner than the ' + L2.text + ' an order takes: the earliest date today is ' + F.dateWords(L2.earliest) + '. The store doesn’t offer rush orders.', { source: { label: 'your cart', href: 'cart.html' } })
        .then(function () { return cantAnswer(raw, qty, date, 'quote', (prod ? prod + ', ' : 'An order, ') + 'needed sooner than ' + L2.text, 'I can ask Chuck whether it’s possible. Here’s the note for him.'); });
      return factSay('lead');
    }
    if (/(embroider|patch|print|engrav|laser|decorat|stitch)/.test(t) && !/\blogo on\b/.test(t)) return factSay('decoration', prod === 'bottle' ? 'tumbler' : prod === 'caddy-towel' ? 'towel' : prod);
    if (prod === 'hat') return I.start('hat', { text: raw, quiet: true });
    if (/\blogo\b/.test(t) && !prod) return I.start('logo', { quiet: true });
    if (prod && prod !== 'hat') return I.start('product', { quiet: true, vars: { product: prod } });
    if ((/\borders?\b/.test(t) && /\b(where|status|track|tracking|shipped|arrived|placed)\b/.test(t)) || /\bmy orders?\b/.test(t)) {
      return c.say('Signed-in buyers see each order and where it is on My orders.', { source: { label: 'My orders', href: 'account-orders.html' } }).then(function () {
        return cantAnswer(raw, qty, date, 'quote', 'Where is my order?', 'If you’d rather ask, here’s a note for Chuck.');
      });
    }
    if (/\bquotes?\b|\binvoice\b|\bpurchase order\b/.test(t)) return c.say('Use Request a quote in your cart (or on the polo page) and Chuck replies with an invoice you can pay online. Nothing is ordered until you pay it.', { source: { label: 'the common questions on the home page', href: 'home.html#faq-title' } });
    if (/^\s*(hi|hello|hey|good (morning|afternoon|evening))\b/.test(t)) return c.say('Hi. Tell me about your event, the product you’re after, or drop your logo.');
    if (/\b(thanks|thank you|cheers)\b/.test(t)) return c.say('You’re welcome.');
    return cantAnswer(raw, qty, date);
  }

  J.runStep = runStep; J.route = route; J.dropLogo = dropLogo; J.handoffNow = handoff;
  J.parse = { findDate: findDate, findQty: findQty, findPlayers: findPlayers, findBudget: findBudget, matchChoice: matchChoice };
  I.journeys = J;
})();

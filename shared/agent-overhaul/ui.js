// Honors itself (step 1 of the overhaul): the circle in the bottom-right corner, the box it opens into, where its
// words sit while it works (next to the thing, the corner box, or a slim line along the bottom: the "words" switch),
// the ring on the control it is changing, undo on its last change, the list of its changes, the event brief, the
// type box, the mic, voice mode, a picture, and pointing. It draws only what the core and the story tell it; every
// element carries data-agent-ui so clicks inside it never count as the buyer taking over.
(function () {
  'use strict';
  var O = window.HonorsOverhaul; if (!O) return;
  var api = null, root, circle, box, log, choicesEl, examplesEl, input, nudgeEl, callout, lineEl, halo, tapEl, pointEl, veilEl;
  var near = null, lastSay = null, openAsk = null, listening = false, armed = false, autoT = null, lastTyped = 0, hideT = null;
  var working = false, lightEl = null, lit = null, stepped = false, pending = null, pendT = 0, dodging = false;   // stepped: the box stepped back on purpose   // working: Honors is changing something on the page right now
  function S() { return O.store.get(); }
  function save() { O.store.save(); }
  function sw(k) { return O.switches.get(k); }
  var esc = O.esc;

  var ICON = {
    mark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 5.5v13M16.5 5.5v13M7.5 11h9" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>',
    photo: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="9" cy="10" r="1.6" fill="currentColor"/><path d="M5 17.5l4.5-4.5 3 3 2.5-2.5 4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3.5" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M6 11.5a6 6 0 0 0 12 0M12 17.5v3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    voice: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 9.5h3l4-3.5v12l-4-3.5h-3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    point: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };
  // What it can do, shown when it opens with no conversation yet. The middle one carries the story's first line.
  var EXAMPLES = [
    { id: 'ask', verb: 'Ask', text: 'What’s the minimum for hats?' },
    { id: 'do', verb: 'Do it with me', text: 'Build our event hat and towel with me.' },
    { id: 'show', verb: 'Show me how', text: 'Show me how to do it myself.' }
  ];

  function build() {
    root = document.createElement('div');
    root.className = 'hx'; root.setAttribute('data-agent-ui', '');
    root.innerHTML =
      '<div class="hx-nudge" hidden><p></p><button type="button" class="hx-nudge-x" aria-label="Dismiss">' + ICON.x + '</button></div>' +
      '<button type="button" class="hx-circle" aria-label="Ask Honors" aria-expanded="false">' + ICON.mark + '</button>' +
      '<section class="hx-box" aria-label="Honors" hidden>' +
        '<header class="hx-head"><span class="hx-mark">' + ICON.mark + '</span>' +
          '<p class="hx-title"><strong>Honors</strong><span class="hx-status" aria-live="polite">Here to help</span></p>' +
          '<span class="hx-head-btns"><button type="button" class="hx-hb" data-view="brief" hidden>Your event</button>' +
          '<button type="button" class="hx-hb" data-view="changes" hidden>Changes <span data-n></span></button>' +
          '<button type="button" class="hx-min" aria-label="Close Honors">' + ICON.close + '</button></span></header>' +
        '<div class="hx-body">' +
          '<div class="hx-examples"><p class="hx-hello">I can answer questions, build it with you, or show you how.</p><ul>' +
            EXAMPLES.map(function (x) { return '<li><button type="button" data-ex="' + x.id + '"><strong>' + esc(x.verb) + '</strong><span>' + esc(x.text) + '</span></button></li>'; }).join('') +
          '</ul></div>' +
          '<ol class="hx-log"></ol>' +
          '<div class="hx-choices"></div>' +
          '<div class="hx-view" data-v="brief" hidden></div>' +
          '<div class="hx-view" data-v="changes" hidden></div>' +
        '</div>' +
        '<form class="hx-input" autocomplete="off">' +
          '<div class="hx-attach" hidden><img alt=""><span></span><button type="button" aria-label="Remove the picture">' + ICON.x + '</button></div>' +
          '<textarea rows="1" aria-label="Message Honors" placeholder="Tell me about your event"></textarea>' +
          '<div class="hx-tools">' +
            '<button type="button" class="hx-tool" data-tool="point" aria-pressed="false" title="Point at something on the page" hidden>' + ICON.point + '<span>Point</span></button>' +
            '<button type="button" class="hx-tool" data-tool="photo" title="Show me a picture">' + ICON.photo + '<span class="vh">Show me a picture</span></button>' +
            '<span class="hx-spacer"></span>' +
            '<button type="button" class="hx-tool hx-voice" data-tool="voice" aria-pressed="false" title="Voice mode">' + ICON.voice + '<span>Voice</span></button>' +
            '<button type="button" class="hx-tool hx-mic" data-tool="mic" aria-pressed="false" title="Talk to Honors">' + ICON.mic + '<span class="vh">Talk</span></button>' +
            '<button type="submit" class="hx-send" title="Send">' + ICON.send + '<span class="vh">Send</span></button>' +
          '</div></form>' +
      '</section>' +
      '<div class="hx-callout" hidden><p></p><button type="button" class="hx-undo" hidden>Undo</button><button type="button" class="hx-choice is-primary hx-next" hidden>Next</button><i class="hx-tail"></i></div>' +
      '<div class="hx-line" hidden><span class="hx-mark">' + ICON.mark + '</span><p></p><button type="button" class="hx-undo" hidden>Undo</button></div>' +
      '<div class="hx-halo" hidden></div><div class="hx-light" hidden></div>' +
      '<div class="hx-tap" hidden></div>' +
      '<div class="hx-point" hidden><span>This one</span></div>' +
      '<div class="hx-veil" hidden><p></p></div>';
    document.body.appendChild(root);
    circle = q('.hx-circle'); box = q('.hx-box'); log = q('.hx-log'); choicesEl = q('.hx-choices'); examplesEl = q('.hx-examples');
    input = q('textarea'); nudgeEl = q('.hx-nudge'); callout = q('.hx-callout'); lineEl = q('.hx-line'); halo = q('.hx-halo');
    tapEl = q('.hx-tap'); pointEl = q('.hx-point'); veilEl = q('.hx-veil'); lightEl = q('.hx-light');
    wire();
  }
  function q(sel) { return root.querySelector(sel); }

  // ---- Opening and closing ----
  function boxShown() { return !box.hidden; }
  function setOpen(v, keep) {
    if (!keep) { S().open = !!v; save(); }
    stepped = !v && !!keep;
    box.hidden = !v; circle.setAttribute('aria-expanded', String(!!v));
    root.classList.toggle('is-open', !!v);
    if (v) { hideNudge(); hideCallout(); hideLine(); placeBox(); scrollLog(); }
    syncWorking();
  }
  function openBox() { setOpen(true); }
  function closeBox() { setOpen(false); }
  // While it works, in "next to the thing" and "bottom line", the box steps back to the circle (it shows it's listening).
  function syncWorking() {
    var st = api ? api.state() : { status: 'idle' };
    if (st.status !== 'running') working = false;
    var tucked = working && sw('words') !== 'corner' && S().open && (S().view || 'talk') === 'talk';
    if (tucked && boxShown()) { box.hidden = true; root.classList.remove('is-open'); }
    if (!working && !dodging && S().open && box.hidden && !stepped && !veilEl.classList.contains('on')) { box.hidden = false; root.classList.add('is-open'); placeBox(); scrollLog(); hideCallout(); hideLine(); }
    circle.classList.toggle('is-listening', tucked || listening);
    circle.classList.toggle('is-paused', st.status === 'paused' && !boxShown());
  }

  // ---- The nudge: one quiet line by the closed circle ----
  function nudge(text) {
    if (boxShown()) return;
    nudgeEl.querySelector('p').textContent = text;
    nudgeEl.hidden = false; requestAnimationFrame(function () { nudgeEl.classList.add('on'); });
  }
  function hideNudge() { nudgeEl.classList.remove('on'); nudgeEl.hidden = true; }

  // ---- The conversation ----
  function addEntry(type, e, quiet) {
    var li = document.createElement('li');
    if (type === 'say') {
      li.className = 'hx-say'; li.dataset.id = e.id; if (e.line) li.dataset.line = e.line;
      li.innerHTML = '<p>' + esc(e.text) + (e.source && e.source.label ? ' <a class="hx-src" href="' + esc(e.source.href) + '">From ' + esc(e.source.label) + '</a>' : '') + '</p>';
    } else if (type === 'buyer') {
      var att = O.story && O.story.attachmentFor(e.text);
      if (e.via === 'click' && /^Done\.?$/.test(e.text)) return;
      if (e.via === 'click') { li.className = 'hx-did'; li.innerHTML = '<p>' + esc(e.text) + '</p>'; }
      else {
        li.className = 'hx-you' + (e.via === 'spoken' ? ' is-spoken' : '');
        li.innerHTML = (att ? '<img class="hx-att" src="' + esc(att.src) + '" alt="' + esc(att.alt) + '">' : '') + '<p>' + (e.via === 'spoken' ? '<span class="hx-spoke">' + ICON.mic + '</span>' : '') + esc(e.text) + '</p>';
      }
    } else return;
    log.appendChild(li);
    examplesEl.hidden = true;
    if (!quiet) { markUndo(); scrollLog(); }
  }
  function scrollLog() { var b = q('.hx-body'); b.scrollTop = b.scrollHeight; }
  function redraw() {
    log.innerHTML = '';
    var t = api.transcript(), st = api.state();
    t.forEach(function (x) { if ((x.type === 'say' && !/^nudge/.test(x.line || '')) || x.type === 'buyer') addEntry(x.type, x, true); });
    examplesEl.hidden = log.children.length > 0;
    markUndo();
    if (st.ask) showAsk(st.ask);
    if (st.status === 'paused') pausedChoices();
    scrollLog();
  }
  // Undo sits on its last change only, on the page that change was made.
  function markUndo() {
    var last = O.story && O.story.lastUndoable();
    root.querySelectorAll('.hx-log .hx-undo').forEach(function (b) { b.remove(); });
    [callout, lineEl].forEach(function (n) {
      var b = n.querySelector('.hx-undo'), on = !!last && !n.hidden && n.querySelector('p').textContent === O.story.LINE(last.line);
      b.hidden = !on; b.dataset.n = on ? last.n : '';
    });
    if (!last) return;
    var li = log.querySelector('li.hx-say[data-line="' + last.line + '"]:last-of-type') || [].slice.call(log.querySelectorAll('li.hx-say[data-line="' + last.line + '"]')).pop();
    if (!li) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'hx-undo'; b.textContent = 'Undo';
    b.addEventListener('click', function () { O.story.undo(last.n); });
    li.querySelector('p').appendChild(b);
  }

  // ---- Questions and the buyer's turn ----
  function showAsk(a) {
    openAsk = a; choicesEl.innerHTML = '';
    var turn = O.story && O.story.turn(a.key);
    var chips = (a.choices || []).filter(function (c) { return !c.script; }).slice(0, 3);
    chips.forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'hx-choice' + (c.primary ? ' is-primary' : ''); b.textContent = c.label;
      b.addEventListener('click', function () { answer(c.id, 'choice'); });
      choicesEl.appendChild(b);
    });
    if (turn && turn.kind === 'line') { input.value = turn.text; fit(); }
    if (turn && turn.kind === 'photo') { attach(turn.photo); input.value = turn.text; fit(); }
    if (turn && (turn.kind === 'click' || turn.kind === 'form' || turn.kind === 'move' || turn.kind === 'open')) {
      if (turn.button) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'hx-choice is-story'; b.textContent = turn.button;
        b.addEventListener('click', function () { if (O.story) O.story.perform(a.key); });
        if (turn.kind !== 'move' && turn.kind !== 'open') choicesEl.appendChild(b);
      }
    }
    var opens = !turn || (turn.kind !== 'move' && turn.kind !== 'open' && turn.kind !== 'click' && turn.kind !== 'next');
    if (opens && !S().ff) openBox();
    // The buyer's own move on the page (a click, a form): the box steps back so nothing is in the way, and the line
    // that asked for it stays next to the thing.
    if (turn && (turn.kind === 'click' || turn.kind === 'form' || turn.kind === 'next')) {
      if (boxShown()) setOpen(false, true);
      if (!S().ff && lastSay && near && near.nodeType === 1) setTimeout(function () {
        if (openAsk !== a) return;
        showCallout(lastSay.text, near);
        // A short tour: its Next sits with the line, next to the thing, so the box never covers what it shows.
        var nb = callout.querySelector('.hx-next'), ch = (a.choices || [])[0];
        if (turn.kind === 'next' && ch) { nb.hidden = false; nb.textContent = ch.label; nb.onclick = function () { nb.hidden = true; answer(ch.id, 'choice'); }; showCallout(lastSay.text, near); }
      }, 60);
    }
    scrollLog();
    syncTools();
    O.syncReview();
    scheduleAuto(a);
  }
  function clearAsk() { openAsk = null; choicesEl.innerHTML = ''; clearTimeout(autoT); O.syncReview(); }
  function answer(id, via) {
    var a = openAsk; if (!a) return;
    clearAsk(); input.value = ''; fit(); attach(null);
    api.answer(id, null, via || 'choice');
  }
  // The type box: the story's next line is already in it; anything else gets one polite answer.
  function submit(via) {
    var text = input.value.trim(); if (!text && !q('.hx-attach:not([hidden])')) return;
    var a = openAsk, turn = a && O.story && O.story.turn(a.key);
    if (turn && (turn.kind === 'line' || turn.kind === 'photo') && O.story.matches(turn, text)) {
      return answer(scriptId(a), via || 'typed');
    }
    var chip = a && (a.choices || []).filter(function (c) { return c.label.toLowerCase() === text.toLowerCase(); })[0];
    if (chip) return answer(chip.id, via || 'typed');
    input.value = ''; fit(); attach(null);
    api.heard(text, via || 'typed');
    api.reply(O.story ? O.story.LINE('off-story') : 'In this try-out I can follow the charity scramble; the real conversation comes next.', { line: 'off-story' });
    if (turn && turn.kind === 'line') setTimeout(function () { if (openAsk === a) { input.value = turn.text; fit(); } }, 900);
  }
  function scriptId(a) { var s = (a.choices || []).filter(function (c) { return c.script; })[0]; return s ? s.id : (a.choices[0] || {}).id; }
  function fit() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 88) + 'px'; }
  function attach(p) {
    var at = q('.hx-attach');
    if (!p) { at.hidden = true; return; }
    at.querySelector('img').src = p.src; at.querySelector('span').textContent = p.name; at.hidden = false;
  }

  // The buyer's part plays by itself (the "play" switch), or at once while a scene is being got ready.
  function scheduleAuto(a) {
    clearTimeout(autoT);
    var ff = !!S().ff;
    if (!ff && sw('play') !== 'auto') return;
    var k = O.k(), wait = ff ? 30 : 2200 * k;
    autoT = setTimeout(function tick() {
      if (openAsk !== a) return;
      if (!ff && (document.activeElement === input || Date.now() - lastTyped < 2500 || api.state().status === 'paused')) { autoT = setTimeout(tick, 1500); return; }
      var turn = O.story && O.story.turn(a.key);
      if (!turn) { var p = (a.choices || []).filter(function (c) { return c.primary; })[0] || a.choices[0]; if (p) answer(p.id, 'choice'); return; }
      if (turn.point && !ff) return pointAndSay(a, turn);
      if (turn.kind === 'line' || turn.kind === 'photo') {
        if (ff) return answer(scriptId(a), turn.via || 'typed');
        if (turn.via === 'spoken') return micListen(true);
        typeOut(turn.text, function () { if (openAsk === a) answer(scriptId(a), 'typed'); });
        return;
      }
      if (turn.kind === 'choice') return answer(turn.answer, 'choice');
      O.story.perform(a.key);
    }, wait);
  }
  // The buyer points at a control while they talk (mic on), or with the point button, then their words go with it.
  function pointAndSay(a, turn) {
    var el = document.querySelector(turn.point), k = Math.max(0.5, O.k()), talk = sw('point') === 'talk';
    if (!el) return answer(scriptId(a), turn.via || 'typed');
    setOpen(false, true);
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (talk) { listening = true; root.classList.add('is-listening'); syncWorking(); }
    else { armed = true; syncTools(); }
    setTimeout(function () {
      if (openAsk !== a) return;
      tap(el); showPoint(el); armed = false; syncTools();
      if (O.story) O.story.pointed(el);
    }, 1300 * k);
    setTimeout(function () {
      if (openAsk !== a) return;
      if (talk) { listening = false; root.classList.remove('is-listening'); syncWorking(); }
      answer(scriptId(a), talk ? 'spoken' : 'typed');
    }, 3000 * k);
  }
  function typeOut(text, done) {
    input.value = ''; var i = 0, k = Math.max(0.35, O.k());
    (function next() {
      if (!openAsk) return;
      input.value = text.slice(0, ++i); fit();
      if (i < text.length) setTimeout(next, 26 * k); else setTimeout(done, 500 * k);
    })();
  }

  // ---- The mic: in step 1 it shows it's listening, then the story's next line appears as if spoken ----
  function micListen(auto) {
    if (listening) { stopListening(); return; }
    listening = true; q('[data-tool="mic"]').setAttribute('aria-pressed', 'true'); root.classList.add('is-listening');
    input.value = ''; input.placeholder = 'Listening…'; fit(); syncWorking();
    var a = openAsk, turn = a && O.story && O.story.turn(a.key), k = Math.max(0.5, O.k());
    setTimeout(function () {
      if (!listening) return;
      stopListening();
      if (turn && (turn.kind === 'line' || turn.kind === 'photo') && openAsk === a) { input.value = turn.text; fit(); setTimeout(function () { if (openAsk === a) answer(scriptId(a), 'spoken'); }, 350 * k); }
      else if (!auto) { api.reply(O.story.LINE('off-story'), { line: 'off-story' }); }
    }, (sw('point') === 'talk' ? 2600 : 1600) * k);
  }
  function stopListening() {
    listening = false; root.classList.remove('is-listening');
    q('[data-tool="mic"]').setAttribute('aria-pressed', 'false'); input.placeholder = 'Tell me about your event'; syncWorking();
  }

  // ---- Pointing: a click on the page while talking (mic on), or after the point button ----
  function pointing() { return armed || (sw('point') === 'talk' && listening); }
  function onPointDown(e) {
    if (!e.isTrusted || !pointing()) return;
    if (e.target.closest && e.target.closest('[data-agent-ui]')) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if (e.type !== 'click') return;
    var t = O.story ? O.story.pointable(e.target) : e.target;
    showPoint(t);
    armed = false; syncTools();
    if (O.story) O.story.pointed(t);
  }
  function showPoint(el) {
    if (!el) return;
    var r = el.getBoundingClientRect();
    pointEl.style.cssText = 'left:' + (r.left - 6) + 'px;top:' + (r.top - 6) + 'px;width:' + (r.width + 12) + 'px;height:' + (r.height + 12) + 'px';
    pointEl.hidden = false; pointEl.classList.add('on');
    setTimeout(function () { pointEl.classList.remove('on'); setTimeout(function () { pointEl.hidden = true; }, 300); }, 2600 * Math.max(0.6, O.k()));
  }
  function syncTools() {
    var pb = q('[data-tool="point"]');
    pb.hidden = sw('point') !== 'button';
    pb.setAttribute('aria-pressed', String(armed));
    document.documentElement.classList.toggle('hx-pointing', armed);
    var v = q('[data-tool="voice"]'); v.setAttribute('aria-pressed', String(sw('voice') !== 'off'));
    v.title = sw('voice') === 'off' ? 'Voice mode' : 'Voice mode: on (' + ((O.voice.list().filter(function (x) { return x.id === sw('voice'); })[0] || {}).name || sw('voice')) + ')';
  }

  // ---- While it works: the ring on the control, and its words next to it, in the box, or along the bottom ----
  function rectOf(el) { var r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }
  function overlap(a, b) { return a && b && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function stageRect() { var s = document.querySelector('[data-hat-stage], [data-app-stage], .studio'); if (!s) return null; var r = rectOf(s); return r.w ? r : null; }
  function headerBottom() { var h = document.querySelector('header.hdr, .top'); if (!h) return 8; var r = h.getBoundingClientRect(); return Math.max(8, r.bottom); }
  function showCallout(text, el, undoN) {
    clearTimeout(hideT);
    callout.querySelector('p').textContent = text;
    var ub = callout.querySelector('.hx-undo'); ub.hidden = !undoN; ub.dataset.n = undoN || '';
    callout.hidden = false; callout.classList.remove('on', 'is-below', 'is-corner');
    var vw = window.innerWidth, vh = window.innerHeight, w = Math.min(320, vw - 32);
    callout.style.left = '0px'; callout.style.top = '0px'; callout.style.width = 'auto'; callout.style.maxWidth = w + 'px';
    var cw = callout.offsetWidth, ch = callout.offsetHeight, top, left, tailX;
    var r = el && el.isConnected ? rectOf(el) : null;
    if (r && r.w && r.y < vh && r.y + r.h > 0) {
      var st = stageRect(), minLeft = st ? st.x + st.w + 14 : 16, hb = headerBottom(), bottomLimit = vh - (O.bottomBar() || 0) - 8;
      top = r.y - ch - 14;
      if (top < hb + 6) { top = r.y + r.h + 14; callout.classList.add('is-below'); }
      if (top + ch > bottomLimit) { top = Math.max(hb + 6, r.y - ch - 14); callout.classList.remove('is-below'); }
      left = Math.max(minLeft, Math.min(r.x, vw - cw - 16));
      if (st && left < st.x + st.w && left + cw > st.x) left = Math.min(vw - cw - 16, st.x + st.w + 14);
      tailX = Math.max(14, Math.min(cw - 22, r.x + Math.min(r.w, 60) / 2 - left));
      callout.style.setProperty('--tail', tailX + 'px');
    } else {
      callout.classList.add('is-corner');
      var c = circle.getBoundingClientRect();
      top = c.top + c.height / 2 - ch / 2; left = c.left - cw - 14;
    }
    callout.style.left = Math.round(left) + 'px'; callout.style.top = Math.round(top) + 'px';
    requestAnimationFrame(function () { callout.classList.add('on'); });
  }
  function hideCallout() { callout.classList.remove('on'); callout.hidden = true; callout.querySelector('.hx-next').hidden = true; }
  // The bottom line sits in the empty middle of a designer page's own bar (between its total and its buttons), so it
  // covers nothing; on other pages, along the bottom edge.
  function placeLine() {
    var bar = document.querySelector('body > .bar'), sum = bar && bar.querySelector('.bar-summary'), act = bar && bar.querySelector('.actions');
    if (bar && sum && act && O.bottomBar()) {
      var a = sum.getBoundingClientRect(), b = act.getBoundingClientRect(), br = bar.getBoundingClientRect(), left = a.right + 28, width = Math.min(760, b.left - 28 - left);
      if (width > 300) { lineEl.style.cssText = 'left:' + Math.round(left + (b.left - 28 - left - width) / 2) + 'px;width:' + Math.round(width) + 'px;bottom:' + Math.round(window.innerHeight - br.top - br.height / 2 - 23) + 'px;transform:none'; return; }
    }
    lineEl.style.cssText = '';
  }
  function showLine(text, undoN) {
    placeLine();
    lineEl.querySelector('p').textContent = text;
    var ub = lineEl.querySelector('.hx-undo'); ub.hidden = !undoN; ub.dataset.n = undoN || '';
    lineEl.hidden = false; requestAnimationFrame(function () { lineEl.classList.add('on'); });
  }
  function hideLine() { lineEl.classList.remove('on'); lineEl.hidden = true; }
  var haloEl = null, haloRaf = 0;
  function haloAt(rv) { halo.style.cssText = 'left:' + (rv.x - 5) + 'px;top:' + (rv.y - 5) + 'px;width:' + (rv.w + 10) + 'px;height:' + (rv.h + 10) + 'px'; }
  function followHalo() {
    cancelAnimationFrame(haloRaf);
    (function tick() { if (!haloEl || halo.hidden) return; if (haloEl.isConnected && haloEl.ownerDocument === document) haloAt(rectOf(haloEl)); haloRaf = requestAnimationFrame(tick); })();
  }
  function showHalo(rv, action, el) {
    if (!rv || S().ff) return;
    haloEl = el || null; haloAt(rv);
    halo.hidden = false; halo.classList.remove('is-press'); halo.classList.add('on');
    if (action === 'click' || action === 'type') setTimeout(function () { halo.classList.add('is-press'); }, 260);
    if (haloEl) followHalo();
  }
  function hideHalo() { halo.classList.remove('on', 'is-press'); setTimeout(function () { if (!halo.classList.contains('on')) { halo.hidden = true; haloEl = null; } }, 260); }
  function flash(el) { if (!el) return; var r = rectOf(el); showHalo(r, 'click', el); setTimeout(hideHalo, 900); }
  // "Show me how" lights up the control the buyer should use next, and keeps it lit until they've used it.
  function light(el) {
    lit = el || null;
    if (!lit) { lightEl.classList.remove('on'); lightEl.hidden = true; return; }
    placeLight(); lightEl.hidden = false; requestAnimationFrame(function () { lightEl.classList.add('on'); });
  }
  function placeLight() { if (!lit) return; var r = rectOf(lit); lightEl.style.cssText = 'left:' + (r.x - 7) + 'px;top:' + (r.y - 7) + 'px;width:' + (r.w + 14) + 'px;height:' + (r.h + 14) + 'px'; }
  // The story's own buyer clicks show as a small grey ring, so it's clear it was "the buyer", not Honors.
  function tap(el) {
    if (!el || S().ff) return;
    var r = rectOf(el);
    tapEl.style.cssText = 'left:' + (r.x + r.w / 2 - 22) + 'px;top:' + (r.y + r.h / 2 - 22) + 'px';
    tapEl.hidden = false; tapEl.classList.remove('on'); void tapEl.offsetWidth; tapEl.classList.add('on');
    setTimeout(function () { tapEl.hidden = true; tapEl.classList.remove('on'); }, 900);
  }
  // The corner box: it never sits on the control being changed, the stage, or the hat's colours.
  function keepClear(extra) {
    var out = [], st = stageRect(); if (st) out.push(st);
    ['[data-colorways]', '.field.colorway .swatches'].forEach(function (sel) { var n = document.querySelector(sel); if (n) { var r = rectOf(n); if (r.w) out.push(r); } });
    if (extra) out.push(extra);
    return out;
  }
  // The colour swatches on a designer page (the hat's colours, the patch and edge colours, the towel's colours).
  function swatchRects() {
    if (!stageRect()) return [];
    return [].slice.call(document.querySelectorAll('.panel .swatches, [data-colorways]')).map(rectOf).filter(function (r) { return r.w && r.h; });
  }
  function clashes(br, dy, hb, bottom) {
    return swatchRects().some(function (r) {
      var y = r.y - dy, top = Math.max(y, hb), bot = Math.min(y + r.h, bottom);
      return bot > top && overlap({ x: r.x, y: top, w: r.w, h: bot - top }, br);
    });
  }
  function placeBox(target) {
    if (box.hidden) return;
    box.classList.remove('is-top');
    var br = rectOf(box), hb = headerBottom(), bottom = window.innerHeight - (O.bottomBar() || 0);
    // Waiting for the buyer: no swatch sits under the box. It scrolls the page (the stage is sticky; only the panel
    // moves) to the nearest place where none does, or steps back to the circle if there is none.
    if (!target && clashes(br, 0, hb, bottom)) {
      var max = document.documentElement.scrollHeight - window.innerHeight, y0 = window.scrollY, best = null;
      for (var d = 16; d <= 1800 && best == null; d += 16) {
        [d, -d].forEach(function (dy) { if (best == null && y0 + dy >= 0 && y0 + dy <= max && !clashes(br, dy, hb, bottom)) best = dy; });
      }
      if (best != null) window.scrollBy({ top: best, behavior: S().ff ? 'auto' : 'smooth' });
      else setOpen(false, true);
      return;
    }
    if (!keepClear(target).some(function (r) { return overlap(r, br); })) return;
    if (!target) return;
    // Working (the corner box): it moves to the top, or steps back to the circle while the change is made.
    box.classList.add('is-top'); br = rectOf(box);
    if (keepClear(target).some(function (x) { return overlap(x, br); })) { box.classList.remove('is-top'); dodging = true; box.hidden = true; root.classList.remove('is-open'); syncWorking(); if (lastSay) showCallout(lastSay.text, null); }
  }

  // ---- The brief and the list of its changes (views inside the box) ----
  function view(v) {
    var views = root.querySelectorAll('.hx-view');
    views.forEach(function (n) { n.hidden = n.dataset.v !== v; });
    log.hidden = choicesEl.hidden = !!v && v !== 'talk';
    if (v && v !== 'talk') examplesEl.hidden = true; else examplesEl.hidden = log.children.length > 0;
    root.querySelectorAll('.hx-hb').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === v)); });
    if (v === 'brief') drawBrief();
    if (v === 'changes') drawChanges();
    S().view = v || 'talk'; save();
    q('.hx-body').scrollTop = v && v !== 'talk' ? 0 : q('.hx-body').scrollHeight;
    if (v && v !== 'talk' && !boxShown()) openBox();
  }
  function drawBrief() {
    var b = S().brief, rows = [['Event', b.event], ['Where', b.place], ['When', b.when], ['Players', b.players], ['Colours', b.colours], ['Looking for', b.after], ['Budget', b.budget]];
    var n = q('.hx-view[data-v="brief"]');
    n.innerHTML = '<div class="hx-view-head"><h2>Your event</h2><button type="button" class="hx-back">Back to the conversation</button></div>' +
      '<p class="hx-view-note">What you’ve told me, kept on every page so I never ask twice.</p><dl class="hx-brief">' +
      rows.filter(function (r) { return r[1]; }).map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') +
      (b.logo ? '<div><dt>Logo</dt><dd class="hx-brief-logo"><img src="' + esc(b.logoSrc || '') + '" alt="">' + esc(b.logo) + '</dd></div>' : '') + '</dl>';
  }
  function drawChanges() {
    var list = S().changes.slice().reverse(), here = O.page;
    var n = q('.hx-view[data-v="changes"]');
    n.innerHTML = '<div class="hx-view-head"><h2>My changes</h2><button type="button" class="hx-back">Back to the conversation</button></div>' +
      (list.length ? '<ol class="hx-changes">' + list.map(function (c) {
        var on = c.page === here && !c.undone;
        return '<li class="' + (c.undone ? 'is-undone' : '') + '"><p><span class="hx-c-what">' + esc(c.label) + '</span><span class="hx-c-was">Was ' + esc(c.beforeName) + '</span></p>' +
          (c.undone ? '<span class="hx-c-note">Put back</span>' : on ? '<button type="button" class="hx-undo" data-n="' + c.n + '">Go back</button>' : '<span class="hx-c-note">On the ' + esc(c.pageName) + '</span>') + '</li>';
      }).join('') + '</ol>' : '<p class="hx-view-note">Nothing yet. Each change I make shows here, so you can go back to any of them.</p>');
  }
  function syncHead() {
    var b = S().brief, c = S().changes.filter(function (x) { return !x.undone; }).length;
    var bb = q('.hx-hb[data-view="brief"]'), cb = q('.hx-hb[data-view="changes"]');
    bb.hidden = !(b && b.event); cb.hidden = !S().changes.length; cb.querySelector('[data-n]').textContent = c || '';
    if (S().view === 'changes') drawChanges();
  }

  // ---- The words while it works, by event ----
  function onSay(e) {
    lastSay = e;
    if (e.line && /^nudge/.test(e.line)) { if (!S().ff && !boxShown()) nudge(e.text); return; }
    addEntry('say', e);
    if (S().ff) return;
    // A line about something on the page goes next to it (or along the bottom) and the box steps back; a line of
    // conversation stays in the box.
    var w = sw('words'), undoN = O.story && O.story.undoFor(e.line), onPage = near && near.nodeType === 1;
    if (onPage && w !== 'corner' && api.state().status === 'running') {
      working = true; syncWorking();
      if (w === 'beside') {
        var nr = near.getBoundingClientRect(), off = nr.bottom < headerBottom() || nr.top > window.innerHeight - (O.bottomBar() || 0) - 20;
        clearTimeout(pendT);
        if (off) { pending = { text: e.text, undoN: undoN }; var el0 = near; pendT = setTimeout(function () { if (pending) { showCallout(pending.text, el0, pending.undoN); pending = null; } }, 1600 * Math.max(0.5, O.k())); }
        else showCallout(e.text, near, undoN);
      } else showLine(e.text, undoN);
    } else if (!S().open || (S().view || 'talk') !== 'talk') {
      // Closed (or showing the brief or the list): the line sits by the circle.
      if (!boxShown() || (S().view || 'talk') !== 'talk') showCallout(e.text, null, undoN);
    } else {
      // A line of conversation: in the box.
      working = false; clearTimeout(pendT); pending = null; hideCallout(); hideLine();
      if (!boxShown()) setOpen(true, true);
    }
    e.wait(O.voice.say(e.text, e.line));
  }
  function onAct(e) {
    if (e.phase === 'before') {
      if (sw('words') !== 'corner' && !S().ff && (S().view || 'talk') === 'talk') { working = true; syncWorking(); }
      if (e.rect) showHalo(e.rect.viewport, e.action, e.target && !e.target.frame ? e.target.el : null);
      if (sw('words') === 'corner' && boxShown() && e.rect) placeBox(e.rect.viewport);
      var tgt = e.target && e.target.el;
      if (sw('words') === 'beside' && pending && tgt) { clearTimeout(pendT); showCallout(pending.text, tgt, pending.undoN); pending = null; }
      else if (sw('words') === 'beside' && !callout.hidden && tgt && (callout.classList.contains('is-corner') || (near !== tgt && near && near.nodeType === 1 && !near.contains(tgt)))) showCallout(callout.querySelector('p').textContent, tgt, callout.querySelector('.hx-undo').dataset.n);
      e.wait(new Promise(function (r) { setTimeout(r, S().ff ? 0 : 280); }));
    } else {
      hideHalo();
      if (dodging) { dodging = false; hideCallout(); if (S().open && box.hidden && api.state().status !== 'paused') setOpen(true, true); }
      if (sw('words') === 'corner') placeBox();
    }
  }
  function onStatus(e) {
    syncWorking();
    q('.hx-status').textContent = { idle: 'Here to help', running: 'Working', waiting: 'Your turn', paused: 'Paused', done: 'Here to help' }[e.status] || 'Here to help';
    if (e.status === 'running') { clearTimeout(hideT); }
    if (e.status === 'paused') { hideCallout(); hideLine(); }
    if (e.status === 'waiting') { var t = api.state().ask, tk = t && O.story && O.story.turn(t.key); if (!tk || (tk.kind !== 'click' && tk.kind !== 'form' && tk.kind !== 'next')) { hideCallout(); hideLine(); } }
    if (e.status !== 'running') hideHalo();
    if ((e.status === 'idle' || e.status === 'done') && !S().ff) { hideT = setTimeout(function () { hideCallout(); hideLine(); }, 5000); }
    O.syncReview();
  }
  // The buyer took over: it stops at once and follows ("White it is. Carry on from here?").
  function onControl(e) {
    if (e.who !== 'buyer') { choicesEl.querySelectorAll('[data-local]').forEach(function (b) { b.remove(); }); return; }
    O.voice.stop(); hideHalo(); hideCallout(); hideLine();
    if (!S().open) S().open = true;
    openBox();
    var line = O.story ? O.story.followLine(e.target, e.reason) : { text: 'I’ve stopped. Carry on from here?', line: 'follow-stopped' };
    api.reply(line.text, { line: line.line });
    pausedChoices();
  }
  function pausedChoices() {
    choicesEl.querySelectorAll('[data-local]').forEach(function (b) { b.remove(); });
    [['Carry on', true], ['I’ll take it from here', false]].forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'hx-choice' + (c[1] ? ' is-primary' : ''); b.dataset.local = '1'; b.textContent = c[0];
      b.addEventListener('click', function () {
        choicesEl.querySelectorAll('[data-local]').forEach(function (x) { x.remove(); });
        api.heard(c[0] + '.', 'choice');
        if (c[1]) api.handBack();
        else { api.reply(O.story.LINE('follow-yours'), { line: 'follow-yours' }); keepCarryOn(); }
      });
      choicesEl.appendChild(b);
    });
    scrollLog();
    if (sw('play') === 'auto' && !S().ff) {
      clearTimeout(autoT);
      autoT = setTimeout(function () { var b = choicesEl.querySelector('[data-local].is-primary'); if (b && api.state().status === 'paused' && O.story && O.story.autoCarryOn()) b.click(); }, 3200 * O.k());
    }
  }
  function keepCarryOn() {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'hx-choice'; b.dataset.local = '1'; b.textContent = 'Carry on';
    b.addEventListener('click', function () { b.remove(); api.heard('Carry on.', 'choice'); api.handBack(); });
    choicesEl.appendChild(b);
  }

  // ---- Wiring ----
  function wire() {
    circle.addEventListener('click', function () {
      if (boxShown()) return closeBox();
      openBox();
      if (O.story) O.story.circleOpened();
    });
    nudgeEl.addEventListener('click', function (e) {
      if (e.target.closest('.hx-nudge-x')) { hideNudge(); return; }
      openBox(); if (O.story) O.story.circleOpened();
    });
    q('.hx-min').addEventListener('click', closeBox);
    root.addEventListener('click', function (e) {
      var u = e.target.closest('.hx-undo[data-n]');
      if (u && u.dataset.n && O.story) { O.story.undo(+u.dataset.n); return; }
      var hb = e.target.closest('.hx-hb'); if (hb) { view(S().view === hb.dataset.view ? 'talk' : hb.dataset.view); return; }
      if (e.target.closest('.hx-back')) { view('talk'); return; }
      var ex = e.target.closest('[data-ex]');
      if (ex) {
        var t = O.story && openAsk && O.story.turn(openAsk.key);
        if (ex.dataset.ex === 'show') { if (O.story) O.story.howto(); return; }
        if (ex.dataset.ex === 'do' && t && t.kind === 'line') { input.value = t.text; fit(); input.focus(); return; }
        input.value = EXAMPLES.filter(function (x) { return x.id === ex.dataset.ex; })[0].text; fit(); input.focus();
      }
    });
    q('.hx-callout .hx-undo').addEventListener('click', function (e) { var n = +e.currentTarget.dataset.n; if (n && O.story) O.story.undo(n); });
    q('.hx-line .hx-undo').addEventListener('click', function (e) { var n = +e.currentTarget.dataset.n; if (n && O.story) O.story.undo(n); });
    q('.hx-input').addEventListener('submit', function (e) { e.preventDefault(); submit(); });
    input.addEventListener('keydown', function (e) { lastTyped = Date.now(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } });
    input.addEventListener('input', fit);
    q('[data-tool="mic"]').addEventListener('click', function () { micListen(false); });
    q('[data-tool="voice"]').addEventListener('click', function () {
      O.switches.set('voice', sw('voice') === 'off' ? (O.switches.get('lastVoice') || 'standin') : 'off');
      if (sw('voice') !== 'off' && lastSay) O.voice.say(lastSay.text, lastSay.line); else O.voice.stop();
    });
    q('[data-tool="point"]').addEventListener('click', function () { armed = !armed; syncTools(); });
    q('[data-tool="photo"]').addEventListener('click', function () {
      var t = openAsk && O.story && O.story.turn(openAsk.key);
      if (t && t.kind === 'photo') { attach(t.photo); input.value = t.text; fit(); return; }
      api.heard('(a picture)', 'typed');
      api.reply(O.story.LINE('off-photo'), { line: 'off-photo' });
    });
    q('.hx-attach button').addEventListener('click', function () { attach(null); });
    ['pointerdown', 'mousedown', 'click'].forEach(function (t) { window.addEventListener(t, onPointDown, true); });
    // The buyer's own clicks on the page: the story keeps them (they're never undone) and names them.
    window.addEventListener('click', function (e) {
      if (!e.isTrusted || (e.target.closest && e.target.closest('[data-agent-ui]'))) return;
      if (O.story) O.story.buyerClicked(e.target);
    }, true);
    O.switches.on(function (k) {
      if (k === 'point') { armed = false; syncTools(); }
      if (k === 'voice') { syncTools(); if (sw('voice') === 'off') O.voice.stop(); }
      if (k === 'words') { hideCallout(); hideLine(); syncWorking(); }
      if (k === 'speed' && api) O.pace(api);
      if (k === 'play' && openAsk) scheduleAuto(openAsk);
    });
    window.addEventListener('resize', function () { placeBox(); placeLight(); });
    window.addEventListener('scroll', function () { placeLight(); }, { passive: true });
  }

  // ---- The veil while a scene is got ready (review links), and the hint for the review controls ----
  function veil(text) {
    if (!text) { veilEl.classList.remove('on'); veilEl.hidden = true; syncWorking(); return; }
    veilEl.querySelector('p').textContent = text; veilEl.hidden = false; veilEl.classList.add('on');
    box.hidden = true; hideCallout(); hideLine(); hideNudge();
  }
  function hint() {
    if (!api) return '';
    var st = api.state(), t = st.ask && O.story && O.story.turn(st.ask.key);
    if (st.status === 'paused') return 'Next: Carry on, or take it from here.';
    if (!t) return st.ask ? 'Next: the buyer answers.' : '';
    return 'Next: ' + t.hint;
  }

  function init(a) {
    api = a;
    build();
    O.pace(api);
    api.on('say', onSay);
    api.on('buyer', function (e) { addEntry('buyer', e); });
    api.on('ask', function (e) { showAsk({ id: e.id, key: e.key, question: e.question, kind: e.kind, choices: e.choices }); });
    api.on('answered', function () { clearAsk(); });
    api.on('act', onAct);
    api.on('status', onStatus);
    api.on('control', onControl);
    api.on('journey', function (e) { if (e.phase !== 'start') { clearAsk(); syncWorking(); O.syncReview(); } });
    redraw();
    syncHead(); syncTools();
    if (S().open && !S().ff) setOpen(true, true);
    if (S().view && S().view !== 'talk') view(S().view);
    onStatus({ status: api.state().status });
  }

  O.ui = {
    init: init, near: function (el) { near = el || null; }, nudge: nudge, openBox: openBox, closeBox: closeBox, view: view,
    syncHead: syncHead, tap: tap, showPoint: showPoint, veil: veil, hint: hint, redraw: redraw, markUndo: markUndo,
    isOpen: boxShown, typeOut: typeOut, flash: flash, light: light, micListen: micListen, answerOpen: function (id, via) { answer(id, via); },
    openAsk: function () { return openAsk; }, armPoint: function (v) { armed = !!v; syncTools(); }
  };
})();

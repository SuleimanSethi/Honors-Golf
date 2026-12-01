// The buyer's agent: the shared core (UI-17, task 33; spec AI-5, D-128). Design note:
// docs/superpowers/specs/2026-11-24-agent-concepts-design.md, Part 1. Scripted (no AI, nothing sent anywhere).
// Loaded on every store page by a-clean/header.js. It runs in the top window only: the designers that the packs page
// shows in frames load header.js too, and the core drives them from the top (same origin).
//
// ===================================================================================================================
// THE CONTRACT (what a concept builds on; this is the whole interface, keep it true to the code)
// ===================================================================================================================
// The core has no look of its own. It runs three journeys on the real pages and tells a concept, through events,
// what to show. A bare test panel (shared/agent/panel.js) uses only what is listed here; a concept switches it off.
//
// GETTING THE AGENT
//   window.HonorsAgent exists as soon as agent.js has run, but its journeys work only after `ready`. Scripts that may
//   run first push a function instead:  (window.HonorsAgentQueue = window.HonorsAgentQueue || []).push(fn)
//   Every queued fn, and HonorsAgent.ready(fn), is called once with the agent when the core has booted on this page
//   (immediately if it already has). The core never runs inside a frame (window.top !== window).
//
// A CONCEPT REGISTERS (this switches the test panel off on every page while it's registered)
//   HonorsAgent.register({ name: 'spotlight', sayOnPause })  -> the agent; emits `concept`. Call it on every page load.
//                        sayOnPause: false = the concept says its own line when the buyer takes over (see CONTROL).
//   Mark every element of the concept's own UI with the attribute  data-agent-ui : the buyer's clicks, keys and wheel
//   inside it never count as "taking back control" (see CONTROL).
//
// METHODS
//   start(id, opts?)     Start a journey (ids below). Stops any journey running.
//                        opts: { text } the buyer's words (default: LINES[id], shown as the buyer's line; 'logo' and
//                        'product' say nothing for the buyer), { quiet: true } don't show text as the buyer's line,
//                        { vars } preset facts, e.g. { product: 'towel' } for 'product', { players: 120, budget: 60,
//                        date: '2027-05-02' } for 'pack'.
//   say(text)            The buyer typed text. It answers the open question when it matches a choice (or "yes"/"no"),
//                        resumes on "resume"/"carry on", stops on "stop"; else it is matched to a journey (the LINES
//                        and close variants), to a fact answer (minimums, order discounts, lead time, decoration
//                        types; each names its source page), or handed to Chuck with a written summary.
//   answer(choiceId, extra?, via?)  Answer the open question (state().ask). extra: for the hand-off card, edited
//                        fields { who, what, qty, by }. via: how the buyer's line came ('choice' default, 'typed',
//                        'spoken', 'link'), passed on in the `buyer` event.
//   define(id, journey)  Add a concept's own journey: { name, steps: [{ id, label, page?, reopen?, do(c, vars) }] }.
//                        page: the page the step runs on ('hat.html'; or a function of vars); reopen: the address to
//                        open for it. do(c) gets the tools the core's own journeys use: c.say(text, { once, line,
//                        source }), c.ask(key, question, choices, { kind }), c.act({ el, action, label, run }),
//                        c.open(href, label, { again }), c.card(type, title, data), c.sleep(ms), c.gate(), c.check(),
//                        c.alive(), c.pace(), c.progress(label), c.vars. It may return { goto: stepId } or { end }.
//                        c.open goes on with the next step on the new page; with { again: true } the same step runs
//                        again there.
//                        Started with start(id, opts) like the others. Call it on every page load; a journey under
//                        way when the page loaded resumes once it is defined.
//   reply(text, opts?)   The agent says one line now, outside any step (e.g. an answer to typed text the journey
//                        doesn't use). opts: { line, source } as for c.say.
//   heard(text, via?)    Show the buyer's line (emits `buyer`, kept in the transcript) without acting on it, unlike
//                        say(text), which routes it to a journey. via as for answer.
//   dropLogo(file)       The buyer dropped or picked a logo (File/Blob). Starts the 'logo' journey, or answers it.
//   takeControl(el?)     The buyer takes over (same as their own click on the page while the agent acts; el: the
//                        element they clicked, passed on in the `control` event). Alias pause().
//   handBack()           The buyer hands control back; the journey carries on where it stopped. Alias resume().
//   stop()               End the journey here (nothing more is done).
//   reset()              Forget everything: journey, transcript and logo (sessionStorage keys below).
//   setSpeed(s)          'human' (default: a visible pace) | 'fast' (checks) | an object overriding any of the pace
//                        values in ms: { say, card, act, show, step, scroll, perChar }. Kept across page loads.
//   state()              { status, control, journey: { id, name, step, of, label } | null, ask | null, acting | null,
//                          speed, logo: { name, use } | null, concept }
//                        status: 'idle' | 'running' | 'waiting' (for the buyer's answer) | 'paused' | 'done'
//                        control: 'agent' | 'buyer'.  acting: the `act` in progress ({ action, label, rect }) or null.
//   transcript()         Everything said and shown so far in this visit, oldest first, to redraw after a page load:
//                        [{ type: 'say'|'buyer'|'card'|'ask'|'answered'|'handoff', ...the event's fields }].
//   logo()               The buyer's logo, kept for all journeys: { name, data, use: 'cleaned'|'original',
//                        original: { name, data }, cleaned: { name, data } | null, read } | null.  data = a data: URL.
//   facts                The facts layer (read only; every number comes from cart.js, pack-flow.js and
//                        hat-colorways.js): price(line), priceText(line), packFit(players, budget), navyHats(),
//                        hats(color), hatColors(), product(id), lead() -> { days, text, earliest, ok(iso) },
//                        discount(amount) -> { pct, from, off, final } | null, PRINTED (D-234), money(n),
//                        dateWords(iso), answer(topic: 'minimums'|'discounts'|'lead'|'decoration', product?)
//                        -> { lines, source }.
//   rect(el)             { page: {x,y,w,h}, viewport: {x,y,w,h} } for any element, also inside the packs page's frame
//                        (frame offset added), in the top window's CSS pixels.
//   page()               { name: 'pack.html', kind: 'home'|'shop'|'packs'|'pack'|'designer'|'cart'|'other', product }
//   panel(show)          Show (true) or hide (false) the bare test panel; panel() tells whether it is on the page.
//   on(type, fn) -> off(); off(type, fn); once(type, fn); ready(fn)
//   LINES                The buyer's fixed lines, the same in every concept:
//                          pack: "We're hosting 120 players on May 2, about $60 a player."
//                          hat:  "Navy hats with our logo on the front."
//                          logo: "Here's our logo." (shown when a logo is dropped)
//   JOURNEYS             [{ id, name, of }]: 'pack', 'hat', 'logo', 'product', 'handoff' (of = number of steps), and
//                        any journey a concept defined.
//
// EVENTS  on(type, fn): fn(e). Every e has { type, at (ms), journey (id or null) } and e.wait(promise): a listener may
// hand back a promise (an animation, a typed-out line, a cursor glide) and the agent waits for it (up to 8 s) before
// it goes on. Only say, card, ask, act (phase 'before') and open are waited on.
//   ready      { page, state, transcript }               the core booted on this page (journeys resume after it)
//   say        { id, text, source: { label, href } | null, line }  the agent speaks; source = the page a fact is from;
//                                                        line = the line's stable id (for recorded voices) or null
//   buyer      { id, text, via: 'typed'|'choice'|'file'|'link'|'spoken' }  the buyer's line (also for review links)
//   card       { id, card: { type, title, data } }               something to show (types below)
//   ask        { id, key, question, kind: 'choice'|'file', choices: [{ id, label, primary? }] }
//              the agent waits for answer(choiceId) (or dropLogo for kind 'file'). After a page load an open question
//              is asked again with the same id: treat it as the same question.
//   answered   { id, key, choice, label }
//   act        { id, phase: 'before'|'after', action: 'click'|'type'|'upload'|'show', label,
//                target: { el, frame: boolean, description }, rect: { page, viewport } }
//              'before' fires once the element is scrolled into view, before the agent touches it; 'after' once the
//              page has reacted (rect measured again). 'show' = the agent points at something without changing it
//              (a product with the logo on it); it holds for pace.show.
//   open       { href, label }                           the agent is about to open another page (state is saved)
//   progress   { journey, name, step, of, label }        step n of m of the journey; label says what it is doing
//   status     { status, control }
//   control    { who: 'buyer'|'agent', reason, target }  'buyer': the buyer took back control (the agent paused);
//                                                        'agent': they handed it back (the agent carries on).
//                                                        target: the element the buyer clicked or typed in, or null
//   journey    { phase: 'start'|'finish'|'stop'|'handoff', id, name }   'handoff': it ended with a note sent to Chuck
//   handoff    { kind: 'quote'|'product', summary: { who, what, qty, by, words }, sent: true }   sent to Chuck
//   logo       { name, use, data }                       the buyer's logo changed (kept for every journey)
//   concept    { name }
//   error      { message }                               a step couldn't be done on this page (the agent says so)
//
// CARD TYPES (card.type: card.data)
//   'event'          { players, date: { iso, words } | null, budget | null }
//   'date'           { iso, words, ok, earliest: { iso, words }, lead }          lead = '5 weeks' (cart.js)
//   'packs'          { players, budget, packs: [{ id, name, products: [{ group, groupName, id, name, price, priceText,
//                      changed, firstName, firstPrice }], each, defaultEach, total, discount: { pct, off } | null,
//                      final, fits, nextUp, adds: [noun], addsTo }], fits: [id], nextUp: id | null, source }
//   'total'          { pack, name, players, each, total, discount: { pct, off } | null, final, note }
//   'pack-summary'   { pack, players, lines: [{ name, detail, total }], each, subtotal, discount, total }  (as the page shows them)
//   'hats'           { color, hats: [{ style, name, kind, colorway: { num, name, swatch }, img, price, priceText }], source }
//   'design'         { product, name, page, details: [[label, value]] }          a product set up on its page
//   'cart-question'  { what, qty, total }                                       before "Add ... to your cart?"
//   'logo-read'      { name, width, height, format, shape, background, colors: [{ name, hex, share }], words }
//   'logo-compare'   { name, original: { name, data }, cleaned: { name, data } }
//   'logo-products'  { logo: { name, data }, products: [{ id, name, img, page, box: { x, y, w, h } (% of the picture),
//                      round }] }   the logo on every product at once (a preview, as the home page's Try your logo)
//   'handoff'        { kind, who, what, qty, by, words }                         the summary for Chuck, before sending
//
// JOURNEY IDS, ASK KEYS AND CHOICE IDS (the same in every concept)
//   'pack'    Build an event pack: asks 'pack' (choice ids are pack ids: the ones that fit, cheapest first, then the
//             next one up; for 120 players at $60: 'turn', 'first-tee', 'looper'), on a hat in the pack
//             'packDeco:<step n>' ('patch-fabric' | 'patch-pvc' | 'embroidery'), then 'addPack' ('yes' | 'no').
//             Only if the line lacks them: 'players' ('72' | '120' | '144'), 'budget' ('40' | '60' | '80' | 'none');
//             if the date is sooner than the lead time: 'tooSoon' ('chuck' | 'go').
//   'hat'     Find and set up a product: asks 'style' ('the-origin' | 'the-local' | 'the-axis' |
//             'the-performance-dad'; skipped when the line names one), 'deco' ('patch-fabric' | 'patch-pvc' |
//             'embroidery', read from the page's own chips), 'add' ('yes' | 'change' | 'no').
//   'logo'    Logo help: asks 'file' (kind 'file'; choice 'sample' uses the sample Pinecrest logo; skipped when the
//             journey starts from dropLogo), 'use' ('cleaned' | 'original') when a plain white background was taken out.
//   'product' Set up another product (vars.product: 'ball' | 'tumbler' | 'bottle' | 'towel' | 'caddy-towel' |
//             'caddy-kit'): opens its page, puts the logo on, asks 'add' ('yes' | 'no').
//   'handoff' A note for Chuck on its own (typed text the store's pages don't answer, polos, a product it doesn't
//             list): a 'handoff' card, then asks 'send' ('send' | 'cancel'). Inside other journeys the same card and
//             ask appear (e.g. after 'tooSoon'). While another journey is under way, typed text that needs Chuck is
//             answered in words only (starting the note would end that journey).
//   Nothing goes in the cart without a 'yes'.
//
// CONTROL
//   While status is 'running', the buyer's own click, key press or mouse wheel on the page (not inside [data-agent-ui])
//   pauses the agent: status 'paused', control 'buyer', a `control` event (with the element), and the agent says so
//   (unless the concept registered with sayOnPause: false and says its own line). handBack() resumes
//   from where it stopped (on another page it reopens the page it needs). While idle or waiting, the buyer's input
//   changes nothing. In the idle state the core covers nothing: it draws nothing at all (only the test panel does).
//
// REVIEW LINKS (any store page; the core reads the address the page was opened with, then removes its own words)
//   ?agent=pack | hat | logo         start that journey with the buyer's fixed line
//   ?agent=product&product=towel     the 'product' journey for ball, tumbler, bottle, towel, caddy-towel, caddy-kit
//   ?agent=reset                     forget the journey, transcript and logo
//   &speed=fast | human              the pace;  ?agent-panel=open | off  the test panel opened, or hidden
//
// STATE (sessionStorage, like the cart and the pack): 'honors-agent' (the journey), 'honors-agent-log' (the
// transcript), 'honors-agent-logo' (the logo). The packs page keeps its own pack in 'honors-pack' (pack-flow.js).
// ===================================================================================================================
(function () {
  'use strict';
  if (window.top !== window || window.HonorsAgent) return;
  var SRC = (document.currentScript && document.currentScript.src) || new URL('../shared/agent/agent.js', location.href).href;
  var KEY = 'honors-agent', LOG_KEY = 'honors-agent-log', MAX_LOG = 120;
  var PACES = {
    human: { say: 650, card: 450, act: 420, show: 1300, step: 220, scroll: 380, perChar: 14 },
    fast: { say: 0, card: 0, act: 0, show: 30, step: 0, scroll: 0, perChar: 0 }
  };
  var LINES = {
    pack: 'We’re hosting 120 players on May 2, about $60 a player.',
    hat: 'Navy hats with our logo on the front.',
    logo: 'Here’s our logo.'
  };

  // ---- Events ----
  var listeners = {}, seq = 0, booted = false, readyFns = [];
  function on(type, fn) { (listeners[type] = listeners[type] || []).push(fn); return function () { off(type, fn); }; }
  function off(type, fn) { listeners[type] = (listeners[type] || []).filter(function (f) { return f !== fn; }); }
  function once(type, fn) { var o = on(type, function (e) { o(); fn(e); }); return o; }
  function emit(type, payload) {
    var e = Object.assign({ type: type, at: Date.now(), journey: st.journey || null }, payload || {}), waits = [];
    e.wait = function (p) { if (p && typeof p.then === 'function') waits.push(p); };
    (listeners[type] || []).slice().concat(listeners['*'] || []).forEach(function (fn) {
      try { fn(e); } catch (err) { if (window.console) console.warn('HonorsAgent listener (' + type + '):', err); }
    });
    e._waits = waits;
    return e;
  }
  function emitWait(type, payload) {
    var e = emit(type, payload);
    if (!e._waits.length) return Promise.resolve(e);
    var cap = new Promise(function (r) { setTimeout(r, 8000); });
    return Promise.race([Promise.all(e._waits.map(function (p) { return p.catch(function () {}); })), cap]).then(function () { return e; });
  }

  // ---- State across page loads ----
  function load(key, fallback) { try { var v = JSON.parse(sessionStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function store(key, v) { try { sessionStorage.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; } }
  var st = fresh(load(KEY, null));
  function fresh(s) {
    s = s && typeof s === 'object' ? s : {};
    return { journey: s.journey || null, step: s.step || 0, vars: s.vars || {}, run: s.run || 0, status: s.status || 'idle',
      control: s.control || 'agent', ask: s.ask || null, speed: s.speed || 'human', pace: s.pace || null, said: s.said || {} };
  }
  function save() { store(KEY, st); }
  var log = load(LOG_KEY, []);
  if (!Array.isArray(log)) log = [];
  // The transcript keeps the logo as a reference, not its picture (a picture can be large; sessionStorage is small).
  function pack(v) { return JSON.parse(JSON.stringify(v, function (k, x) { return typeof x === 'string' && x.length > 2048 && /^data:/.test(x) && I.logoRef ? I.logoRef(x) : x; })); }
  function unpack(v) { return JSON.parse(JSON.stringify(v), function (k, x) { return typeof x === 'string' && /^@logo:/.test(x) && I.logoData ? I.logoData(x) : x; }); }
  function record(type, e) {
    var entry = { type: type };
    Object.keys(e).forEach(function (k) { if (k !== 'wait' && k !== '_waits' && k !== 'type') entry[k] = e[k]; });
    if (type === 'ask') { log = log.filter(function (x) { return !(x.type === 'ask' && x.id === e.id); }); }
    log.push(pack(entry));
    if (log.length > MAX_LOG) log = log.slice(-MAX_LOG);
    if (!store(LOG_KEY, log)) { log = log.slice(-30); store(LOG_KEY, log); }
  }

  // ---- Pace ----
  function pace() { var base = PACES[st.speed] || PACES.human; return Object.assign({}, base, st.pace || {}); }
  function setSpeed(s) {
    if (typeof s === 'string' && PACES[s]) { st.speed = s; st.pace = null; }
    else if (s && typeof s === 'object') st.pace = Object.assign({}, st.pace || {}, s);
    save(); return api;
  }

  // ---- The runner ----
  var token = 0, running = false, gateWaiters = [], answerWait = null, acting = null, CANCEL = { cancelled: true };
  function alive(my) { return my === token; }
  function gate(my) {
    if (my !== undefined && !alive(my)) return Promise.reject(CANCEL);
    if (st.status !== 'paused') return Promise.resolve();
    return new Promise(function (res, rej) { gateWaiters.push({ res: res, rej: rej, my: my }); });
  }
  function openGate() { var w = gateWaiters; gateWaiters = []; w.forEach(function (g) { if (g.my === undefined || alive(g.my)) g.res(); else g.rej(CANCEL); }); }
  function sleep(ms, my) { return new Promise(function (r) { setTimeout(r, Math.max(0, ms || 0)); }).then(function () { return gate(my); }); }
  function setStatus(s) { if (st.status === s) return; st.status = s; save(); emit('status', { status: s, control: st.control }); }
  function journey() { return st.journey ? I.journeys[st.journey] : null; }
  function progress(label) {
    var J = journey(); if (!J) return;
    var stp = J.steps[st.step] || {};
    emit('progress', { journey: J.id, name: J.name, step: Math.min(st.step + 1, J.steps.length), of: J.steps.length, label: label || stp.label || '' });
  }

  // What a step gets to work with.
  function ctx(my) {
    var c = {
      vars: st.vars, alive: function () { return alive(my); }, check: function () { if (!alive(my)) throw CANCEL; },
      pace: pace, sleep: function (ms) { return sleep(ms, my); }, gate: function () { return gate(my); },
      progress: progress,
      // A line from the agent. once: a key, so a step run again after a page load doesn't repeat it.
      say: function (text, opts) {
        opts = opts || {};
        if (opts.once) { var k = st.run + ':' + opts.once; if (st.said[k]) return Promise.resolve(); st.said[k] = 1; save(); }
        var e = { id: 'say-' + (++seq) + '-' + Date.now().toString(36), text: text, source: opts.source || null, line: opts.line || null };
        record('say', e);
        var p = pace();
        return emitWait('say', e).then(function () { return sleep(p.say + Math.min(1400, (text || '').length * p.perChar), my); });
      },
      card: function (type, title, data, opts) {
        opts = opts || {};
        if (opts.once) { var k = st.run + ':card:' + opts.once; if (st.said[k]) return Promise.resolve(); st.said[k] = 1; save(); }
        var e = { id: 'card-' + (++seq) + '-' + Date.now().toString(36), card: { type: type, title: title, data: data } };
        record('card', e);
        return emitWait('card', e).then(function () { return sleep(pace().card, my); });
      },
      // A question; resolves with the choice id. An answer given before (this run) is returned at once.
      ask: function (key, question, choices, opts) {
        opts = opts || {};
        if (st.vars['@' + key] !== undefined) return Promise.resolve(st.vars['@' + key]);
        var e = { id: 'ask-' + st.run + '-' + key, key: key, question: question, kind: opts.kind || 'choice', choices: choices || [] };
        st.ask = { id: e.id, key: key, question: question, kind: e.kind, choices: e.choices };
        record('ask', e);
        setStatus('waiting');
        return emitWait('ask', e).then(function () {
          return new Promise(function (res, rej) { answerWait = { key: key, res: res, rej: rej, my: my }; });
        });
      },
      act: function (o) { return I.drivers.act(c, o); },
      open: function (href, label, o) { if (o && o.again) st.step -= 1; return openPage(href, label, my); },
      handoff: function (kind, summary) { return I.journeys.handoffNow(c, kind, summary); },
      error: function (message) { emit('error', { message: message }); return c.say(message); }
    };
    return c;
  }
  function openPage(href, label, my) {
    st.step += 1; save();
    return emitWait('open', { href: href, label: label || '' }).then(function () {
      if (!alive(my)) throw CANCEL;
      token++;   // nothing else runs on this page
      location.href = href;
      return new Promise(function () {});   // the page is going away
    });
  }
  function run() {
    if (running || !st.journey) return;
    var my = ++token; running = true;
    if (st.status !== 'paused' && st.status !== 'waiting') setStatus('running');
    (function next() {
      if (!alive(my)) { running = false; return; }
      var J = journey(), stp = J && J.steps[st.step];
      if (!stp) { running = false; finish(); return; }
      progress();
      var c = ctx(my);
      gate(my).then(function () {
        // A step that needs a page: open it first (the step runs there).
        var need = typeof stp.page === 'function' ? stp.page(st.vars) : stp.page;
        if (need && I.drivers.pageName() !== need) {
          st.step -= 1;   // openPage moves on one step; this step must still run there
          return openPage(stp.reopen ? stp.reopen(st.vars) : need, 'Opening the page this step needs', my);
        }
        return I.journeys.runStep(stp, c);
      }).then(function (r) {
        if (!alive(my)) { running = false; return; }
        if (r && r.end) { running = false; finish(r.how); return; }
        if (r && r.goto) st.step = J.steps.map(function (s) { return s.id; }).indexOf(r.goto);
        else st.step += 1;
        if (st.status === 'waiting') setStatus('running');
        save();
        return sleep(pace().step, my).then(next);
      }).catch(function (err) {
        running = false;
        if (err === CANCEL || (err && err.cancelled)) return;
        if (window.console) console.warn('HonorsAgent step failed:', err);
        var msg = (err && err.agentMessage) || 'I couldn’t do that step on this page, so I’ve stopped here. The page is yours.';
        emit('error', { message: String(err && err.message || err) });
        ctx(++token).say(msg).then(function () { endJourney('stop'); });
      });
    })();
  }
  function endJourney(how) {
    var J = journey();
    token++; running = false;
    if (answerWait) { answerWait = null; }
    st.ask = null; st.journey = null; st.step = 0; st.control = 'agent';
    save();
    setStatus(how === 'stop' ? 'idle' : 'done');
    if (J) emit('journey', { phase: how || 'finish', id: J.id, name: J.name });
  }
  function finish(how) { endJourney(how || 'finish'); }

  // ---- Public methods ----
  function start(id, opts) {
    opts = opts || {};
    if (!booted) { readyFns.push(function () { start(id, opts); }); return api; }
    var J = I.journeys[id];
    if (!J || !J.steps) return api;
    if (st.journey) endJourney('stop');
    st = fresh({ speed: st.speed, pace: st.pace, said: {} });
    st.journey = id; st.step = 0; st.run = Date.now(); st.vars = Object.assign({}, opts.vars || {});
    var text = opts.text != null ? opts.text : (LINES[id] && id !== 'logo' ? LINES[id] : '');
    st.vars.text = text || '';
    save();
    emit('journey', { phase: 'start', id: id, name: J.name });
    if (text && !opts.quiet) buyer(text, opts.via || 'typed');
    run();
    return api;
  }
  function buyer(text, via) { var e = { id: 'buyer-' + (++seq) + '-' + Date.now().toString(36), text: text, via: via || 'typed' }; record('buyer', e); emit('buyer', e); }
  function answer(choiceId, extra, silent, via) {
    if (!st.ask) return false;
    var a = st.ask, ch = (a.choices || []).filter(function (c) { return String(c.id) === String(choiceId); })[0];
    if (!ch && a.kind !== 'file' && !a.free) return false;
    var label = ch ? ch.label : String(choiceId);
    st.vars['@' + a.key] = ch ? ch.id : choiceId;
    if (extra && typeof extra === 'object') st.vars['@' + a.key + ':extra'] = extra;
    st.ask = null; save();
    if (a.kind !== 'file' && !silent) buyer(label, via || 'choice');
    var e = { id: a.id, key: a.key, choice: ch ? ch.id : choiceId, label: label };
    record('answered', e); emit('answered', e);
    if (st.status === 'waiting') setStatus('running');
    var w = answerWait; answerWait = null;
    if (w && w.key === a.key && alive(w.my)) w.res(st.vars['@' + a.key]);
    else if (st.journey && !running) run();   // the question was asked before this page loaded
    return true;
  }
  function takeControl(reason, target) {
    if (!st.journey || st.status === 'paused' || st.status === 'idle' || st.status === 'done') return api;
    var was = st.status;
    st.control = 'buyer'; st.pausedFrom = was; save();
    setStatus('paused');
    emit('control', { who: 'buyer', reason: reason || 'asked', target: target || null });
    if (sayOnPause === false) return api;
    var J = journey(), stp = J && J.steps[st.step];
    ctx().say('You’re driving. I’ve stopped' + (stp && stp.label ? ' at “' + stp.label + '”' : '') + '. Hand it back when you want me to carry on.').catch(function () {});
    return api;
  }
  function handBack() {
    if (st.status !== 'paused') return api;
    st.control = 'agent'; var was = st.pausedFrom || 'running'; delete st.pausedFrom; save();
    setStatus(st.ask ? 'waiting' : (was === 'waiting' ? 'waiting' : 'running'));
    emit('control', { who: 'agent', reason: 'handed back', target: null });
    openGate();
    if (!running && st.journey) run();
    return api;
  }
  function stop() { if (st.journey) { var c = ctx(); endJourney('stop'); c.say('Okay, I’ve stopped. Nothing else was changed.').catch(function () {}); } return api; }
  function reset() {
    if (st.journey) endJourney('stop');
    st = fresh({ speed: st.speed, pace: st.pace });
    log = []; save(); store(LOG_KEY, log);
    if (I.logo) I.logo.clear();
    setStatus('idle');
    return api;
  }
  function state() {
    var J = journey(), lg = I.logo ? I.logo.get() : null;
    return { status: st.status, control: st.control,
      journey: J ? { id: J.id, name: J.name, step: Math.min(st.step + 1, J.steps.length), of: J.steps.length, label: (J.steps[st.step] || {}).label || '' } : null,
      ask: st.ask ? JSON.parse(JSON.stringify(st.ask)) : null, acting: acting, speed: st.speed, logo: lg ? { name: lg.name, use: lg.use } : null,
      concept: concept };
  }

  // ---- Taking back control: the buyer's own input while the agent acts ----
  function buyerInput(e) {
    if (!e.isTrusted || st.status !== 'running' || !st.journey) return;
    var t = e.target;
    if (t && t.closest && t.closest('[data-agent-ui]')) return;
    takeControl(e.type === 'wheel' ? 'scrolled' : e.type === 'keydown' ? 'typed' : 'clicked', t || null);
  }
  function watch(win) {
    if (!win || win.__honorsAgentWatched) return;
    try { win.__honorsAgentWatched = true; ['pointerdown', 'keydown', 'wheel'].forEach(function (t) { win.addEventListener(t, buyerInput, { capture: true, passive: true }); }); } catch (err) { /* another origin */ }
  }
  watch(window);
  document.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'IFRAME') { try { watch(e.target.contentWindow); } catch (err) { /* ignore */ } } }, true);

  // ---- Concepts and the test panel ----
  var concept = null, sayOnPause = true, defined = {}, waitingFor = null;
  function register(o) {
    concept = (o && o.name) || 'concept';
    sayOnPause = !(o && o.sayOnPause === false);
    emit('concept', { name: concept });
    if (I.panel) I.panel.show(false);
    return api;
  }

  // A concept's own journey (kept here until the core's journeys have loaded, then added to them).
  function define(id, J) {
    if (!id || !J || !J.steps) return api;
    defined[id] = Object.assign({ id: id }, J);
    if (I.journeys) { I.journeys[id] = defined[id]; listJourneys(); }
    if (booted && waitingFor === id) { waitingFor = null; resume(); }
    return api;
  }
  function listJourneys() {
    api.JOURNEYS = Object.keys(I.journeys).filter(function (k) { return I.journeys[k] && I.journeys[k].steps; })
      .map(function (k) { return { id: k, name: I.journeys[k].name, of: I.journeys[k].steps.length }; });
  }
  function reply(text, opts) { return ctx().say(text, opts).catch(function () {}); }

  // ---- Internal: shared with the modules (not part of the contract) ----
  var I = window.__HonorsAgentCore = {
    SRC: SRC, base: new URL('./', SRC).href, shared: new URL('../', SRC).href,
    emit: emit, emitWait: emitWait, record: record, save: save, ctx: ctx, pace: pace, watch: watch, CANCEL: CANCEL,
    st: function () { return st; }, buyer: buyer, LINES: LINES, answer: answer, start: start, run: run,
    setActing: function (a) { acting = a; }, journeys: null, drivers: null, facts: null, logo: null, panel: null
  };

  var api = window.HonorsAgent = {
    version: 1, LINES: LINES, JOURNEYS: [],
    on: on, off: off, once: once,
    ready: function (fn) { if (booted) fn(api); else readyFns.push(function () { fn(api); }); return api; },
    start: start,
    say: function (text) { text = String(text || '').trim(); if (!text) return api; if (!booted) { readyFns.push(function () { api.say(text); }); return api; } I.journeys.route(text); return api; },
    answer: function (choiceId, extra, via) { return answer(choiceId, extra, false, via); },
    define: define, heard: function (text, via) { if (booted && text) buyer(String(text), via || 'typed'); return api; }, reply: function (text, opts) { if (!booted) { readyFns.push(function () { reply(text, opts); }); return api; } reply(text, opts); return api; },
    dropLogo: function (file) { if (!booted) { readyFns.push(function () { api.dropLogo(file); }); return api; } I.journeys.dropLogo(file); return api; },
    takeControl: function (target) { return takeControl('asked', target); }, pause: function () { return takeControl('asked'); },
    handBack: handBack, resume: handBack, stop: stop, reset: reset, setSpeed: setSpeed, state: state,
    transcript: function () { return unpack(log); },
    logo: function () { return I.logo ? I.logo.get() : null; },
    facts: null,
    rect: function (el) { return I.drivers ? I.drivers.rect(el) : null; },
    page: function () { return I.drivers ? I.drivers.page() : { name: '', kind: 'other' }; },
    panel: function (show) { if (!I.panel) return false; if (show === undefined) return I.panel.on(); I.panel.show(!!show); return api; },
    register: register
  };

  // ---- Boot: the modules, in order, then the journey this visit is on ----
  var MODULES = ['facts.js', 'logo.js', 'drivers.js', 'journeys.js', 'panel.js'];
  var left = MODULES.length;
  MODULES.forEach(function (m) {
    var s = document.createElement('script');
    s.src = new URL(m, SRC).href; s.async = false;
    s.onload = s.onerror = function () { if (--left === 0) boot(); };
    document.body.appendChild(s);
  });
  function navUrl() {
    try { var n = performance.getEntriesByType('navigation')[0]; if (n && n.name) return new URL(n.name); } catch (e) { /* older browser */ }
    return new URL(location.href);
  }
  function boot() {
    if (!I.journeys || !I.drivers || !I.facts) { if (window.console) console.warn('HonorsAgent: a module didn’t load'); return; }
    api.facts = I.facts.api;
    Object.keys(defined).forEach(function (k) { I.journeys[k] = defined[k]; });
    listJourneys();
    I.facts.ready().then(function () {
      // The review link this page was opened with (read before the page's own scripts rewrote the address).
      var u = navUrl(), q = u.searchParams, link = q.get('agent'), speed = q.get('speed'), panelQ = q.get('agent-panel');
      if (speed && PACES[speed]) setSpeed(speed);
      var here = new URL(location.href), touched = false;
      ['agent', 'speed', 'agent-panel', 'product'].forEach(function (k) {
        if (here.searchParams.has(k) && (k !== 'product' || link === 'product')) { here.searchParams.delete(k); touched = true; }
      });
      if (touched) history.replaceState(history.state, '', here.pathname + (here.searchParams.toString() ? '?' + here.searchParams : '') + here.hash);
      if (link === 'reset') reset();
      booted = true;
      if (I.panel) I.panel.boot(panelQ, !!link && link !== 'reset');
      emit('ready', { page: api.page(), state: state(), transcript: api.transcript() });
      var q2 = window.HonorsAgentQueue; window.HonorsAgentQueue = { push: function (fn) { try { fn(api); } catch (e) { /* ignore */ } } };
      (Array.isArray(q2) ? q2 : []).forEach(function (fn) { try { fn(api); } catch (e) { /* ignore */ } });
      var fns = readyFns; readyFns = []; fns.forEach(function (fn) { fn(); });
      if (link && link !== 'reset' && I.journeys[link] && I.journeys[link].steps) {
        start(link, { via: 'link', vars: link === 'product' ? { product: q.get('product') || 'ball' } : {} });
      } else if (st.journey && !I.journeys[st.journey]) {
        waitingFor = st.journey;   // a concept's journey, not defined yet on this page: it resumes when define() adds it
      } else resume();
    });
  }
  function resume() {
    if (st.journey && (st.status === 'running' || st.status === 'waiting')) {
      if (st.status === 'waiting' && st.ask) setStatus('running');
      run();
    } else if (st.journey && st.status === 'paused') {
      emit('status', { status: 'paused', control: st.control });
    }
  }
})();

// Honors, the overhauled buyer's agent: step 1, the scripted play-through (UI-17, task 33; spec AI-5, D-128).
// Design: Honors Agent/design/2026-11-28-agent-overhaul-design.md, section 6. Scripted: no AI, nothing sent anywhere.
// Loaded by a-clean/header.js after the core (shared/agent/agent.js), in the top window only. This file holds what
// every page shares: the story's memory (sessionStorage), the review switches, voice playback and the review
// controls in the bottom-left corner. ui.js draws Honors itself; story.js is the play-through.
//
// REVIEW LINKS (any store page; read from the address the page was opened with, then taken out of it)
//   ?honors=story            the story, ready at scene 1 (it opens the home page)
//   ?honors=scene-6          scene 6 with scenes 1 to 5 already done (1 to 13)
//   ?honors=howto            "Show me how" on the hat page (a short story of its own)
//   ?honors=reset            forget the story and close Honors
//   &words=beside|corner|line      where its words sit while it works (next to the thing; the corner box; a bottom line)
//   &point=talk|button             pointing: click while talking (the mic on); a point button
//   &how=point|tour                show me how: it points, they click; a short tour first
//   &voice=off|standin|<folder>    voice: off; the browser's stand-in voice; a recorded voice in voices/<folder>/
//   &speed=calm|normal|quick       the pace
//   &play=auto|self                the buyer's part plays by itself, or the reviewer plays it (sends each line)
(function () {
  'use strict';
  if (window.top !== window || window.HonorsOverhaul) return;
  var SRC = (document.currentScript && document.currentScript.src) || new URL('../shared/agent-overhaul/honors.js', location.href).href;
  var O = window.HonorsOverhaul = { base: new URL('./', SRC).href, page: location.pathname.split('/').pop() || 'index.html' };

  // ---- The story's memory, kept across page loads (sessionStorage, like the cart) ----
  var KEY = 'honors-overhaul';
  function blank() {
    return { scene: 0, hat: {}, towel: {}, brief: {}, changes: [], owned: {}, codes: {}, ff: 0, wander: 0, open: false,
      view: 'talk', sent: {}, nudged: {}, story: '' };
  }
  function read() { try { var v = JSON.parse(sessionStorage.getItem(KEY)); return v && typeof v === 'object' ? Object.assign(blank(), v) : blank(); } catch (e) { return blank(); } }
  var S = read();
  O.store = {
    get: function () { return S; },
    save: function () { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked: this page only */ } },
    reset: function () { S = blank(); O.store.save(); return S; }
  };

  // ---- The switches (sessionStorage; a review link can set them) ----
  var SW_KEY = 'honors-overhaul-switches';
  var SW = { words: 'beside', point: 'talk', how: 'point', voice: 'off', speed: 'normal', play: 'auto', lastVoice: 'standin' };
  try { Object.assign(SW, JSON.parse(sessionStorage.getItem(SW_KEY)) || {}); } catch (e) { /* defaults */ }
  var CHOICES = {
    words: [['beside', 'Next to the thing'], ['corner', 'The corner box'], ['line', 'A bottom line']],
    point: [['talk', 'Click while talking'], ['button', 'A point button']],
    how: [['point', 'It points, you click'], ['tour', 'A short tour first']],
    speed: [['calm', 'Calm'], ['normal', 'Normal'], ['quick', 'Quick']],
    play: [['auto', 'Plays by itself'], ['self', 'I play it']]
  };
  var swListeners = [];
  O.switches = {
    get: function (k) { return SW[k]; },
    all: function () { return Object.assign({}, SW); },
    set: function (k, v) {
      if (SW[k] === v) return;
      SW[k] = v;
      if (k === 'voice' && v !== 'off') SW.lastVoice = v;
      try { sessionStorage.setItem(SW_KEY, JSON.stringify(SW)); } catch (e) { /* this page only */ }
      swListeners.forEach(function (fn) { try { fn(k, v); } catch (err) { /* ignore */ } });
    },
    on: function (fn) { swListeners.push(fn); },
    CHOICES: CHOICES
  };
  // The pace: the core's own pace values, scaled. k is used for the story's own waits too.
  var SPEED = { calm: 1.5, normal: 1, quick: 0.5 };
  var BASE_PACE = { say: 900, card: 500, act: 620, show: 1500, step: 380, scroll: 460, perChar: 28 };
  O.k = function () { return S.ff ? 0 : (SPEED[SW.speed] || 1); };
  O.pace = function (api) {
    if (!api) return;
    var k = O.k();
    api.setSpeed('human');
    var p = {}; Object.keys(BASE_PACE).forEach(function (x) { p[x] = Math.round(BASE_PACE[x] * k); });
    api.setSpeed(p);
  };

  // ---- Voice: recorded lines (voices/<folder>/<line id>.mp3), or the browser's built-in voice as a stand-in ----
  var voices = [{ id: 'off', name: 'Off' }, { id: 'standin', name: 'Stand-in voice' }], audio = null;
  function findVoices() {
    // A list the main session writes beside the recordings (voices/index.json: [{ id, name }]), else the folder
    // listing the local preview server gives.
    var dir = O.base + 'voices/';
    return fetch(dir + 'index.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (list) {
      return (Array.isArray(list) ? list : []).map(function (v) { return typeof v === 'string' ? { id: v, name: v } : { id: v.id, name: v.name || v.id }; });
    }).catch(function () {
      return fetch(dir, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (html) {
        var out = [], re = /href="([^"?#\/]+)\/"/g, m;
        while ((m = re.exec(html))) if (!/^\.|^index/.test(m[1])) out.push({ id: decodeURIComponent(m[1]), name: decodeURIComponent(m[1]).replace(/[-_]/g, ' ') });
        return out;
      }).catch(function () { return []; });
    }).then(function (found) {
      voices = voices.slice(0, 2).concat(found.filter(function (v) { return v.id && v.id !== 'off' && v.id !== 'standin'; }));
      return voices;
    });
  }
  O.voice = {
    list: function () { return voices; },
    find: findVoices,
    stop: function () {
      if (audio) { try { audio.pause(); } catch (e) { /* ignore */ } audio = null; }
      if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    },
    // Speak one agent line; resolves when it has been said (or at once with voice off).
    say: function (text, line) {
      var v = SW.voice;
      if (v === 'off' || S.ff || !text) return Promise.resolve();
      O.voice.stop();
      if (v !== 'standin' && line) {
        return new Promise(function (res) {
          var a = audio = new Audio(O.base + 'voices/' + encodeURIComponent(v) + '/' + encodeURIComponent(line) + '.mp3');
          a.onended = function () { res(); };
          a.onerror = function () { standin(text).then(res); };
          var p = a.play(); if (p && p.catch) p.catch(function () { standin(text).then(res); });
        });
      }
      return standin(text);
    }
  };
  function standin(text) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return Promise.resolve();
    return new Promise(function (res) {
      var u = new SpeechSynthesisUtterance(text), all = speechSynthesis.getVoices() || [];
      var pick = all.filter(function (x) { return /^en(-|_)(US|GB)/i.test(x.lang) && /Samantha|Daniel|Google UK English Female|Google US English/i.test(x.name); })[0] ||
        all.filter(function (x) { return /^en/i.test(x.lang); })[0];
      if (pick) u.voice = pick;
      u.rate = 1; u.pitch = 1;
      u.onend = u.onerror = function () { res(); };
      speechSynthesis.speak(u);
      setTimeout(res, 9000);
    });
  }

  // ---- The review link this page was opened with ----
  function navUrl() {
    try { var n = performance.getEntriesByType('navigation')[0]; if (n && n.name) return new URL(n.name); } catch (e) { /* older browser */ }
    return new URL(location.href);
  }
  var q = navUrl().searchParams, link = q.get('honors');
  ['words', 'point', 'how', 'voice', 'speed', 'play'].forEach(function (k) {
    var v = q.get(k); if (!v) return;
    if (k === 'voice' || (CHOICES[k] || []).some(function (c) { return c[0] === v; })) O.switches.set(k, v);
  });
  (function clean() {
    var here = new URL(location.href), touched = false;
    ['honors', 'words', 'point', 'how', 'voice', 'speed', 'play'].forEach(function (k) {
      // ?point= etc. are ours only on a review link (no store page uses these names)
      if (here.searchParams.has(k) && (k === 'honors' || link)) { here.searchParams.delete(k); touched = true; }
    });
    if (touched) history.replaceState(history.state, '', here.pathname + (here.searchParams.toString() ? '?' + here.searchParams : '') + here.hash);
  })();
  O.link = link;

  // ---- The review controls: one small button in the bottom-left corner that opens on hover ----
  var SCENES = ['First visit', 'Stuck on the hat page', 'Honors opens', 'The event in one line', 'What they’re after',
    'Building the hat', 'Their click, undo, “the other blue”', 'Last year’s hat', 'Now the towel', 'The event brief',
    'The proposal', 'The cart', 'Talk to someone'];
  O.SCENES = SCENES;
  var review = null;
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  O.esc = esc;
  function buildReview() {
    var root = el('div', 'hx-review');
    root.setAttribute('data-agent-ui', '');
    root.innerHTML =
      '<button type="button" class="hx-review-btn" aria-expanded="false" aria-controls="hx-review-panel"><span data-rv-scene>Review</span></button>' +
      '<div class="hx-review-panel" id="hx-review-panel" role="region" aria-label="Review controls">' +
        '<div class="hx-rv-head"><p class="hx-rv-now" data-rv-now>The story hasn’t started.</p><p class="hx-rv-next" data-rv-next hidden></p>' +
          '<button type="button" class="hx-rv-act hx-rv-move" data-rv="move" hidden>Play the buyer’s move</button></div>' +
        '<div class="hx-rv-row hx-rv-actions"><button type="button" class="hx-rv-act" data-rv="restart">Restart the story</button>' +
          '<label class="hx-rv-jump">Jump to scene <select data-rv="jump"><option value="">…</option>' +
          SCENES.map(function (t, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + '. ' + esc(t) + '</option>'; }).join('') + '</select></label>' +
          '<button type="button" class="hx-rv-act" data-rv="howto">Show me how</button></div>' +
        sw('words', 'Its words while it works') + sw('point', 'Pointing') + sw('how', 'Show me how') +
        '<div class="hx-rv-sw" data-sw="voice"><span class="hx-rv-label">Voice</span><div class="hx-rv-seg" data-voices></div></div>' +
        sw('speed', 'Speed') + sw('play', 'The buyer’s part') +
        '<div class="hx-rv-row"><button type="button" class="hx-rv-act" data-rv="copy">Copy a link to this setup</button><span class="hx-rv-copied" data-rv-copied hidden>Copied</span></div>' +
      '</div>';
    function sw(k, label) {
      return '<div class="hx-rv-sw" data-sw="' + k + '"><span class="hx-rv-label">' + label + '</span><div class="hx-rv-seg">' +
        CHOICES[k].map(function (c) { return '<button type="button" data-k="' + k + '" data-v="' + c[0] + '" aria-pressed="' + (SW[k] === c[0]) + '">' + esc(c[1]) + '</button>'; }).join('') + '</div></div>';
    }
    document.body.appendChild(root);
    var btn = root.querySelector('.hx-review-btn'), closeT = null;
    function open(v) { clearTimeout(closeT); root.classList.toggle('is-open', v); btn.setAttribute('aria-expanded', String(v)); }
    root.addEventListener('mouseenter', function () { open(true); });
    root.addEventListener('mouseleave', function () { if (!root.contains(document.activeElement) || document.activeElement === btn) closeT = setTimeout(function () { open(false); }, 260); });
    btn.addEventListener('click', function () { open(!root.classList.contains('is-open')); });
    root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) closeT = setTimeout(function () { open(false); }, 200); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]');
      if (b) { O.switches.set(b.dataset.k, b.dataset.v); return; }
      var a = e.target.closest('[data-rv]'); if (!a || a.tagName === 'SELECT') return;
      if (a.dataset.rv === 'restart' && O.story) O.story.begin(1);
      if (a.dataset.rv === 'howto' && O.story) O.story.howto();
      if (a.dataset.rv === 'copy') copyLink();
      if (a.dataset.rv === 'move' && O.story && O.api && O.api.state().ask) O.story.perform(O.api.state().ask.key);
    });
    root.querySelector('select[data-rv="jump"]').addEventListener('change', function (e) { var n = +e.target.value; if (n && O.story) O.story.begin(n); e.target.value = ''; });
    review = root;
    O.switches.on(function () { syncReview(); });
    drawVoices();
    findVoices().then(drawVoices);
    syncReview();
    place();
  }
  function drawVoices() {
    if (!review) return;
    var box = review.querySelector('[data-voices]');
    box.innerHTML = voices.map(function (v) { return '<button type="button" data-k="voice" data-v="' + esc(v.id) + '" aria-pressed="' + (SW.voice === v.id) + '">' + esc(v.name) + '</button>'; }).join('');
  }
  function syncReview() {
    if (!review) return;
    review.querySelectorAll('button[data-k]').forEach(function (b) { b.setAttribute('aria-pressed', String(SW[b.dataset.k] === b.dataset.v)); });
    var n = S.scene, label = review.querySelector('[data-rv-scene]'), now = review.querySelector('[data-rv-now]');
    if (S.story === 'howto') { label.textContent = 'Review: show me how'; now.textContent = 'Show me how (' + (SW.how === 'tour' ? 'a short tour first' : 'it points, you click') + ').'; }
    else if (n) { label.textContent = 'Review: scene ' + n + ' of 13'; now.textContent = 'Scene ' + n + ': ' + SCENES[n - 1] + '.'; }
    else { label.textContent = 'Review'; now.textContent = 'The story hasn’t started. Restart it, or jump to a scene.'; }
    var nx = review.querySelector('[data-rv-next]'), hint = O.ui && O.ui.hint && O.ui.hint();
    nx.hidden = !hint; nx.textContent = hint || '';
    var st = O.api && O.api.state(), t = st && st.ask && O.story && O.story.turn(st.ask.key);
    review.querySelector('[data-rv="move"]').hidden = !(t && /^(click|form|move|open)$/.test(t.kind));
  }
  O.syncReview = syncReview;
  function copyLink() {
    var u = new URL('home.html', location.href);
    u.searchParams.set('honors', S.story === 'howto' ? 'howto' : S.scene ? 'scene-' + S.scene : 'story');
    if (S.story === 'howto') { u = new URL('hat.html', location.href); u.searchParams.set('style', 'the-origin'); u.searchParams.set('honors', 'howto'); }
    ['words', 'point', 'how', 'voice', 'speed', 'play'].forEach(function (k) { u.searchParams.set(k, SW[k]); });
    var done = function () { var c = review.querySelector('[data-rv-copied]'); c.hidden = false; c.textContent = 'Copied'; setTimeout(function () { c.hidden = true; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u.href).then(done, function () { prompt('Copy this link', u.href); });
    else prompt('Copy this link', u.href);
  }

  // ---- Where the corner pieces sit: above a page's fixed bottom bar, and above the page's own review switch ----
  // A designer page's fixed bar (.bar) or the packs page's sticky bar (.pkf-bar, with its Next), when it sits on the
  // bottom edge: the circle and the box sit above it, so they never cover its buttons.
  function bottomBar() {
    var h = 0;
    [].slice.call(document.querySelectorAll('body > .bar, .pkf-bar')).forEach(function (bar) {
      var cs = getComputedStyle(bar), r = bar.getBoundingClientRect();
      if ((cs.position !== 'fixed' && cs.position !== 'sticky') || cs.display === 'none' || r.height === 0 || r.bottom < window.innerHeight - 2) return;
      h = Math.max(h, Math.round(window.innerHeight - r.top));
    });
    return h;
  }
  O.bottomBar = bottomBar;
  function place() {
    var bar = bottomBar(), rs = document.querySelector('.review-switch'), above = bar;
    if (rs) { var r = rs.getBoundingClientRect(); if (r.height && getComputedStyle(rs).position === 'fixed') above = Math.max(above, Math.round(window.innerHeight - r.top)); }
    document.documentElement.style.setProperty('--hx-bar', bar + 'px');
    document.documentElement.style.setProperty('--hx-review-bottom', (above + 8) + 'px');
  }
  O.place = place;
  window.addEventListener('resize', place);
  window.addEventListener('scroll', function () { var b = bottomBar(); if (String(b) + 'px' !== document.documentElement.style.getPropertyValue('--hx-bar')) place(); }, { passive: true });

  // ---- Load the look, Honors itself and the story, then register with the core ----
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = O.base + 'honors.css'; document.head.appendChild(css);
  var parts = ['ui.js', 'story.js'], left = parts.length;
  parts.forEach(function (f) {
    var s = document.createElement('script'); s.src = O.base + f; s.async = false;
    s.onload = s.onerror = function () { if (--left === 0) go(); };
    document.body.appendChild(s);
  });
  function go() {
    (window.HonorsAgentQueue = window.HonorsAgentQueue || []).push(function (api) {
      O.api = api;
      api.register({ name: 'honors', sayOnPause: false });
      if (O.ui) O.ui.init(api);
      buildReview();
      if (O.story) O.story.init(api, link);
      setTimeout(place, 600);
    });
  }
})();

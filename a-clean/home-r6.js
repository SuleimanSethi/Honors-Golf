// Home page, round 5, agent 6: Common questions (section 9), all four variations ([data-r6-faq]).
//  - the questions (.r6-q[data-q]) pick the answer beside them (the panels stack in one cell, .is-shown picks one);
//    in 1, 3 and 4 they are tabs (arrow keys, Home, End); in 2 they are disclosures that open their text in place
//    (one open at a time, since the goods beside them show the open one);
//  - 1: the soft ground ([data-r6-mark]) slides to the open question and takes its width;
//  - 3: the topics (.r6-topic) show their own list of questions (.r6-set) and open its first question;
//  - 4: "More questions" ([data-r6-swap]) swaps the four large questions for the other four, and back;
//  - a link to home.html#faq-<question> (the footer's "Order discounts" is #faq-discounts) opens that answer in every
//    variation, showing its topic or set first. (home-a3.js still carries round 2's tabs; this section doesn't use them.)
(function () {
  'use strict';
  var roots = [].slice.call(document.querySelectorAll('[data-r6-faq]'));
  if (!roots.length) return;
  var key = function (el) { return el.getAttribute('data-q'); };

  var controls = roots.map(function (root) {
    var qs = [].slice.call(root.querySelectorAll('.r6-q[data-q]'));
    var panels = [].slice.call(root.querySelectorAll('.r6-panel[data-q]'));
    var topics = [].slice.call(root.querySelectorAll('.r6-topic'));
    var sets = [].slice.call(root.querySelectorAll('.r6-set'));
    var swap = root.querySelector('[data-r6-swap]');
    var mark = root.querySelector('[data-r6-mark]');
    var acc = !!root.querySelector('[data-r6-acc]');
    var current = qs.filter(function (q) {
      return q.getAttribute('aria-selected') === 'true' || q.getAttribute('aria-expanded') === 'true';
    })[0] || qs[0];
    panels.forEach(function (p) { p.hidden = false; });

    var setOf = function (q) { return q.closest('.r6-set'); };
    var visible = function () { return qs.filter(function (q) { var s = setOf(q); return !s || !s.classList.contains('is-off'); }); };
    var showSet = function (set) {
      sets.forEach(function (s) { var on = s === set; s.classList.toggle('is-off', !on); s.inert = !on; });
      topics.forEach(function (t) {
        var on = t.getAttribute('data-t') === set.getAttribute('data-t');
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      if (swap) swap.textContent = swap.getAttribute(set.getAttribute('data-set') === 'b' ? 'data-less' : 'data-more');
    };

    // 1: the ground under the open question: its row's top, the words' width plus 16 px each side
    var place = function (instant) {
      if (!mark || !root.offsetParent) return;                    // a hidden variation: placed when it shows
      var r = document.createRange();
      r.selectNodeContents(current);
      mark.classList.toggle('is-instant', !!instant);
      mark.style.setProperty('--gy', current.offsetTop + 'px');
      mark.style.setProperty('--gw', (r.getBoundingClientRect().width + 32).toFixed(1) + 'px');
      if (instant) requestAnimationFrame(function () { requestAnimationFrame(function () { mark.classList.remove('is-instant'); }); });
    };

    var select = function (q, focus) {
      current = q;
      var set = setOf(q);
      if (set && set.classList.contains('is-off')) showSet(set);
      qs.forEach(function (t) {
        var on = t === q;
        if (acc) { t.setAttribute('aria-expanded', String(on)); t.parentNode.classList.toggle('is-open', on); }
        else { t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; }
      });
      panels.forEach(function (p) { p.classList.toggle('is-shown', key(p) === key(q)); });
      place(false);
      if (focus) q.focus();
    };

    qs.forEach(function (q) { q.addEventListener('click', function () { if (q !== current) select(q); }); });
    topics.forEach(function (t) {
      t.addEventListener('click', function () {
        var set = sets.filter(function (s) { return s.getAttribute('data-t') === t.getAttribute('data-t'); })[0];
        if (!set || !set.classList.contains('is-off')) return;
        showSet(set);
        select(set.querySelector('.r6-q'));
      });
    });
    if (swap) swap.addEventListener('click', function () {
      var next = sets.filter(function (s) { return s.classList.contains('is-off'); })[0];
      if (!next) return;
      showSet(next);
      select(next.querySelector('.r6-q'));
    });

    // arrow keys: through the questions on show (tabs only), and through the topics
    root.addEventListener('keydown', function (e) {
      var list = null, isTopic = false;
      if (e.target.classList.contains('r6-topic')) { list = topics; isTopic = true; }
      else if (!acc && e.target.classList.contains('r6-q')) list = visible();
      if (!list) return;
      var i = list.indexOf(e.target), n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % list.length;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + list.length) % list.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = list.length - 1;
      if (n === null) return;
      e.preventDefault();
      if (isTopic) { list[n].click(); list[n].focus(); } else select(list[n], true);
    });

    var again = function () { place(true); };
    document.addEventListener('variantchange', function (e) { if (e.detail && e.detail.key === 'faq') again(); });
    addEventListener('resize', again, { passive: true });
    addEventListener('load', again);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
    again();
    return { qs: qs, select: select };
  });

  // ---------- #faq-<question>: open that answer in every variation ----------
  var openFromHash = function () {
    var m = /^#faq-([a-z]+)$/.exec(location.hash);
    if (!m) return;
    var k = { discounts: 'discount', minimums: 'min' }[m[1]] || m[1];
    controls.forEach(function (c) {
      var q = c.qs.filter(function (t) { return key(t) === k; })[0];
      if (q) c.select(q);
    });
  };
  addEventListener('hashchange', openFromHash);
  openFromHash();
})();

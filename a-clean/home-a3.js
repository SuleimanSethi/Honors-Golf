// Home page, refinement round, agent 3:
//  - the header: dark over the first screen, light once the page scrolls onto the light sections (owner, 2026-11-30);
//    header.css draws both (body.la .hdr, and .is-light); dark is the default, so the first paint is already right;
//  - Common questions (both variations): the questions are tabs, the answer shows beside them, and a golf ball rolls
//    to the open question; arrow keys move between questions;
//  - a link to home.html#faq-discounts (the footer's "Order discounts") opens that answer in whichever variation shows.
// The closing band's photos drift through home-a-motion.js ([data-drift] on each variation).
(function () {
  'use strict';

  // ---------- the header: dark until the first screen has scrolled up under it ----------
  var hdr = document.querySelector('[data-header]');
  var first = document.querySelector('#main > *');
  if (hdr && first) {
    var hFrame = 0, isLight = null, heroTitle = document.getElementById('hero-title');
    var paintHeader = function () {
      hFrame = 0;
      var light = first.getBoundingClientRect().bottom <= 96;   // the 64 px bar, plus a small lift (brawnandfox.com does the same)
      // polish point 2 (html.pl-2, round 9): light as soon as the headline's top reaches the header's bottom edge
      if (!light && heroTitle && document.documentElement.classList.contains('pl-2')) light = heroTitle.getBoundingClientRect().top <= hdr.getBoundingClientRect().bottom;
      if (light !== isLight) { isLight = light; hdr.classList.toggle('is-light', light); }
    };
    var queueHeader = function () { if (!hFrame) hFrame = requestAnimationFrame(paintHeader); };
    addEventListener('scroll', queueHeader, { passive: true });
    addEventListener('resize', queueHeader, { passive: true });
    hdr.addEventListener('transitionend', queueHeader);   // the bar's bottom edge settles after it tightens (point 2 reads it)
    new MutationObserver(queueHeader).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });   // pl-2 on or off, live
    paintHeader();
  }

  // ---------- Common questions (both variations): tabs, the answer beside them, and the rolling ball ----------
  var lists = [].slice.call(document.querySelectorAll('[data-a3-tabs]'));
  var selectors = lists.map(function (list) {
    var tabs = [].slice.call(list.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var ball = list.querySelector('[data-a3-ball]');
    var ballImg = ball && ball.querySelector('img');
    var current = tabs[0], lastY = null, turn = 0;
    panels.forEach(function (p) { p.hidden = false; });          // the stage stacks them; .is-shown picks one

    var placeBall = function (instant) {
      if (!ball || !list.offsetParent) return;                    // hidden variation: placed again when it shows
      var y = current.offsetTop + current.offsetHeight / 2 - ball.offsetHeight / 2;
      if (lastY !== null && !instant) turn += (y - lastY) / (Math.PI * ball.offsetWidth) * 360;   // rolls, doesn't slide
      lastY = y;
      ball.classList.toggle('is-instant', !!instant);
      ball.style.setProperty('--by', y.toFixed(1) + 'px');
      ballImg.style.setProperty('--br', turn.toFixed(1) + 'deg');
      if (instant) requestAnimationFrame(function () { ball.classList.remove('is-instant'); });
    };
    var select = function (tab, focus) {
      current = tab;
      tabs.forEach(function (t, i) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[i].classList.toggle('is-shown', on);
      });
      placeBall(false);
      if (focus) tab.focus();
    };
    tabs.forEach(function (t) { t.addEventListener('click', function () { select(t); }); });
    list.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(current), n = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      if (n === null) return;
      e.preventDefault();
      select(tabs[n], true);
    });
    var again = function () { placeBall(true); };
    document.addEventListener('variantchange', function (e) { if (e.detail.key === 'faq') again(); });
    addEventListener('resize', again, { passive: true });
    document.addEventListener('DOMContentLoaded', again);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
    return { list: list, tabs: tabs, select: select };
  });
  var selectQuestion = function (tab) {
    selectors.forEach(function (s) { if (s.tabs.indexOf(tab) > -1) s.select(tab); });
  };

  // ---------- #faq-<question>: open that answer in the variation on show ----------
  var faq = document.querySelector('[data-a3-faq]');
  var openFromHash = function () {
    var m = /^#faq-([a-z]+)$/.exec(location.hash);
    if (!faq || !m) return;
    var key = { discounts: 'discount', minimums: 'min' }[m[1]] || m[1];
    var shown = [].slice.call(faq.querySelectorAll('[data-variant]')).filter(function (v) { return !v.hidden; })[0];
    if (!shown) return;
    var tab = shown.querySelector('[role="tab"][data-q="' + key + '"]');
    if (tab) selectQuestion(tab);
  };
  addEventListener('hashchange', openFromHash);
  document.addEventListener('DOMContentLoaded', openFromHash);
})();

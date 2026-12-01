// Request a product (UI-09; spec C-15, D-124): a page of its own, separate from quotes, for products the store doesn't
// list. It asks what they're looking for, how many, the need-by date (UI-32: the standard 5 weeks, cart.js's rule with an
// empty list) and their contact details. No logo upload (the owner, 2026-11-24: "logo upload not needed").
// The grey stage reads the request back as it's filled in.
// A prototype: sending checks the fields and shows a confirmation; nothing leaves the page and no email is sent.
// ?q=<words> fills "What are you looking for?" (Search hands over what was searched for). No minimum quantity.
// Review-only: ?state=sent (the confirmation).
(function () {
  'use strict';

  var C = window.HonorsCart;
  var q = new URLSearchParams(location.search);
  var state = q.get('state') === 'sent' ? 'sent' : '';
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var NONE = [];   // no products: the standard lead time (D-199)
  var EMPTY = '—';

  // The sample buyer, as on the other pages.
  var SAMPLE = { what: 'Golf umbrellas, 62 inch, white with our logo on two panels.', qty: '72', name: 'Alex Morgan',
    email: 'alex@pinecrestgolf.example', club: 'Pinecrest Golf Club', phone: '' };

  function $(id) { return document.getElementById(id); }
  function one(sel) { return document.querySelector(sel); }
  function out(name) { return one('[data-out-' + name + ']'); }

  var form = $('request-form'), sent = one('[data-sent-view]'), heads = document.querySelectorAll('[data-form-head]');
  var what = $('what'), qty = $('qty'), need = $('need-by');

  // This page's own footer link (the other pages' links are wired at merge).
  document.querySelectorAll('[data-request-link]').forEach(function (a) { a.href = 'request.html'; });

  // ---- The need-by date (UI-32, D-123, D-199): today plus 5 weeks at the earliest; Chuck confirms the date ----
  var EARLIEST = C.earliest(NONE);
  need.min = EARLIEST;
  one('[data-need-hint]').textContent = C.needByLine(NONE);

  // ---- The stage reads the request back as it's filled in; a dash until then ----
  function wholeNumber(v) { return /^\d+$/.test(v) && +v > 0; }
  function show(sel, text) { var el = one(sel); el.textContent = text || EMPTY; el.classList.toggle('is-empty', !text); }
  function readBack() {
    var n = qty.value.trim().replace(/,/g, '');
    show('[data-sum-what]', what.value.trim());
    show('[data-sum-qty]', wholeNumber(n) ? (+n).toLocaleString('en-US') : '');
    show('[data-sum-need]', /^\d{4}-\d{2}-\d{2}$/.test(need.value) ? C.longDay(need.value) : '');
  }
  [what, qty, need].forEach(function (el) { ['input', 'change'].forEach(function (ev) { el.addEventListener(ev, readBack); }); });

  // ---- Errors and sending ----
  var REQUIRED = ['what', 'qty', 'need-by', 'name', 'email'];
  function setError(id, text) {
    $(id).setAttribute('aria-invalid', 'true');
    var msg = $(id + '-error'); msg.textContent = text; msg.hidden = false;
  }
  function clearError(id) { $(id).removeAttribute('aria-invalid'); $(id + '-error').hidden = true; }
  function validate() {
    REQUIRED.forEach(clearError);
    var bad = [];
    if (!what.value.trim()) { setError('what', 'Tell us what you’re looking for.'); bad.push('what'); }
    var n = qty.value.trim().replace(/,/g, '');
    if (!n) { setError('qty', 'Enter how many you need.'); bad.push('qty'); }
    else if (!wholeNumber(n)) { setError('qty', 'Enter a whole number, like 150.'); bad.push('qty'); }
    if (!need.value) { setError('need-by', 'Pick the date you need it by.'); bad.push('need-by'); }
    else if (!C.needByOk(need.value, NONE)) { setError('need-by', 'Minimum lead time: ' + C.leadText(C.leadDays(NONE)) + '. Pick a date from ' + C.longDay(EARLIEST) + ' on.'); bad.push('need-by'); }
    if (!$('name').value.trim()) { setError('name', 'Enter your name.'); bad.push('name'); }
    var email = $('email').value.trim();
    if (!email) { setError('email', 'Enter your email address.'); bad.push('email'); }
    else if (!EMAIL.test(email)) { setError('email', 'Enter a full email address.'); bad.push('email'); }
    return bad;
  }
  REQUIRED.forEach(function (id) {
    ['input', 'change'].forEach(function (ev) {
      $(id).addEventListener(ev, function () { if ($(id).getAttribute('aria-invalid')) clearError(id); });
    });
  });

  function showSent() {
    var club = $('club').value.trim(), phone = $('phone').value.trim();
    out('name').textContent = $('name').value.trim().split(/\s+/)[0];
    out('email').textContent = $('email').value.trim();
    out('what').textContent = what.value.trim();
    out('qty').textContent = (+qty.value.trim().replace(/,/g, '')).toLocaleString('en-US');
    out('need').textContent = C.longDay(need.value);
    out('club-row').hidden = !club; out('club').textContent = club;
    out('phone-row').hidden = !phone; out('phone').textContent = phone;
    form.hidden = true; sent.hidden = false;
    heads.forEach(function (h) { h.hidden = true; });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();   // a prototype: nothing leaves the page
    var bad = validate();
    if (bad.length) { $(bad[0]).focus(); return; }
    showSent();
    $('sent-title').focus();
  });

  // ---- Arriving: from Search (?q=), or the review state ----
  function later(days) { var d = new Date(EARLIEST + 'T12:00:00'); d.setDate(d.getDate() + days); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  if (state === 'sent') {
    what.value = SAMPLE.what; qty.value = SAMPLE.qty; need.value = later(14);
    ['name', 'email', 'club', 'phone'].forEach(function (k) { $(k).value = SAMPLE[k]; });
    showSent();
  } else if (q.get('q')) {
    what.value = q.get('q').trim();
  }
  readBack();
  document.querySelectorAll('.review-switch [data-state]').forEach(function (a) {
    var current = state || (q.get('q') ? 'q' : '');
    if (a.getAttribute('data-state') === current) a.setAttribute('aria-current', 'true');
  });
})();

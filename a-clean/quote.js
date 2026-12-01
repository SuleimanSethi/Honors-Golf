// Request a quote (UI-18; spec C-14, D-122, D-186). Opened from the cart (drawer and page: ?from=cart) and from the polo
// page (?from=design), the only places that offer it. The designs come from sessionStorage: the cart's lines through
// cart.js (window.HonorsCart), or the one polo design the polo page left under 'honors-quote-design'. No prices: they
// come with the reply, an invoice to pay. A prototype: sending checks the fields and shows a confirmation; nothing leaves
// the page. Review-only: ?state=polo (a sample polo), ?state=sent (the confirmation), ?state=empty (nothing to quote).
(function () {
  'use strict';

  var C = window.HonorsCart;
  var q = new URLSearchParams(location.search);
  var state = ['polo', 'sent', 'empty'].indexOf(q.get('state')) >= 0 ? q.get('state') : '';
  var fromDesign = state === 'polo' || (!state && q.get('from') === 'design');
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Polos are named by their brand, as on the polo page (D-137); cart.js predates that because polos never reach the cart.
  var POLO_BRANDS = { 'straight-down': 'Straight Down', redvanly: 'Redvanly', 'peter-millar': 'Peter Millar', 'holderness-and-bourne': 'Holderness & Bourne' };
  var SAMPLE_POLO = { code: 'HGS-10431', product: 'polo', brand: 'straight-down', kind: 'logo', qty: 22, sizes: { S: 4, M: 8, L: 6, XL: 4 },
    summary: 'Your logo embroidered on the left chest, on a white polo.', preview: 'img/polo-white-yourlogo.webp' };
  var SAMPLE_BUYER = { name: 'Alex Morgan', email: 'alex@pinecrestclassic.example', club: 'Pinecrest Charity Classic', phone: '',
    notes: 'Our tournament is on December 12, with 72 players. Could the hats match our sponsor’s green?' };

  function $(id) { return document.getElementById(id); }
  function out(name) { return document.querySelector('[data-out-' + name + ']'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // The designs being quoted, each with its quantity.
  var designs = [];
  if (state === 'polo') designs = [SAMPLE_POLO];
  else if (state === 'empty') designs = [];
  else if (fromDesign) {
    var kept = null;
    try { kept = JSON.parse(sessionStorage.getItem('honors-quote-design')); } catch (e) { kept = null; }
    if (kept && kept.design) designs = [Object.assign({}, kept.design, { qty: kept.qty })];
  } else designs = C.lines();

  // A Straight Down garment (D-176) carries its own name, e.g. Straight Down Optic quarter-zip.
  function name(line) { return line.product === 'polo' && line.name ? line.name : line.product === 'polo' && POLO_BRANDS[line.brand] ? POLO_BRANDS[line.brand] + ' polo' : C.lineName(line); }
  function amount(line) {
    var n = C.countOf(line.qty, line);
    if (!line.sizes) return n;
    var split = Object.keys(line.sizes).filter(function (k) { return line.sizes[k] > 0; }).map(function (k) { return k + ' ' + line.sizes[k]; });
    return n + (split.length ? ' (' + split.join(', ') + ')' : '');
  }
  function lineHtml(line) {
    return '<li class="cart-line is-compact" data-code="' + esc(line.code) + '"><div class="line-thumb">' + C.thumbSvg(line) + '</div>' +
      '<div class="line-body"><div><h3 class="line-name">' + esc(name(line)) + '</h3>' + (C.isPlain && C.isPlain(line) ? '' : '<p class="line-code">Design ' + esc(line.code) + '</p>') + '</div>' +
      '<p class="quote-qty">' + esc(amount(line)) + '</p>' +
      '<p class="quote-desc">' + C.describe(line) + '</p></div></li>';
  }

  var form = $('quote-form'), sent = document.querySelector('[data-sent-view]'), empty = document.querySelector('[data-empty-view]');
  var heads = document.querySelectorAll('[data-form-head]');

  // Where "back" goes: the cart, or the polo design (the polo page reopens a recent design by its code).
  var design = fromDesign && designs[0];
  var backHref = design ? 'apparel.html?' + (design.garment ? 'garment=' + encodeURIComponent(design.garment) : 'brand=' + encodeURIComponent(design.brand || 'straight-down')) + '&design=' + encodeURIComponent(design.code) : 'cart.html';
  var backText = design ? 'Back to your design' : 'Change these in your cart';
  document.querySelector('[data-back-link]').href = backHref;
  document.querySelector('[data-back-link]').textContent = backText;
  var crumb = document.querySelector('[data-crumb-link]');
  crumb.href = backHref; crumb.textContent = design ? name(design) : 'Cart';
  var sentBack = document.querySelector('[data-sent-back]');
  sentBack.href = backHref; sentBack.textContent = design ? 'Back to your design' : 'View cart';

  // The designs column
  document.querySelector('[data-quote-lines]').innerHTML = designs.map(lineHtml).join('');
  out('count').textContent = designs.length === 1 ? 'One design' : designs.length + ' designs';
  out('count').hidden = !designs.length;
  document.querySelector('[data-none]').hidden = designs.length > 0;
  document.querySelector('[data-back]').hidden = !designs.length;

  // The need-by date: the cart's rule for these designs (C-17, D-180: the longest lead time among them), and the cart's
  // date when there is one and it's late enough for them.
  var need = $('need-by'), hint = document.querySelector('[data-need-hint]'), EARLIEST = C.earliest(designs);
  need.min = EARLIEST;
  hint.textContent = C.needByLine(designs);

  function setError(id, text) {
    $(id).setAttribute('aria-invalid', 'true');
    var msg = $(id + '-error'); msg.textContent = text; msg.hidden = false;
  }
  function clearErrors() {
    form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
    form.querySelectorAll('.field-error').forEach(function (el) { el.hidden = true; });
  }
  function fill(d) {
    ['name', 'email', 'club', 'phone', 'notes'].forEach(function (k) { $(k).value = d ? d[k] : ''; });
    var carried = state ? '' : C.needBy();
    need.value = d && d.needBy ? d.needBy : (C.needByOk(carried, designs) ? carried : '');
    clearErrors();
  }
  function validate() {
    clearErrors();
    var bad = [];
    if (!$('name').value.trim()) { setError('name', 'Enter your name.'); bad.push('name'); }
    var email = $('email').value.trim();
    if (!email) { setError('email', 'Enter your email address.'); bad.push('email'); }
    else if (!EMAIL.test(email)) { setError('email', 'Enter a full email address.'); bad.push('email'); }
    if (!need.value) { setError('need-by', 'Pick the date you need it by.'); bad.push('need-by'); }
    else if (!C.needByOk(need.value, designs)) { setError('need-by', 'Minimum lead time: ' + C.leadText(C.leadDays(designs)) + '. Pick a date from ' + C.longDay(EARLIEST) + ' on.'); bad.push('need-by'); }
    return bad;
  }

  function showSent() {
    var club = $('club').value.trim(), notes = $('notes').value.trim();
    out('name').textContent = $('name').value.trim().split(/\s+/)[0];
    out('email').textContent = $('email').value.trim();
    out('designs').textContent = designs.map(function (l) { return name(l) + ', design ' + l.code + ', ' + C.countOf(l.qty, l); }).join('; ');
    out('need').textContent = C.longDay(need.value);
    out('club-row').hidden = !club; out('club').textContent = club;
    out('notes-row').hidden = !notes; out('notes').textContent = notes;
    form.hidden = true; sent.hidden = false;
    heads.forEach(function (h) { h.hidden = true; });
  }

  ['name', 'email', 'need-by'].forEach(function (id) {
    ['input', 'change'].forEach(function (ev) {
      $(id).addEventListener(ev, function () {
        if ($(id).getAttribute('aria-invalid')) { $(id).removeAttribute('aria-invalid'); $(id + '-error').hidden = true; }
      });
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();   // a prototype: nothing leaves the page
    var bad = validate();
    if (bad.length) { $(bad[0]).focus(); return; }
    showSent();
    $('sent-title').focus();
  });

  // Nothing to quote: the form gives way to a short note.
  if (!designs.length) {
    form.hidden = true; empty.hidden = false;
    heads.forEach(function (h) { if (h.classList.contains('quote-lede')) h.hidden = true; });
    if (fromDesign && state !== 'empty') empty.querySelector('p').innerHTML = 'Your design didn’t come through. <a class="text-link" href="apparel.html">Go back to the polo page</a> and press Request a quote again.';
  }

  fill(null);
  if (state === 'sent') {
    var later = new Date(); later.setDate(later.getDate() + C.leadDays(designs) + 14);
    fill(Object.assign({}, SAMPLE_BUYER, { needBy: later.getFullYear() + '-' + String(later.getMonth() + 1).padStart(2, '0') + '-' + String(later.getDate()).padStart(2, '0') }));
    showSent();
  }
  document.querySelectorAll('.review-switch [data-state]').forEach(function (a) {
    if (a.getAttribute('data-state') === state) a.setAttribute('aria-current', 'true');
  });
})();

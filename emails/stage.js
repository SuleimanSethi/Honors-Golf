// Stage-change emails (UI-45; spec C-P1b, D-127): one email each for the three stages buyers see, Received, In
// production and Shipped (D-31). Chuck's own stages, Sent to vendor and On hold, send nothing. These emails are ours,
// not Shopify's own (D-88). Sample data is the buyer account's (a-clean/account.js): Alex Morgan at Pinecrest Golf
// Club and their three orders. Subject lines and wording are placeholders (Chuck hasn't given any).
// The URL keeps the choice: ?stage=received|production|shipped and &buyer=guest.
(function () {
  'use strict';

  var BUYER = { name: 'Alex Morgan', first: 'Alex', email: 'alex@pinecrestgolf.example' };
  var SENDER = { name: 'Honors Golf Supply', email: 'orders@honorsgolf.example' }; // placeholder address

  // The account's designs, with its pictures. HGS-10377 is a ball monogram with no picture file: drawn as the account
  // draws it, the ball render with "PGC" in navy Classic lettering.
  var DESIGNS = {
    'HGS-10431': { product: 'Custom rope hats', preview: '../a-clean/img/hat-hgs-10431.webp', unit: 'hats' },
    'HGS-10423': { product: 'Custom rope hats', preview: '../a-clean/img/hat-3d-still.webp', unit: 'hats' },
    'HGS-10377': { product: 'Custom golf balls', mono: 'PGC', ink: '#1F2E55', unit: 'dozen' }
  };
  var STAGES = [{ id: 'received', name: 'Received' }, { id: 'production', name: 'In production' }, { id: 'shipped', name: 'Shipped' }];
  var AT = { received: 0, production: 50, shipped: 100 };

  // One email per stage, each about the account order at that stage. The lines follow the account's own (stageNow).
  var EMAILS = {
    received: {
      order: '1047', lines: [{ design: 'HGS-10431', qty: 24 }],
      subject: 'We’ve received your order #1047',
      title: 'We’ve received order #1047',
      text: 'Hi Alex, Honors has your order. It moves to In production when making starts.'
    },
    production: {
      order: '1042', lines: [{ design: 'HGS-10423', qty: 48 }],
      subject: 'Your order #1042 is in production',
      title: 'Order #1042 is in production',
      text: 'Hi Alex, your hats are being made. When the order ships, tracking is on its status page.'
    },
    shipped: {
      order: '1036', lines: [{ design: 'HGS-10377', qty: 12 }],
      subject: 'Your order #1036 has shipped',
      title: 'Order #1036 has shipped',
      text: 'Hi Alex, your golf balls shipped on Sep 15, 2026. Tracking is on the order status page.'
    }
  };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var PIN = '<svg width="20" height="40" viewBox="0 0 20 40" aria-hidden="true"><path d="M2.5 2v38" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M3.2 2l14.5 5.5L3.2 13z" fill="currentColor"/></svg>';

  // Where the order is, drawn as the account draws it: tee (Received), fairway (In production), flag (Shipped).
  function hole(stage) {
    var at = STAGES.map(function (s) { return s.id; }).indexOf(stage);
    return '<div class="em-hole" style="--at: ' + AT[stage] + '%">' +
      '<div class="em-hole-line" aria-hidden="true"><span class="em-hole-mid' + (at >= 1 ? ' is-played' : '') + '"></span>' +
        '<span class="em-hole-pin">' + PIN + '</span><img class="em-hole-ball" src="../shared/ball.webp" alt=""></div>' +
      '<ol class="em-hole-stages" aria-label="Order stage: ' + STAGES[at].name + '">' + STAGES.map(function (s, i) {
        return '<li' + (i === at ? ' class="is-current" aria-current="step"' : '') + '>' + s.name + '</li>';
      }).join('') + '</ol></div>';
  }

  function picture(d) {
    if (d.preview) return '<img src="' + esc(d.preview) + '" alt="">';
    return '<svg viewBox="0 0 400 400" aria-hidden="true"><image href="../shared/ball.webp" width="400" height="400"/>' +
      '<g style="mix-blend-mode: multiply"><text x="200" y="228" font-size="92" letter-spacing="4" text-anchor="middle" font-family="\'Marcellus\', Georgia, serif" fill="' + d.ink + '">' + esc(d.mono) + '</text></g></svg>';
  }

  function designRow(line) {
    var d = DESIGNS[line.design];
    return '<li class="em-design"><div class="em-pic">' + picture(d) + '</div><div>' +
      '<p class="em-product">' + esc(d.product) + '</p>' +
      '<dl class="em-facts"><dt>Design</dt><dd>' + esc(line.design) + '</dd>' +
      '<dt>Quantity</dt><dd>' + line.qty + ' ' + d.unit + '</dd></dl></div></li>';
  }

  // Signed-in buyers go to their Orders page with this order open; a guest has no account, so the link goes to
  // Shopify's own order status page (SH-3, not part of this prototype, D-88).
  function link(e, guest) {
    if (guest) return '<a class="em-cta" href="#" data-shopify title="Shopify’s own order status page (not part of this prototype)">View order status</a>';
    return '<a class="em-cta" href="../a-clean/account-orders.html#order-' + e.order + '">View your order</a>';
  }

  function render(stage, guest) {
    var e = EMAILS[stage];
    document.querySelector('[data-subject]').textContent = e.subject;
    document.querySelector('[data-sender-name]').textContent = SENDER.name;
    document.querySelector('[data-sender-addr]').textContent = '<' + SENDER.email + '>';
    document.querySelector('[data-to]').textContent = BUYER.name + ' <' + BUYER.email + '>';
    document.querySelector('[data-email]').innerHTML =
      '<img class="em-logo" src="../a-clean/img/honors-logo-stacked.svg" alt="Honors Golf Supply" width="672" height="169">' +
      '<h3 class="em-title">' + esc(e.title) + '</h3>' +
      '<p class="em-line">' + esc(e.text) + '</p>' +
      hole(stage) +
      '<ul class="em-designs">' + e.lines.map(designRow).join('') + '</ul>' +
      link(e, guest) +
      '<div class="em-foot"><p>Questions about your order? Reply to this email.</p><p>Honors Golf Supply</p></div>';
    document.querySelector('[data-link-note]').textContent = guest
      ? 'Guest buyer: no account, so the button opens Shopify’s own order status page (not part of this prototype).'
      : 'Signed-in buyer: the button opens their Orders page with order #' + e.order + ' open.';
    document.querySelectorAll('[data-switch="stage"] .seg-btn').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.value === stage)); });
    document.querySelectorAll('[data-switch="buyer"] .seg-btn').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.value === (guest ? 'guest' : 'signed-in'))); });
    document.title = e.subject + ' | Stage-change emails';
  }

  var params = new URLSearchParams(location.search);
  var state = {
    stage: EMAILS[params.get('stage')] ? params.get('stage') : 'received',
    guest: params.get('buyer') === 'guest'
  };

  function save() {
    var p = new URLSearchParams(location.search);
    p.set('stage', state.stage);
    if (state.guest) p.set('buyer', 'guest'); else p.delete('buyer');
    history.replaceState(null, '', '?' + p.toString());
  }

  document.querySelector('.pv-switches').addEventListener('click', function (ev) {
    var b = ev.target.closest('.seg-btn'); if (!b) return;
    if (b.closest('[data-switch="stage"]')) state.stage = b.dataset.value;
    else state.guest = b.dataset.value === 'guest';
    save(); render(state.stage, state.guest);
  });
  // Shopify's own page isn't built: its link stays put.
  document.addEventListener('click', function (ev) { if (ev.target.closest('[data-shopify]')) ev.preventDefault(); });

  render(state.stage, state.guest);
})();

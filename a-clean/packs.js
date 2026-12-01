// Event packs (UI-16; task 27.2; PK-1, D-202, D-246, D-262, D-263): eight packs by price per player, small to big, and a
// build-your-own pack. A pack's price per player is its own (D-262: $50 to $250, whatever its products add up to; from
// shared/pack-flow.js), one of each per player, golf balls by the dozen; build your own is priced by the products it
// picks (cart.js). The field's total then gets the whole-order discount once it reaches a level (D-179, D-202: packs get
// no discount of their own), as the cart would. Start building opens the walk-through (pack.html) for that pack and the
// players entered here.
(function () {
  'use strict';
  var C = window.HonorsCart, K = window.HonorsPack;
  var MIN = 24;
  function money(n) { return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: n % 1 ? 2 : 0 }); }
  // Build your own starts from its cheapest product (the tumbler or the water bottle).
  var OWN_FROM = Math.min.apply(null, Object.keys(K.OPTIONS).map(function (id) { return C.unitPrice(K.OPTIONS[id].line); }));
  var input = document.getElementById('players'), hint = document.getElementById('players-hint');
  function render() {
    var n = Math.max(0, Math.min(9999, parseInt(input.value.replace(/\D/g, ''), 10) || 0)), short = n < MIN, at = Math.max(n, MIN);
    hint.textContent = short ? 'The minimum is ' + MIN + ' players. Prices below are for ' + MIN + '.' : 'Minimum ' + MIN + ' players.';
    hint.classList.toggle('players-short', short);
    Array.prototype.forEach.call(document.querySelectorAll('[data-pack]'), function (card) {
      var id = card.dataset.pack;
      card.querySelector('[data-pack-cta]').href = 'pack.html?pack=' + id + '&players=' + at;
      if (id === 'own') {
        card.querySelector('[data-pack-each]').textContent = 'From ' + money(OWN_FROM);
        card.querySelector('[data-pack-total]').textContent = at + ' players: priced by the products you pick';
        return;
      }
      var each = K.defaultEach(id), all = each * at, level = C.discountFor(all);
      card.querySelector('[data-pack-each]').textContent = money(each);
      card.querySelector('[data-pack-total]').textContent = at + ' players: ' + (level
        ? money(all - Math.round(all * level.pct) / 100) + ' in all, after the ' + level.pct + '% order discount'
        : money(all) + ' in all');
    });
  }
  input.addEventListener('input', function () { if (input.value !== '' && String(parseInt(input.value.replace(/\D/g, ''), 10) || '') !== input.value) input.value = input.value.replace(/\D/g, ''); render(); });
  input.addEventListener('blur', function () { if (!input.value) input.value = String(MIN); render(); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-players-step]'), function (b) {
    b.addEventListener('click', function () { input.value = String(Math.max(MIN, (parseInt(input.value, 10) || MIN) + Number(b.dataset.playersStep))); render(); });
  });
  render();
})();

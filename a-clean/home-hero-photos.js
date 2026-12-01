// First-screen photo options (review tool only; owner, 2026-11-30: "Can you share more picture options for the hero
// image?"; round 3, 2026-12-01: "show more options like 6? Keep 5 in the play too": the old 6 and 5 first, then seven
// more aerials in low sun, img/home-r1/). A small "Photo 1 ... 9" bar in the first screen's bottom-right corner swaps
// the photo in place and remembers the viewer's pick in this browser. Uses the variations switch's look (home-variants.css, .hv-vbar).
(function () {
  'use strict';
  var PHOTOS = [
    { src: 'img/home-hero/fairways-above.webp', label: 'Fairways from above', pos: '50% 50%', alt: 'Parkland fairways from straight above in the evening sun, long tree shadows across the grass between bright bunkers and curving cart paths' },
    { src: 'img/home-hero/green-golden.webp', label: 'A green at golden hour', pos: '50% 55%', alt: 'A green and its bunkers from above at golden hour' },
    { src: 'img/home-r1/shadows-green.webp', label: 'Shadows across the green', pos: '50% 50%', alt: 'A green and its two bunkers from straight above, crossed by the long shadows of trees in the evening sun' },
    { src: 'img/home-r1/long-shadows.webp', label: 'Long evening shadows', pos: '50% 50%', alt: 'Rows of trees casting long evening shadows across parkland fairways, seen from above' },
    { src: 'img/home-r1/green-trees.webp', label: 'A green in the woods', pos: '50% 50%', alt: 'A green cut into dark woods, seen from above in low sun' },
    { src: 'img/home-r1/bunker-shadows.webp', label: 'Bunkers in low sun', pos: '50% 50%', alt: 'Sculpted bunkers and a lone tree beside a fairway in late sun, long shadows across the grass, seen from straight above' },
    { src: 'img/home-r1/bunker-complex.webp', label: 'Sculpted bunkers', pos: '50% 55%', alt: 'A sculpted bunker wrapping a green on a heathland course, seen from above at golden hour' },
    { src: 'img/home-r1/links-dunes.webp', label: 'Links in low sun', pos: '50% 50%', alt: 'Rolling links fairways with bunkers and cart paths in low sun, seen from above' },
    { src: 'img/home-r1/pond-bunker.webp', label: 'Between two ponds', pos: '50% 50%', alt: 'A fairway between two ponds with one curled bunker, seen from straight above' }
  ];
  var KEY = 'hv:hero-photo-r3';   // round 3's set: a new key, so an older stored pick doesn't open on the wrong photo
  var hero = document.querySelector('.la-hero');
  var img = hero && hero.querySelector('.la-hero-img');
  if (!img) return;
  function read() { try { return Number(localStorage.getItem(KEY)) || 1; } catch (e) { return 1; } }
  function write(n) { try { localStorage.setItem(KEY, String(n)); } catch (e) { /* private window */ } }

  var bar = document.createElement('div');
  bar.className = 'hv-vbar hv-hero-bar';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'First-screen photo options');
  var t = document.createElement('span'); t.className = 'hv-vtitle'; t.textContent = 'Photo'; bar.appendChild(t);
  var buttons = PHOTOS.map(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = String(i + 1); b.title = p.label;
    b.addEventListener('click', function () { show(i + 1); });
    bar.appendChild(b); return b;
  });
  var label = document.createElement('span'); label.className = 'hv-vlabel'; bar.appendChild(label);
  hero.appendChild(bar);

  function show(n) {
    var p = PHOTOS[n - 1] || PHOTOS[0];
    if (img.getAttribute('src') !== p.src) img.setAttribute('src', p.src);
    img.style.objectPosition = p.pos;
    img.alt = p.alt;
    buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === n - 1)); });
    label.textContent = p.label;
    write(n);
  }
  show(read());
  window.HonorsHeroPhoto = show;
})();

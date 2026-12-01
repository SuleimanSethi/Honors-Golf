// The hats the hat page (UI-11) can open, each picked as it's made (D-130): four styles, every colorway, with the
// same numbers as the B2B hat survey (docs/research/2026-10-30-b2b-hat-survey.md) and the same names and swatch
// colors as Shop all (a-clean/shop.js, D-136; tools/check_hat.mjs checks all 52 against it). The page opens on the
// style the buyer clicked (?style=), which can't be switched here (D-137), and the colorway can change (?colorway=).
// The Origin is drawn in 3D from its model (D-57): `paint` gives each colorway's colors in Angle3D's convention
// (hex read as linear), solved so the render at the front of the crown matches a photo of the real hat (H-9):
// the crown (and the brim and button unless a two-tone hat gives its own), the rope (one color, or a dash, twist or
// stripe pattern of several), or a camo crown (base color first, then the blotches). Its loading picture per
// colorway is captured from the page itself, like the approved one (D-30, D-57). The other three styles have no
// model yet (D-138): they show the B2B store's photo of that colorway, front on (D-135), and `place` puts the
// decoration on the front of the crown in the photo. Which hats Honors sells is Chuck's (OQ-8).
(function () {
  'use strict';
  // Hat colors (Angle3D's convention), each solved against the reference photos.
  var C = { slate: '#0e1625', white: '#d2dbf7', charcoal: '#141414', navy: '#070811', powder: '#256cfa', black: '#070707',
    grey: '#524c55', bone: '#987b60', slateBrim: '#0f0f10', goldBrim: '#563c18', greenBrim: '#06100b' };
  // Camo crowns: the base color, then the blotches from light to dark.
  var CAMO = { white: ['#ffffff', '#b4b8d0', '#8a8da3'], green: ['#0f110b', '#161a0f', '#0a0c07', '#080806'],
    brown: ['#572c13', '#2a160a', '#140c09', '#080705'] };
  // Rope colors; white is Angle3D's own White 3.
  var R = { white: '#ffffff', navy: '#05050b', black: '#050505', green: '#051812', forest: '#070c07', red: '#5f0606',
    gold: '#6b461c', brown: '#090504', orange: '#9c2706', blue: '#257bfe', greenDash: '#0c170c', royal: '#080c25' };

  window.HonorsHatStyles = {
  // The model: the 3D session's The Origin (v7, patches at real size, D-143), not the original hat.glb.
  'the-origin': { name: 'The Origin', kind: 'Structured 5-panel rope hat', rope: true, model: '../tools/the-origin.glb', fileLabel: true, frontView: 74.4,
    // Real photos beside the 3D hat (D-148): the B2B store's two photos of each colorway, plain, as the
    // hat is made, at img/hat-origin-NNN-<view>.webp (hat.js builds the thumbnails beside the stage).
    photos: [{ view: 'front', label: 'Front' }, { view: 'angle', label: 'Side' }],
    // The design on those photos (D-169, task 19.2): where each spot sits, marked on colorway 001's photos in the page's
    // 800-px frame (every other colorway's photo is lined up to 001's, hat-photo-fit.js): its centre (x, y), pixels an
    // inch there, the crown's curve there (inches) and how far the cloth there is turned from the camera (degrees, + to
    // the photo's right). The three-quarter photo shows the wearer's left, where the side spot sits; no photo shows the
    // back.
    photoSpots: {
      front: { front: { x: 400, y: 405, ppi: 85, curve: 4.4, turn: 0 } },
      angle: { front: { x: 300, y: 385, ppi: 78, curve: 4.4, turn: -37 }, side: { x: 667, y: 375, ppi: 78, curve: 4.4, turn: 53 } }
    },
    colorways: [
      { num: '001', name: 'Slate / White Rope', swatch: 'linear-gradient(135deg, #5F6B78 0 60%, #F4F2EC 60% 100%)', still: 'img/hat-3d-still-001.webp', paint: { crown: C.slate, rope: R.white } },
      { num: '002', name: 'White / Navy Rope', swatch: 'linear-gradient(135deg, #F4F4F6 0 60%, #23305A 60% 100%)', still: 'img/hat-3d-still-002.webp', paint: { crown: C.white, lift: 2.3, lining: 3.3, rope: '#020205' } },
      { num: '003', name: 'White / Blue-White Dash Rope', swatch: 'linear-gradient(135deg, #F4F4F6 0 60%, #3A6FB0 60% 100%)', still: 'img/hat-3d-still-003.webp', paint: { crown: C.white, lift: 2.3, lining: 3.3, rope: { kind: 'dash', colors: ['#10366c', '#676767'] } } },
      { num: '004', name: 'Grey / White Rope', swatch: 'linear-gradient(135deg, #46474A 0 60%, #F4F2EC 60% 100%)', still: 'img/hat-3d-still-004.webp', paint: { crown: C.charcoal, rope: R.white } },
      { num: '005', name: 'Navy / White Rope', swatch: 'linear-gradient(135deg, #232B40 0 60%, #F4F2EC 60% 100%)', still: 'img/hat-3d-still-005.webp', paint: { crown: C.navy, rope: R.white } },
      { num: '006', name: 'Powder Blue / White-Red Twist Rope', swatch: 'linear-gradient(135deg, #A9C8E8 0 60%, #C8343C 60% 100%)', still: 'img/hat-3d-still-006.webp', paint: { crown: C.powder, lift: 1.7, weave: 1.6, rope: { kind: 'twist', share: 0.42, colors: ['#8c8c8c', '#390404'] } } },
      { num: '007', name: 'Black / White-Black Dash Rope', swatch: 'linear-gradient(135deg, #262626 0 60%, #F4F2EC 60% 100%)', still: 'img/hat-3d-still-007.webp', paint: { crown: C.black, rope: { kind: 'dash', colors: [R.white, R.black] } } },
      { num: '008', name: 'Powder Blue / White Rope', swatch: 'linear-gradient(135deg, #A9C8E8 0 60%, #F4F2EC 60% 100%)', still: 'img/hat-3d-still-008.webp', paint: { crown: '#3d79d2', weave: 1.3, rope: R.white } },
      { num: '009', name: 'White / Black-White Dash Rope', swatch: 'linear-gradient(135deg, #F4F4F6 0 60%, #262626 60% 100%)', still: 'img/hat-3d-still-009.webp', paint: { crown: C.white, lift: 2.3, lining: 3.3, rope: { kind: 'dash', colors: ['#020202', '#676767'] } } },
      { num: '010', name: 'White / Navy-White Dash Rope', swatch: 'linear-gradient(135deg, #F4F4F6 0 60%, #23305A 60% 100%)', still: 'img/hat-3d-still-010.webp', paint: { crown: C.white, lift: 2.3, lining: 3.3, rope: { kind: 'dash', lay: 'z', colors: ['#020205', '#676767'] } } },
      { num: '011', name: 'White / Green-White Dash Rope', swatch: 'linear-gradient(135deg, #F4F4F6 0 60%, #2E8B57 60% 100%)', still: 'img/hat-3d-still-011.webp', paint: { crown: C.white, lift: 2.3, lining: 3.3, rope: { kind: 'dash', lay: 'z', colors: ['#050a05', '#676767'] } } },
      { num: '012', name: 'Black / Black-White Twist Rope', swatch: 'linear-gradient(135deg, #262626 0 60%, #9A9A9A 60% 100%)', still: 'img/hat-3d-still-012.webp', paint: { crown: C.black, rope: { kind: 'twist', lay: 'z', colors: [R.black, R.white] } } },
      { num: '013', name: 'White / Red-White-Blue Rope', swatch: 'linear-gradient(135deg, #F4F4F6 0 60%, #C8343C 60% 100%)', still: 'img/hat-3d-still-013.webp', paint: { crown: C.white, lift: 2.3, lining: 3.3, rope: { kind: 'stripes', lay: 'z', colors: ['#676767', '#290303', '#676767', '#03050f'] } } },
      // The four camo colorways' swatches show their print (owner, 25 Nov, D-237): a square cut from the front panel of
      // the colorway's own loading picture, so it matches the 3D hat; recut when the 3D session's real prints arrive.
      // The rope keeps its corner; `crown` is the crown color the thread contrast reads (crownHex, hat.js).
      { num: '014', name: 'White Camo / White Rope', swatch: "linear-gradient(135deg, transparent 0 60%, #F4F2EC 60% 100%), url('img/hat-origin-014-swatch.webp') center / cover no-repeat #DADCE0", crown: '#DADCE0', still: 'img/hat-3d-still-014.webp', paint: { camo: ['#d2dbf7', '#bac1d7', '#adb1c4', '#6e738d'], lift: 2.3, lining: 3.3, print: ['img/hat-origin-014-print-light.png', 'img/hat-origin-014-print-mid.png', 'img/hat-origin-014-print-dark.png'], rope: '#676767' } },
      { num: '015', name: 'White Camo / Navy Rope', swatch: "linear-gradient(135deg, transparent 0 60%, #23305A 60% 100%), url('img/hat-origin-015-swatch.webp') center / cover no-repeat #DADCE0", crown: '#DADCE0', still: 'img/hat-3d-still-015.webp', paint: { camo: ['#d2dbf7', '#bdc1d6', '#b1b7ca', '#6f7694'], lift: 2.3, lining: 3.3, print: ['img/hat-origin-015-print-light.png', 'img/hat-origin-015-print-mid.png', 'img/hat-origin-015-print-dark.png'], rope: '#020205' } },
      { num: '016', name: 'Grey / Navy Rope', swatch: 'linear-gradient(135deg, #B9BDC1 0 60%, #23305A 60% 100%)', still: 'img/hat-3d-still-016.webp', paint: { crown: C.grey, weave: 1.2, rope: R.navy } },
      { num: '017', name: 'Grey / White-Black Dash Rope', swatch: 'linear-gradient(135deg, #B9BDC1 0 60%, #262626 60% 100%)', still: 'img/hat-3d-still-017.webp', paint: { crown: C.grey, weave: 1.2, rope: { kind: 'dash', colors: [R.white, R.black] } } },
      { num: '018', name: 'White / Orange-White Dash Rope', swatch: 'linear-gradient(135deg, #F4F4F6 0 60%, #E07A2E 60% 100%)', still: 'img/hat-3d-still-018.webp', paint: { crown: C.white, lift: 2.3, lining: 3.3, rope: { kind: 'dash', colors: ['#441103', '#676767'] } } },
      { num: '019', name: 'White / Black-White Twist Rope', swatch: 'linear-gradient(135deg, #F4F4F6 0 60%, #555555 60% 100%)', still: 'img/hat-3d-still-019.webp', paint: { crown: C.white, lift: 2.3, lining: 3.3, rope: { kind: 'twist', colors: ['#020202', '#676767'] } } },
      { num: '020', name: 'White / Black Rope', swatch: 'linear-gradient(135deg, #F4F4F6 0 60%, #262626 60% 100%)', still: 'img/hat-3d-still-020.webp', paint: { crown: C.white, lift: 2.3, lining: 3.3, rope: '#020202' } },
      { num: '021', name: 'White / Green Rope', swatch: 'linear-gradient(135deg, #F4F4F6 0 60%, #2E8B57 60% 100%)', still: 'img/hat-3d-still-021.webp', paint: { crown: C.white, lift: 2.3, lining: 3.3, rope: '#020a07' } },
      { num: '023', name: 'White / Forest Green Rope', swatch: 'linear-gradient(135deg, #F4F4F6 0 60%, #1F4A36 60% 100%)', still: 'img/hat-3d-still-023.webp', paint: { crown: C.white, lift: 2.3, lining: 3.3, rope: '#030503' } },
      { num: '025', name: 'Black / White Rope', swatch: 'linear-gradient(135deg, #262626 0 60%, #F4F2EC 60% 100%)', still: 'img/hat-3d-still-025.webp', paint: { crown: C.black, rope: R.white } },
      { num: '026', name: 'Powder Blue / Red Rope', swatch: 'linear-gradient(135deg, #A9C8E8 0 60%, #C8343C 60% 100%)', still: 'img/hat-3d-still-026.webp', paint: { crown: C.powder, lift: 1.7, weave: 1.6, rope: '#390404' } },
      { num: '036', name: 'Green Camo / Black Rope', swatch: "linear-gradient(135deg, transparent 0 60%, #262626 60% 100%), url('img/hat-origin-036-swatch.webp') center / cover no-repeat #5E6B4A", crown: '#5E6B4A', still: 'img/hat-3d-still-036.webp', paint: { camo: ['#10130b', '#0f110d', '#090907'], print: ['img/hat-origin-036-print-grey.png', 'img/hat-origin-036-print-black.png'], button: '#10130b', strap: C.black, rope: R.black } },
    ] },
  'the-local': { name: 'The Local', kind: 'Unstructured 5-panel rope hat', rope: true, model: false,
    // Where the decoration sits on the photo (800 px, front on): its centre, and pixels per inch at the crown front.
    place: { x: 400, y: 392, ppi: 54, curve: 5.2 },
    colorways: [
      { num: '001', name: 'White-Green / Green Rope', swatch: 'linear-gradient(135deg, #F4F4F6 0 60%, #2E8B57 60% 100%)', photo: 'img/hat-local-001.webp' },
      { num: '002', name: 'Navy / White Rope', swatch: 'linear-gradient(135deg, #282747 0 60%, #F4F2EC 60% 100%)', photo: 'img/hat-local-002.webp' },
      { num: '003', name: 'White-Powder Blue / Red Rope', swatch: 'linear-gradient(135deg, #E3ECF3 0 60%, #C8343C 60% 100%)', photo: 'img/hat-local-003.webp' },
      { num: '004', name: 'White / Black-Blue Rope', swatch: 'linear-gradient(135deg, #F4F4F6 0 60%, #2B3A5E 60% 100%)', photo: 'img/hat-local-004.webp' }
    ] },
  // The Axis in 3D (tracker t94): the 3D session's file, version 10l (`deliver/the-axis.glb`, delivered 2026-11-24, its
  // note `deliver/the-axis.md`), copied byte for byte. 008 White Camo carries the real hat's print from two pictures
  // (`print`, the 3D session's `camo-for-website.md`; they belong to version 10l's sheet). Its swatch is the print
  // itself, cut from the real photo's left front panel (owner, 25 Nov: "the camo option should show camo print");
  // the hex after it stays, as the crown color the thread contrast reads (`crownHex`, hat.js). Each colorway's `paint` is the 3D session's, matched on its
  // model (v10j) through this page's Front view against these photos (20 Nov); `lift` draws the white cloth brighter
  // than hex allows (hat3d.js). In 3D it keeps the file's own label, the real Brawn & Fox one (`fileLabel`), and its front photo
  // (the one shown here) sits beside the 3D view (`photos`, D-148).
  'the-axis': { name: 'The Axis', kind: 'Structured 6-panel hat', rope: false, model: '../tools/the-axis.glb', fileLabel: true, frontView: 83.4,
    photos: [{ view: 'front', label: 'Front', from: 'photo' }],
    place: { x: 400, y: 338, ppi: 54, curve: 4.6 },
    colorways: [
      { num: '001', name: 'White', swatch: '#F4F4F6', photo: 'img/hat-axis-001.webp', paint: { crown: '#d2dbf7', lift: 2.3 } },
      { num: '002', name: 'Navy', swatch: '#1B203C', photo: 'img/hat-axis-002.webp', paint: { crown: '#05060d' } },
      { num: '003', name: 'Powder Blue', swatch: '#98BAD7', photo: 'img/hat-axis-003.webp', paint: { crown: '#2c559b' } },
      { num: '004', name: 'Stone', swatch: '#8E9587', photo: 'img/hat-axis-004.webp', paint: { crown: '#292e25' } },
      { num: '005', name: 'Black', swatch: '#171718', photo: 'img/hat-axis-005.webp', paint: { crown: '#040404' } },
      { num: '006', name: 'Desert Tan', swatch: '#AB906B', photo: 'img/hat-axis-006.webp', paint: { crown: '#402a17' } },
      { num: '007', name: 'Grey', swatch: '#494848', photo: 'img/hat-axis-007.webp', paint: { crown: '#0f0f0f' } },
      { num: '008', name: 'White Camo', swatch: "url('img/hat-axis-008-swatch.webp') center / cover no-repeat #DADCE0", photo: 'img/hat-axis-008.webp', paint: { camo: ['#d2dbf7', '#b0b7c7', '#5d6180'], lift: 2.3, print: ['img/hat-axis-008-print-pale.png', 'img/hat-axis-008-print-dark.png'] } },
      { num: '009', name: 'Pink', swatch: '#EFC7CA', photo: 'img/hat-axis-009.webp', paint: { crown: '#ff636f' } },
      { num: '010', name: 'Pink', swatch: '#B9D7D8', photo: 'img/hat-axis-010.webp', paint: { crown: '#45949c' } },
      { num: '011', name: 'Bone', swatch: '#EBE8DC', photo: 'img/hat-axis-011.webp', paint: { crown: '#fff6a0' } }
    ] },
  'the-performance-dad': { name: 'The Performance Dad', kind: 'Unstructured low-profile hat', rope: false, model: '../tools/the-performance-dad.glb', fileLabel: true,
    photos: [{ view: 'front', label: 'Front', from: 'photo' }],
    place: { x: 400, y: 362, ppi: 57, curve: 4.8 },
    colorways: [
      { num: '001', name: 'White', swatch: '#F4F4F6', photo: 'img/hat-dad-001.webp', paint: { crown: '#d2dbf7', lift: 1.9, weave: 1.8, weaveFade: [1, 1, 0.05, 0] } },
      { num: '002', name: 'Black', swatch: '#1E1F1F', photo: 'img/hat-dad-002.webp', paint: { crown: '#050505', weave: 2, weaveFade: [1, 1, 0.05, 0], clip: 0.03 } },
      { num: '003', name: 'Grey', swatch: '#63696C', photo: 'img/hat-dad-003.webp', paint: { crown: '#1d2122', weave: 1.8, weaveFade: [1, 1, 0.05, 0] } },
      { num: '004', name: 'Slate', swatch: '#587CA1', photo: 'img/hat-dad-004.webp', paint: { crown: '#142a4c', weave: 1.8, weaveFade: [1, 1, 0.05, 0] } },
      { num: '005', name: 'Beige', swatch: '#E8DFD5', photo: 'img/hat-dad-005.webp', paint: { crown: '#efbd91', lift: 1.15, weave: 1.95, weaveFade: [1, 1, 0.05, 0] } },
      { num: '006', name: 'Navy', swatch: '#252836', photo: 'img/hat-dad-006.webp', paint: { crown: '#05060b', weave: 2, weaveFade: [1, 1, 0.05, 0] } },
      { num: '007', name: 'Light Blue', swatch: '#CCDDF3', photo: 'img/hat-dad-007.webp', paint: { crown: '#4e7efa', lift: 1.4, weave: 1.8, weaveFade: [1, 1, 0.05, 0] } },
      { num: '008', name: 'Purple', swatch: '#B5A9BD', photo: 'img/hat-dad-008.webp', paint: { crown: '#685378', weave: 1.8, weaveFade: [1, 1, 0.05, 0] } },
    ] }
  };
})();

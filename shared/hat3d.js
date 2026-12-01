// The hat page's 3D view (UI-11, spec H-1), drawn the way Angle3D's customizer draws this hat (D-57). The model is
// the original Angle3D file, byte for byte (D-37, D-56), and so is the lighting: studio.hdr, from Angle3D's viewer.
// The recipe is Angle3D's own, read from its storefront config for the Brawn & Fox B2B hat: ACES tone mapping at
// exposure 2 (its "stage light intensity"), the studio lighting only (no lamps, no floor shadow), and colors applied
// as Angle3D does, with the hex read as a linear value: the hat color on the crown, brim and button, the strap and
// rope on their own; the seams (the light tape inside) and the label keep the file's own texture.
// The camera orbits like Angle3D's <model-viewer>: all the way round, and from 22.5° to 157.5° down from straight
// above, so the buyer can turn the hat over and look underneath. Drag, scroll or pinch, arrow keys, or
// Front / Side / Back. The still picture shows until the model is ready (D-30); if 3D can't load, the picture stays
// with a message (UI-26). The patch comes from hat.js.
// After the lock (D-130, H-9) the model is The Origin, drawn in the colorway the buyer picks (hat-colorways.js):
// the same recipe, with each colorway's own colors on the crown, brim and button (two-tone hats give the brim and
// button their own), the rope in its color, and, where the real hat has them, a camo print on the crown and brim
// or a dash, twist or stripe pattern on the rope. Those prints are painted in the browser on the parts' own copy of
// the model's texture, in the same convention (the hex read as linear), so the file itself never changes (D-56).
// Direct embroidery (D-121) is projected straight onto the front of the crown, like the patch; the styles without a
// model show their photo instead (D-138, hat.js), so this view doesn't start for them. The side and back spots (D-168)
// lie on the crown the same way, each cast from its own side: on the wearer's left, and over the strap opening.
// The Axis (6-panel, no rope) is drawn the same way from the 3D session's file (tracker t94), with its own label, the
// real Brawn & Fox one drawn in the file (the style's `fileLabel`), so no Honors label goes over it. Its colorways'
// `paint` comes from the 3D session, matched on that model against the real hats; until then it stays on its photos.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

const LIGHTING = '../tools/studio.hdr';
// The model: hat.glb, or a 3D-session preview (?glb=, local only; hat.js checks it and puts it on the style).
const MODEL = (window.HonorsHat && typeof window.HonorsHat.style?.model === 'string') ? window.HonorsHat.style.model : '../tools/hat.glb';
// Angle3D-style colors. HAT is measured so the crown comes out Honors Forest #1F4A36 (31, 73, 55 against 31, 74, 54;
// Angle3D's nearest hat color is Green 193, #06180f); ROPE is Angle3D's "White 3".
const HAT = '#06130c', ROPE = '#ffffff';
// The patch and its edge are artwork in screen colors (hat.js), so they're left out of the ACES treatment, which
// crushes dark colors, and lifted by this level; measured so the six swatches come out within about 1.4 of 255 on
// average (Forest 30, 74, 54).
const PATCH_LEVEL = 1.8;
// [around, down from straight above], degrees. The hat faces +z (the Front view's camera), so the wearer's left is +x:
// the Side view looks at it there, where the side embroidery sits (D-168).
const VIEWS = { front: [0, 80], side: [90, 80], back: [180, 80] };
const START = { theta: -28, phi: 80, zoom: 0.8 };                   // the three-quarter view of the still picture
const LIMITS = { phi: [22.5, 157.5], zoom: [0.3, 1.05] };           // closer than <model-viewer>'s 0.45, to read small lettering (session 12)
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// A color the way Angle3D applies it: the hex digits used directly as linear values.
export function a3dColor(hex) {
  const c = parseInt(hex.slice(1), 16);
  return new THREE.Color().setRGB(((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255, THREE.LinearSRGBColorSpace);
}
// Which parts each color goes on, as in Angle3D's options (Hat Color, Back Strap Color, Rope Styles).
export const PARTS = { hat: /^(head|visor|button)/i, strap: /^strap/i, rope: /^cord/i };
export function paintParts(root, colors) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const k of Object.keys(PARTS)) if (colors[k] && PARTS[k].test(o.name)) o.material.color.copy(a3dColor(colors[k]));
  });
}
// Angle3D's lighting: its studio environment, ACES tone mapping, exposure 2.
export async function angle3dLighting(renderer, scene, url = LIGHTING) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 2;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const hdr = await new RGBELoader().loadAsync(url), pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromEquirectangular(hdr).texture;
  hdr.dispose(); pm.dispose();
}

// The Brawn & Fox woven label baked into the base texture: one small label inside the hat, both faces (H-7).
// Measured in texture pixels. The Honors text is turned so it reads upright when the hat is turned over in the viewer
// (the camera never flips the hat crown-down); the back face is the same turn, mirrored.
const LABEL_FACES = [{ x: 1497, y: 181, w: 297, h: 112, turn: 'none' }, { x: 29, y: 1533, w: 131, h: 50, turn: 'mirror' }];

// The label's own copy of the base texture, with an Honors woven label painted over both faces. Only the label
// reads it; every other part of the hat keeps the original texture exactly as loaded.
export function honorsLabelTexture(texture) {
  const src = texture.image, c = document.createElement('canvas');
  c.width = src.width; c.height = src.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(src, 0, 0);
  for (const f of LABEL_FACES) {
    const inset = Math.round(f.h * 0.14), iw = f.w - 2 * inset, ih = f.h - 2 * inset;   // inside the stitched border
    const d = g.getImageData(f.x + inset, f.y + inset, iw, ih);
    for (let y = 0; y < ih; y++) for (let x = 0; x < iw; x++) {    // plain charcoal weave where the old mark was
      const i = (y * iw + x) * 4, v = 47 + (((x + y) & 3) < 2 ? 6 : -6) + (((x * 7 + y * 13) % 5) - 2);
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
    }
    g.putImageData(d, f.x + inset, f.y + inset);
    g.save(); g.translate(f.x + f.w / 2, f.y + f.h / 2);
    if (f.turn === 'mirror') g.scale(-1, 1);
    g.fillStyle = '#DAD7CE'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 ' + Math.round(f.h * 0.3) + 'px Figtree, Helvetica, Arial, sans-serif';
    if ('letterSpacing' in g) g.letterSpacing = Math.round(f.h * 0.06) + 'px';
    g.fillText('HONORS', 0, -f.h * 0.07);
    g.font = '600 ' + Math.round(f.h * 0.1) + 'px Figtree, Helvetica, Arial, sans-serif';
    if ('letterSpacing' in g) g.letterSpacing = Math.round(f.h * 0.03) + 'px';
    g.fillText('GOLF SUPPLY', 0, f.h * 0.2);
    g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  Object.assign(t, { flipY: false, colorSpace: texture.colorSpace, wrapS: texture.wrapS, wrapT: texture.wrapT,
    magFilter: texture.magFilter, minFilter: texture.minFilter, anisotropy: texture.anisotropy, channel: texture.channel });
  return t;
}

// ---- Colorways (H-9): prints painted on a part's own copy of the model's texture ----
// A color in Angle3D's convention (hex digits as linear) as the sRGB pixel that decodes to the same linear value, so
// a print multiplied into the texture comes out as that color would on a plain part.
function a3dPixel(hex) {
  const n = parseInt(hex.slice(1), 16), enc = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  return 'rgb(' + [16, 8, 0].map((s) => Math.round(enc(((n >> s) & 255) / 255) * 255)).join(',') + ')';
}
// The print laid over the model's texture (its fabric, stitching and perforations stay), keeping the texture's own
// transparency (the perforations are cut-outs).
function printTexture(texture, drawPrint) {
  const src = texture.image, w = src.width, h = src.height, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  drawPrint(g, w, h);
  g.globalCompositeOperation = 'multiply'; g.drawImage(src, 0, 0);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(src, 0, 0);
  const t = new THREE.CanvasTexture(c);
  Object.assign(t, { flipY: false, colorSpace: texture.colorSpace, wrapS: texture.wrapS, wrapT: texture.wrapT,
    magFilter: texture.magFilter, minFilter: texture.minFilter, anisotropy: texture.anisotropy, channel: texture.channel });
  return t;
}
// A print from PICTURES: the base color, then each further color laid through its own picture (opaque where that
// color, or a later one, lies), in the sheet's own layout. The pictures are made by the 3D session from photos of the
// real hat, so the shapes are the real print's.
function picturePrint(colors, layers) {
  return (g, w, h) => {
    g.fillStyle = a3dPixel(colors[0]); g.fillRect(0, 0, w, h);
    const t = document.createElement('canvas'); t.width = w; t.height = h; const tg = t.getContext('2d');
    layers.forEach((img, i) => {
      tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, w, h); tg.drawImage(img, 0, 0, w, h);
      tg.globalCompositeOperation = 'source-in'; tg.fillStyle = a3dPixel(colors[i + 1]); tg.fillRect(0, 0, w, h);
      g.drawImage(t, 0, 0);
    });
  };
}
function loadPictures(urls) {
  return Promise.all(urls.map((u) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = u; })));
}
// Camo: the base color, then soft-edged blotches of the other colors, the same scatter every time.
function camoPrint(colors) {
  return (g, w, h) => {
    g.fillStyle = a3dPixel(colors[0]); g.fillRect(0, 0, w, h);
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const k = w / 2048;
    for (let layer = 1; layer < colors.length; layer++) {
      g.fillStyle = a3dPixel(colors[layer]);
      const count = Math.round(170 / layer);
      for (let i = 0; i < count; i++) {
        const cx = rnd() * w, cy = rnd() * h, r = (34 + rnd() * 70) * k / Math.sqrt(layer), pts = 9, sx = 0.7 + rnd() * 0.9;
        g.beginPath();
        const ring = [];
        for (let j = 0; j < pts; j++) { const a = j / pts * Math.PI * 2, rr = r * (0.55 + rnd() * 0.75); ring.push([cx + Math.cos(a) * rr * sx, cy + Math.sin(a) * rr]); }
        for (let j = 0; j <= pts; j++) {
          const p = ring[j % pts], q = ring[(j + 1) % pts], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
          if (j === 0) g.moveTo(mx, my); else g.quadraticCurveTo(p[0], p[1], mx, my);
        }
        g.fill();
      }
    }
  };
}
// The rope's strip of the texture runs along its length (u) and round it (v). The Origin's rope is a round braid, and a
// mark on it is a coloured yarn of that braid: it comes to the surface as short stitches, one after the next round the
// rope (eight to a turn), and is back on the same side every ROPE_PITCH pixels along it. The 3D file lays its rope to
// these numbers (of a 2048 sheet): one turn round the rope is ROPE_TURN, its outward side lies at v = ROPE_OUT, and a
// yarn crosses that line where u is a whole number of pitches; the stitches' rows start at ROPE_ROW.
//   dash     one yarn of colors[1]: from the front a slanted chain of four small stitches, every 19 mm
//   stripes  two fat yarns, colors[1] and colors[3], half a turn apart (the red-white-blue rope): each shows as a mark
//            of two lobes, four marks to a turn
//   twist    candy stripes of colors[0] and colors[1], one of each round the rope, 7.7 mm from one to the next
// `lay: 'z'` on a rope leans its marks the other way (the real ropes differ); `share` is colors[1]'s part of a twist.
const ROPE_STRIP = { u: [0.02, 0.955], v: [0, 0.16] }, ROPE_PITCH = 58, ROPE_TURN = 80, ROPE_OUT = 38, ROPE_ROW = 13;
function ropeStitch(g, x, y, k, lean, fat) {
  g.beginPath();
  if (fat) {                                   // two slanted lobes side by side, the one further along lying further round: a mark 5.7 mm long, 2.6 mm tall
    const a = 4.2 * k, b = 5.7 * k, dx = 3.2 * k, dy = 2.7 * k, s = lean * 0.36;
    for (const q of [-1, 1]) {
      const cx = x + q * dx, cy = y + q * lean * dy;
      g.moveTo(cx - a - s * b, cy - b); g.lineTo(cx + a - s * b, cy - b); g.lineTo(cx + a + s * b, cy + b); g.lineTo(cx - a + s * b, cy + b); g.closePath();
    }
  } else {                                     // three diamonds run together in a row: a scalloped stitch 3.8 mm long, 1.4 mm tall at its three crests
    const a = 2.49 * k, b = 4.49 * k;
    for (const c of [-3.32 * k, 0, 3.32 * k]) { g.moveTo(x + c - a, y); g.lineTo(x + c, y - b); g.lineTo(x + c + a, y); g.lineTo(x + c, y + b); g.closePath(); }
  }
  g.fill();
}
function ropePrint(rope) {
  return (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    const x0 = ROPE_STRIP.u[0] * w, x1 = ROPE_STRIP.u[1] * w, y0 = ROPE_STRIP.v[0] * h, y1 = ROPE_STRIP.v[1] * h, k = w / 2048;
    const lean = rope.lay === 'z' ? -1 : 1, P = ROPE_PITCH * k, T = ROPE_TURN * k;
    g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
    g.fillStyle = a3dPixel(rope.colors[0]); g.fillRect(x0, y0, x1 - x0, y1 - y0);
    if (rope.kind === 'twist') {
      const period = 0.4 * P, slant = lean * period / T, reach = Math.abs(slant) * y1 + period;       // one stripe of each colour closes round the rope
      g.transform(1, 0, slant, 1, 0, 0); g.fillStyle = a3dPixel(rope.colors[1]);
      for (let x = x0 - reach; x < x1 + reach; x += period) g.fillRect(x, y0, period * (rope.share || 0.5), y1 - y0);
    } else {
      const fat = rope.kind === 'stripes', yarns = fat ? [[rope.colors[1], 0.25], [rope.colors[3] || rope.colors[1], 0.75]] : [[rope.colors[1], 0]];
      for (const [color, at] of yarns) {
        g.fillStyle = a3dPixel(color);
        // a thin yarn shows eight stitches to a turn; a fat one four marks, one of them on the rope's outward side
        const step = fat ? T / 4 : T / 8;
        for (let y = fat ? ROPE_OUT * k - T / 4 : ROPE_ROW * k - T / 8; y < y1 + step; y += step) {
          const shift = at * P + lean * (y - ROPE_OUT * k) * P / T;
          for (let x = (Math.floor(x0 / P) - 1) * P + ((shift % P) + P) % P; x < x1 + P; x += P) ropeStitch(g, x, y, k, lean, fat);
        }
      }
    }
    g.restore();
  };
}

// A flat, front-facing second UV set on a patch: artwork is projected straight on, centred and never stretched.
function planarUV(mesh) {
  mesh.updateWorldMatrix(true, false);
  const pos = mesh.geometry.attributes.position, pts = [], v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) pts.push(v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld).clone());
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
  const size = Math.max(maxx - minx, maxy - miny), cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
  const uv = new Float32Array(pos.count * 2);
  pts.forEach((p, i) => { uv[2 * i] = (p.x - cx) / size + 0.5; uv[2 * i + 1] = 0.5 - (p.y - cy) / size; });
  mesh.geometry = mesh.geometry.clone(); mesh.geometry.setAttribute('uv1', new THREE.BufferAttribute(uv, 2));
}

// ---- Patch sizes (D-170, D-198, tracker t73) ----
// The files' patches as the 3D session built them: the whole patch to the outside of its edge, in real inches
// (deliver/the-origin.md; The Axis's file has the same three). The buyer's size (hat.js) is made from them in the
// browser, so the file never changes (D-56): the printed face grows or shrinks about its centre, the edge keeps its
// width, and every point keeps its height above the crown (the crown measured once per shape, along the patch's own
// facing), so a patch of any size lies on the crown the way the file's does.
const AS_BUILT = { Round: [2.25, 2.25], Square: [2.25, 2.25], Rectangular: [3, 1.75] };
const CROWN_STEP = 0.08;   // inches between the crown heights measured under a patch

const stage = document.querySelector('[data-hat-stage]');
const STYLE = window.HonorsHat && window.HonorsHat.style;
if (stage && (!STYLE || STYLE.model)) start();

function start() {
  const mount = stage.querySelector('[data-hat-canvas]'), msg = stage.querySelector('[data-hat-msg]');
  const fail = () => { stage.classList.remove('is-loading'); stage.classList.add('is-failed'); msg.hidden = false; };
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { fail(); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  mount.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(24, 1, 0.01, 100);

  const now = { ...START }, goal = { ...START };
  let model = null, radius = 1, badges = {}, fronts = [], edges = [], colorTex = null, heightTex = null, dirty = true, frame = 0;

  // ---- The colorway: colors in Angle3D's convention, and the prints (camo, patterned ropes), cached per colorway ----
  const parts = { head: [], visor: [], button: [], strap: [], rope: [] }, prints = {}, linings = [], clips = [], weaves = new Set();   // linings: the net behind the front panel (`lining` in a paint)
  let base = null, painted = null;
  // The weave picture's smaller copies for `weaveFade`: each point of a copy is the mean of the four it covers in the copy before (as the screen's own
  // smaller copies are made), then the occlusion (red, the channel the weave is read from) is flattened about the picture's own mean by that copy's share,
  // so the cloth's colour does not move.
  const weaveOwn = new Map(), weaveSets = new Map();
  function fadedCopies(img, keep) {
    let w = img.width, h = img.height; const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    let px = Float32Array.from(g.getImageData(0, 0, w, h).data), mean = 0; for (let k = 0; k < px.length; k += 4) mean += px[k]; mean /= px.length / 4;
    for (let lvl = 0, copies = []; ; lvl++) {
      const share = keep[Math.min(lvl, keep.length - 1)], out = document.createElement('canvas'), id = new ImageData(w, h), d = id.data; out.width = w; out.height = h;
      for (let k = 0; k < d.length; k += 4) { d[k] = Math.round(mean + (px[k] - mean) * share); d[k + 1] = Math.round(px[k + 1]); d[k + 2] = Math.round(px[k + 2]); d[k + 3] = 255; }
      out.getContext('2d').putImageData(id, 0, 0); copies.push(out);
      if (w === 1 && h === 1) return copies;
      const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), half = new Float32Array(W * H * 4);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const a = (2 * y * w + 2 * x) * 4, b = (2 * y * w + Math.min(2 * x + 1, w - 1)) * 4, e = (Math.min(2 * y + 1, h - 1) * w + 2 * x) * 4, f = (Math.min(2 * y + 1, h - 1) * w + Math.min(2 * x + 1, w - 1)) * 4;
        for (let ch = 0; ch < 4; ch++) half[(y * W + x) * 4 + ch] = (px[a + ch] + px[b + ch] + px[e + ch] + px[f + ch]) / 4;
      }
      px = half; w = W; h = H;
    }
  }
  function fadeWeave(keep) {
    const key = keep && keep.length ? keep.join() : '';
    weaves.forEach((t) => {
      const own = weaveOwn.get(t);
      if ((own ? own.key : '') === key) return;                                                              // a hat that never names `weaveFade` is never touched
      if (!key) { t.mipmaps = []; t.generateMipmaps = own.generateMipmaps; t.minFilter = own.minFilter; own.key = ''; t.needsUpdate = true; return; }
      if (!own) weaveOwn.set(t, { key, generateMipmaps: t.generateMipmaps, minFilter: t.minFilter }); else own.key = key;
      const sets = weaveSets.get(t.source) || weaveSets.set(t.source, {}).get(t.source);
      t.mipmaps = sets[key] = sets[key] || fadedCopies(t.image, keep); t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true;
    });
  }
  function paintColorway(cw) {
    const key = cw.num, paint = cw.paint || { crown: HAT, rope: ROPE };
    if (painted === key) return;
    painted = key;
    const camo = paint.camo, crown = camo ? '#ffffff' : paint.crown, brim = camo ? '#ffffff' : paint.brim || crown;
    const button = paint.button || paint.brim || (camo ? camo[0] : crown);
    let camoMap = null;
    if (camo && base && paint.print) {                                                                    // the real print, from pictures
      const pk = 'pic' + paint.print.join() + camo.join();
      if (prints[pk] && prints[pk].isTexture) camoMap = prints[pk];
      else if (!prints[pk]) { prints[pk] = 'loading'; loadPictures(paint.print).then((imgs) => { prints[pk] = printTexture(base, picturePrint(camo, imgs)); if (painted === key) { painted = null; paintColorway(cw); } }).catch(() => { prints[pk] = null; }); }
    } else if (camo && base) camoMap = prints['camo' + camo.join()] = prints['camo' + camo.join()] || printTexture(base, camoPrint(camo));
    // `lift` (the 3D session, The Axis): how many times brighter than its hex the cloth is drawn, since hex stops at ff
    // and pure white cloth would draw darker than the stage; a paint without it draws exactly as before.
    // `weave` (the 3D session, The Origin): how many times stronger this colourway's cloth weave is drawn. The weave is
    // the hat file's occlusion picture (mean 0.70), which the tone mapping squeezes on bright colours. The cloth's colour
    // is raised by what the stronger layer takes on average, so the hat's colour does not move; a part without that
    // picture (strap, rope) is untouched, and a paint without `weave` draws exactly as before.
    const lift = paint.lift || 1, weave = paint.weave || 1, even = 0.7 / (1 - 0.3 * weave);
    const set = (list, hex, map) => list.forEach((m) => { const w = m.aoMap ? weave : 1; m.color.copy(a3dColor(hex)).multiplyScalar(lift * (w !== 1 ? even : 1)); if (m.aoMap) m.aoMapIntensity = w; m.map = map || m.userData.baseMap; m.needsUpdate = true; });
    set(parts.head, crown, camoMap); set(parts.visor, brim, camoMap); set(parts.strap, paint.strap || crown, paint.print ? null : camoMap);   // a hat with a real print has a plain strap, in its own colour if the colourway names one (`strap`)
    set(parts.button, button, null);
    // `lining` (the 3D session, The Origin): how many times brighter than the hat file's own grey the net behind the
    // front panel is drawn (white on the white hats, as on the real ones); a paint without it leaves the net as the file has it.
    linings.forEach((m) => { m.color.copy(m.userData.ownColor).multiplyScalar(paint.lining || 1); m.needsUpdate = true; });
    // `clip` (the 3D session, The Performance Dad): how many times brighter than the hat file's own white the plastic clip,
    // its elastic and the hook strip are drawn (the black hat's are black: 0.03); a paint without it draws exactly as before.
    clips.forEach((m) => { m.color.copy(m.userData.ownColor).multiplyScalar(paint.clip === undefined ? 1 : paint.clip); m.needsUpdate = true; });
    // `weaveFade` (the 3D session, The Performance Dad): how much of the cloth's weave each SMALLER copy of the weave picture keeps: the first number is for
    // the picture itself, the next for the copy half its size, then a quarter, and so on; the last number holds for every smaller copy. The screen draws
    // from the smaller copies when the hat is small on it. The real cloth's weave is too fine to show at the page's normal size (the store photos are smooth
    // there); drawn whole at every size, the 3D hat showed a grid of lines when zoomed out. A paint without it draws exactly as before.
    fadeWeave(paint.weaveFade);
    const rope = paint.rope;
    if (!parts.rope.length) { /* a hat without a rope (The Axis) */ }
    else if (!rope || typeof rope === 'string' || !base) set(parts.rope, typeof rope === 'string' ? rope : ROPE, null);
    else set(parts.rope, '#ffffff', prints['rope' + rope.kind + rope.colors.join() + (rope.lay || '') + (rope.share || '')] = prints['rope' + rope.kind + rope.colors.join() + (rope.lay || '') + (rope.share || '')] || printTexture(base, ropePrint(rope)));
    request();
  }

  // ---- The hat's own inch: model units per real inch, so the embroidery comes out at its real size on any hat file,
  // whatever units it was made in (today The Origin's file is 1.4 times real size and The Axis's is in metres). In order:
  // 1. the file's own word for it, `extras.unitsPerInch` on its scene (three.js: the scene's userData), which the 3D
  //    session adds to each new hat file;
  // 2. else its front patch, from AS_BUILT's real sizes (measurePatch; the Round badge, else any it can measure; taken
  //    across, as the 3D session measured them), but only if the crown then comes out as wide as a hat's (CROWN_INCHES);
  // 3. else the crown's own width, as a typical crown's (CROWN_TYPICAL; today's are 7.46 and 7.35 in).
  // The console names the one used (a warning for the last); inspect() reports it. ----
  const CROWN_INCHES = [6.9, 7.9], CROWN_TYPICAL = 7.4;
  let inchUnits = 0, inchSource = null;
  function inch() {
    if (inchUnits) return inchUnits;
    const wide = crown().box.max.x - crown().box.min.x, said = Number(model.userData && model.userData.unitsPerInch);
    if (said > 0) { inchUnits = said; inchSource = 'file'; }
    else {
      for (const k of ['Round', ...Object.keys(AS_BUILT).filter((x) => x !== 'Round')]) {
        const f = badges[k] && measurePatch(k), per = f && f.per[0];
        if (per > 0 && wide / per >= CROWN_INCHES[0] && wide / per <= CROWN_INCHES[1]) { inchUnits = per; inchSource = 'patch'; break; }
      }
      if (!inchUnits) { inchUnits = wide / CROWN_TYPICAL; inchSource = 'crown'; }
    }
    const say = 'Hat 3D: ' + inchUnits.toPrecision(4) + ' model units a real inch, from ' + { file: "the file's own unitsPerInch", patch: 'its front patch', crown: 'its crown width, as a typical ' + CROWN_TYPICAL + ' in crown' }[inchSource] + '.';
    if (inchSource === 'crown') console.warn(say); else console.info(say);
    return inchUnits;
  }
  // Where the front's decoration sits: the round patch's centre, or on a file without one, the crown's middle across at
  // the height today's files put the patch, as a share of the crown's height (The Origin 0.482, The Axis 0.596: 0.54).
  const FRONT_HEIGHT = 0.54;
  function frontCentre() {
    const round = (badges.Round || []).find((m) => /Front/.test(m.name));
    if (round) return new THREE.Box3().setFromObject(round).getCenter(new THREE.Vector3());
    const { box, mid } = crown();
    return new THREE.Vector3(mid.x, box.min.y + FRONT_HEIGHT * (box.max.y - box.min.y), box.max.z);
  }

  // ---- Embroidery skins: a thin skin over the crown, made by casting rays onto the fabric along `dir` over a grid
  // `w` by `h` (model units) around `centre`, so the artwork lies on the fabric, projected straight on. `across` and
  // `up` are the artwork's right and up as seen looking along `dir` (the three at right angles); the canvas's square
  // spans `w` with the area centred top to bottom (u = across / w + 0.5, v = 0.5 − up / w), as on the front's canvas.
  // `color` and `height` are its textures. Only the crown's near half counts, so a ray through the strap opening never
  // lands inside the far side. Rays are tried only against the crown's triangles under the area (nearCrown). ----
  const SKIN_STEP = 0.106, SKIN_LIFT = 0.0276;   // inches: between rays (the front's area is the 34 × 20 grid it always was), and off the cloth (0.7 mm)
  let crownCache = null;
  function crown() {
    if (!crownCache) {
      // (the 3D session, The Performance Dad) `Head_Floor` is the shade inside the crown's mouth, not cloth: left out here, so the back spot's rays up the
      // back pass through the strap opening to its real top edge. It is still painted with the crown (parts.head).
      const heads = []; model.traverse((o) => { if (o.isMesh && /^head/i.test(o.name) && !/^head_floor/i.test(o.name)) heads.push(o); });
      model.updateMatrixWorld(true);
      const box = new THREE.Box3(); heads.forEach((m) => box.expandByObject(m));
      // Each part's triangles in the scene's space, three corners each, worked out once.
      const tris = heads.map((m) => {
        const pos = m.geometry.attributes.position, index = m.geometry.index, n = index ? index.count : pos.count;
        const at = new Float32Array(pos.count * 3), p = new THREE.Vector3(), world = new Float32Array(n * 3);
        for (let i = 0; i < pos.count; i++) { p.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); at[3 * i] = p.x; at[3 * i + 1] = p.y; at[3 * i + 2] = p.z; }
        for (let k = 0; k < n; k++) { const i = 3 * (index ? index.getX(k) : k); world[3 * k] = at[i]; world[3 * k + 1] = at[i + 1]; world[3 * k + 2] = at[i + 2]; }
        return { material: m.material, world };
      });
      tris.forEach((t, i) => { t.index = i; });
      crownCache = { heads, box, mid: box.getCenter(new THREE.Vector3()), reach: box.getSize(new THREE.Vector3()).length(), tris };
    }
    return crownCache;
  }
  // The crown's triangles a ray cast along `dir` within `halfA` across and `halfB` up of `centre` could land on first:
  // those overlapping that area across and up, on the crown's near half (the only hits a skin keeps), as throwaway
  // meshes (each with its part's material, so they're hit from the same sides), one per small cell of the area, so a ray
  // tries only the cells it passes. A ray in the area meets the same first triangle as against the whole crown, in a
  // fraction of the time (as measurePatch tries only the crown near a patch).
  const CELLS = [12, 6];   // across, up
  function nearCrown(centre, dir, across, up, halfA, halfB) {
    const { tris, mid } = crown(), cells = new Map(), ca = centre.dot(across), cb = centre.dot(up), cd = mid.dot(dir), [NA, NB] = CELLS;
    for (const t of tris) {
      const W = t.world;
      for (let k = 0; k < W.length; k += 9) {
        let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity, d0 = Infinity;
        for (let v = k; v < k + 9; v += 3) {
          const a = W[v] * across.x + W[v + 1] * across.y + W[v + 2] * across.z - ca, b = W[v] * up.x + W[v + 1] * up.y + W[v + 2] * up.z - cb;
          const d = W[v] * dir.x + W[v + 1] * dir.y + W[v + 2] * dir.z - cd;
          if (a < a0) a0 = a;
          if (a > a1) a1 = a;
          if (b < b0) b0 = b;
          if (b > b1) b1 = b;
          if (d < d0) d0 = d;
        }
        if (a1 < -halfA || a0 > halfA || b1 < -halfB || b0 > halfB || d0 >= 0) continue;
        const ia = Math.min(NA - 1, Math.max(0, Math.floor(((a0 + a1) / 2 + halfA) / (2 * halfA) * NA)));
        const ib = Math.min(NB - 1, Math.max(0, Math.floor(((b0 + b1) / 2 + halfB) / (2 * halfB) * NB)));
        const key = (t.index * NB + ib) * NA + ia;
        let c = cells.get(key);
        if (!c) cells.set(key, (c = { material: t.material, keep: [] }));
        for (let v = k; v < k + 9; v++) c.keep.push(W[v]);
      }
    }
    return [...cells.values()].map((c) => {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(c.keep, 3)); g.computeBoundingSphere();
      return new THREE.Mesh(g, c.material);
    });
  }
  const dropNear = (list) => list.forEach((m) => m.geometry.dispose());
  // A skin's directions on cloth facing `n`: cast against it, the hat's up laid in the cloth, and across to the right.
  function frameOn(n) {
    const dir = n.clone().negate(), up = new THREE.Vector3(0, 1, 0).addScaledVector(n, -n.y).normalize();
    return { dir, up, across: new THREE.Vector3().crossVectors(dir, up).normalize() };
  }
  // A row of a wrapped spot, as its stitches lie: from where a ray along `dir` through `from` meets the cloth, walking
  // the cloth sideways (level, to the right as seen along `dir`) in small steps, the points `a` along the cloth from
  // there, each with the cloth's facing. Stitches keep their length on a curved crown, so every row of a wide spot
  // covers its full width on the cloth, however the crown curves round and narrows towards the top. Where the cloth
  // ends, the points beyond are left out (null).
  function walk(from, dir, as, near) {
    const { mid, reach } = crown(), Y = new THREE.Vector3(0, 1, 0), ray = new THREE.Raycaster(), ds = SKIN_STEP * inch() / 2;
    const onCloth = (p, d) => {
      ray.set(p.clone().addScaledVector(d, -reach), d);
      const hit = firstHit(ray, near, mid);
      if (!hit) return null;
      const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      return { p: hit.point.clone(), n: n.dot(d) > 0 ? n.negate() : n };
    };
    // Each row starts from the area's own facing (against `dir`), not the cell it starts in, so a row starting on a
    // seam doesn't kink.
    const out = as.map(() => null), hit = onCloth(from, dir), start = hit && { p: hit.p, n: dir.clone().negate() };
    if (!start) return out;
    const most = 4 * Math.ceil(Math.max(...as.map(Math.abs)) / ds) + 8;   // a safe bound on the steps each way
    for (const sign of [1, -1]) {
      const todo = as.map((a, i) => i).filter((i) => (sign > 0 ? as[i] >= 0 : as[i] < 0)).sort((x, y) => Math.abs(as[x]) - Math.abs(as[y]));
      let p = start.p, n = start.n, s = 0, steps = 0;
      while (todo.length && Math.abs(as[todo[0]]) < 1e-9) out[todo.shift()] = start;
      while (todo.length && steps++ < most) {
        const t = new THREE.Vector3().crossVectors(Y, n).normalize().multiplyScalar(sign);
        const next = onCloth(p.clone().addScaledVector(t, ds), n.clone().negate());
        if (!next) break;
        const seg = next.p.distanceTo(p);
        if (seg < ds * 0.05) break;   // no headway (cloth facing straight up or down): stop, never hang
        while (todo.length && Math.abs(as[todo[0]]) <= s + seg) {
          const f = seg ? (Math.abs(as[todo[0]]) - s) / seg : 0;
          out[todo.shift()] = { p: p.clone().lerp(next.p, f), n: n.clone().lerp(next.n, f).normalize() };
        }
        p = next.p; n = next.n; s += seg;
      }
    }
    return out;
  }
  // The first hit on the crown's near half along a ray, or null.
  function firstHit(ray, near, mid) {
    const hit = ray.intersectObjects(near, false)[0];
    return hit && hit.point.clone().sub(mid).dot(ray.ray.direction) < 0 ? hit : null;
  }
  // `wrap`: each row walked along the cloth (walk), for a spot whose size is measured on the cloth; without it (the
  // front) every ray is cast along `dir`, straight on.
  function buildSkin({ centre, dir, across, up, w, h, color, height, wrap = false }) {
    const { heads, mid, reach } = crown();
    if (!heads.length) return null;
    const I = inch(), step = SKIN_STEP * I;
    const nx = Math.max(8, Math.round(w * 1.02 / step)), ny = Math.max(4, Math.round(h * 1.06 / step));
    const near = wrap ? nearCrown(centre, dir, across, up, w * 0.75, h * 0.6 + w * 0.15) : nearCrown(centre, dir, across, up, w * 0.52, h * 0.54);
    const as = []; for (let i = 0; i <= nx; i++) as.push(-w * 0.51 + (1.02 * w) * i / nx);
    const ray = new THREE.Raycaster(), pos = [], uv = [], idx = [], grid = [], nrm = new THREE.Vector3(), from = new THREE.Vector3();
    for (let j = 0; j <= ny; j++) {
      const b = h * 0.53 - (1.06 * h) * j / ny, row = wrap ? walk(centre.clone().addScaledVector(up, b), dir, as, near) : null;
      for (let i = 0; i <= nx; i++) {
        const a = as[i];
        let p;
        if (wrap) { const q = row[i]; if (q) p = q.p.clone().addScaledVector(q.n, SKIN_LIFT * I); }
        else {
          ray.set(from.copy(centre).addScaledVector(across, a).addScaledVector(up, b).addScaledVector(dir, -reach), dir);
          const hit = firstHit(ray, near, mid);
          if (hit) {
            nrm.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
            if (nrm.dot(dir) > 0) nrm.negate();
            p = hit.point.clone().addScaledVector(nrm, SKIN_LIFT * I);
          }
        }
        if (!p) { grid.push(-1); continue; }
        grid.push(pos.length / 3); pos.push(p.x, p.y, p.z);
        uv.push(a / w + 0.5, 0.5 - b / w);
      }
    }
    dropNear(near);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = grid[j * (nx + 1) + i], b = grid[j * (nx + 1) + i + 1], d = grid[(j + 1) * (nx + 1) + i], e = grid[(j + 1) * (nx + 1) + i + 1];
      if (a < 0 || b < 0 || d < 0 || e < 0) continue;
      idx.push(a, d, b, b, d, e);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('uv1', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    // Thread, like the embroidered patch's: out of the ACES treatment at the patch's level so the thread color stays true.
    const mat = new THREE.MeshPhysicalMaterial({ map: color, bumpMap: height, bumpScale: 3, transparent: true, alphaTest: 0.04,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.95, sheen: 0.35, sheenRoughness: 0.7, toneMapped: false });
    mat.color.setScalar(PATCH_LEVEL);
    const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 2;
    // The model's root was moved to centre it; the skin is in the scene's own space, so it sits beside the model.
    scene.add(mesh);
    return mesh;
  }

  // ---- Direct embroidery (D-121): the skin over the front of the crown, cast straight in from the front over the area
  // (its real size in this hat's inches), centred where the front patch sits (frontCentre), with the same canvases as
  // the patch ----
  let decal = null;
  function buildDecal() {
    if (!parts.head.length) return null;
    model.updateMatrixWorld(true);
    const c = frontCentre();
    const A = window.HonorsHat.AREA, w = A.inches * inch();
    const mesh = buildSkin({ centre: c, dir: new THREE.Vector3(0, 0, -1), across: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 1, 0),
      w, h: w * A.h, color: colorTex, height: heightTex });
    if (mesh) mesh.name = 'Embroidery';
    return mesh;
  }

  // ---- Side and back embroidery (D-168): each spot's own skin and textures, from hat.js's H.latest.spots ----
  // Where each spot sits is a placeholder until Chuck's photos (OQ-7, form q21), measured on the model rather than marked
  // in it (the file never changes, D-56), in this hat's own inches:
  // - the side: on the wearer's left (+x), at the front patch's height (frontCentre), halfway between the crown's front
  //   and back;
  // - the back: over the strap opening. Rays cast in along +z from behind up the crown's middle across (its own, not the
  //   file's, which a part sticking out to one side would move), from the crown's bottom: the lowest run that misses the crown's back half is the opening, and its top is
  //   the opening's top edge. The spot is centred h / 2 plus 0.2 in above that edge, along the cloth.
  // Each is placed by the cloth's own facing there (the crown's normals under the area, averaged), with the hat's up
  // laid in the cloth, and its rows walked along the cloth (walk), so its stitches cover their stated size on the cloth
  // however the crown leans and curves.
  const SPOT_IDS = ['side', 'back'], OPENING_STEP = 0.02;   // inches between the rays up the back
  const spots = { side: null, back: null };
  // The cloth's facing over an area: the crown's normals under a few rays cast along `dir`, averaged and turned to face
  // back along `dir`; null where no ray finds the cloth.
  function facing(centre, dir, across, up, w, h) {
    const { mid, reach } = crown(), near = nearCrown(centre, dir, across, up, w * 0.52, h * 0.54);
    const ray = new THREE.Raycaster(), from = new THREE.Vector3(), n = new THREE.Vector3(), sum = new THREE.Vector3();
    for (let j = 0; j <= 4; j++) for (let i = 0; i <= 6; i++) {
      ray.set(from.copy(centre).addScaledVector(across, w * (i / 6 - 0.5)).addScaledVector(up, h * (0.5 - j / 4)).addScaledVector(dir, -reach), dir);
      const hit = firstHit(ray, near, mid);
      if (!hit) continue;
      n.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
      sum.add(n.dot(dir) > 0 ? n.negate() : n);
    }
    dropNear(near);
    return sum.lengthSq() ? sum.normalize() : null;
  }
  let opening;   // the strap opening's top edge: { y, point } (the point on the cloth just above it); null if none
  function openingTop() {
    if (opening !== undefined) return opening;
    const { box, mid, reach } = crown(), step = OPENING_STEP * inch(), d = new THREE.Vector3(0, 0, 1);
    const near = nearCrown(new THREE.Vector3(mid.x, mid.y, mid.z), d, new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0), step, (box.max.y - box.min.y) / 2 + step);
    const ray = new THREE.Raycaster(), from = new THREE.Vector3();
    let missed = false;
    opening = null;
    for (let y = box.min.y; y <= box.max.y; y += step) {
      ray.set(from.set(mid.x, y, mid.z - reach), d);
      const hit = firstHit(ray, near, mid);
      if (!hit) missed = true;
      else if (missed) { opening = { y: y - step / 2, point: hit.point.clone() }; break; }
    }
    dropNear(near);
    return opening;
  }
  function spotPlace(id, w, h) {
    const { box, mid, reach } = crown();
    let f = id === 'side'
      ? { dir: new THREE.Vector3(-1, 0, 0), across: new THREE.Vector3(0, 0, -1), up: new THREE.Vector3(0, 1, 0) }
      : { dir: new THREE.Vector3(0, 0, 1), across: new THREE.Vector3(-1, 0, 0), up: new THREE.Vector3(0, 1, 0) };
    if (id === 'side') {
      const guess = new THREE.Vector3(box.max.x, frontCentre().y, (box.min.z + box.max.z) / 2);
      // The cloth there, then its facing (twice: the second over the area as the first turned it).
      const near = nearCrown(guess, f.dir, f.across, f.up, w * 0.52, h * 0.54), hit = firstHit(new THREE.Raycaster(guess.clone().addScaledVector(f.dir, -reach), f.dir), near, mid);
      dropNear(near);
      const at = hit ? hit.point : guess;
      for (let k = 0; k < 2; k++) { const n = facing(at, f.dir, f.across, f.up, w, h); if (n) f = frameOn(n); }
      return { centre: at, ...f };
    }
    const top = openingTop(), lift = 0.2 * inch() + h / 2;
    const edge = top ? top.point : new THREE.Vector3(mid.x, box.min.y, box.min.z);   // no opening found: the crown's bottom
    let centre = edge.clone().addScaledVector(f.up, lift);
    for (let k = 0; k < 2; k++) {
      const n = facing(centre, f.dir, f.across, f.up, w, h);
      if (!n) break;
      f = frameOn(n); centre = edge.clone().addScaledVector(f.up, lift);
    }
    return { centre, ...f };
  }
  // A spot's textures, of its own two canvases (kept for the page's life by hat.js), like the front's; until hat.js
  // hands them over, of a blank one, so a skin can be built ahead.
  const BLANK = document.createElement('canvas'); BLANK.width = BLANK.height = 1;
  function spotTexture(canvas, srgb) {
    const t = new THREE.CanvasTexture(canvas);
    t.flipY = false; t.channel = 1; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function spotRecord(id) {
    return spots[id] || (spots[id] = { color: BLANK, height: BLANK, colorTex: spotTexture(BLANK, true), heightTex: spotTexture(BLANK, false), version: null, skins: {} });
  }
  // A spot's skin at a size (real inches), built once and kept, hidden until it's shown; its key.
  function spotSkin(id, wIn, hIn) {
    const s = spotRecord(id), key = wIn + 'x' + hIn;
    if (!(key in s.skins)) {
      const w = wIn * inch(), h = hIn * inch();
      const mesh = buildSkin({ ...spotPlace(id, w, h), w, h, color: s.colorTex, height: s.heightTex, wrap: true });
      if (mesh) { mesh.name = 'Embroidery ' + id; mesh.visible = false; }
      s.skins[key] = mesh;
    }
    return key;
  }
  // The spots' skins built ahead, one at a time once the hat shows (after the patches are measured, from hat.js's
  // SPOT_SIZES), so switching a spot on, or the back between its arch and logo, only shows a skin that's there. The
  // first is shown to the renderer for a moment (compile draws nothing), so a spot's first showing doesn't wait on its
  // shader.
  function spotJobs() {
    const S = window.HonorsHat.SPOT_SIZES;
    if (!S) return [];
    return [['side', S.side], ['back', S.arch], ['back', S.logo]].map(([id, s], i) => () => {
      const mesh = spotRecord(id).skins[spotSkin(id, s.w, s.h)];
      if (i === 0 && mesh && !mesh.visible) { mesh.visible = true; renderer.compile(scene, cam); mesh.visible = false; }
    });
  }
  // Each spot: its skin for its size is shown while hat.js sends it (built then if it wasn't built ahead). A spot
  // switched off is only hidden: it comes back with the same canvases at the same version, so its skins and textures
  // are kept; its textures are sent again only when it's repainted (a new version) or given new canvases.
  function applySpots(list) {
    for (const id of SPOT_IDS) {
      const d = list && list[id];
      if (!d && !spots[id]) continue;
      const s = spotRecord(id);
      if (d && (d.color !== s.color || d.height !== s.height)) {
        const old = [s.colorTex, s.heightTex];
        s.color = d.color; s.height = d.height; s.colorTex = spotTexture(d.color, true); s.heightTex = spotTexture(d.height, false);
        Object.values(s.skins).forEach((m) => { if (m) { m.material.map = s.colorTex; m.material.bumpMap = s.heightTex; } });
        old.forEach((t) => t.dispose());
        s.version = d.version;
      }
      const key = d ? spotSkin(id, d.w, d.h) : null;
      if (d && d.version !== s.version) { s.colorTex.needsUpdate = true; s.heightTex.needsUpdate = true; s.version = d.version; }
      Object.entries(s.skins).forEach(([k, m]) => { if (m) m.visible = !!d && k === key; });
    }
  }
  const spotShown = (id) => !!spots[id] && Object.values(spots[id].skins).some((m) => m && m.visible);

  // ---- Patch sizes: each shape measured once (its facing, face, edge, inches and the crown under it), then made at
  // the buyer's size whenever it changes ----
  const fits = {};
  function measurePatch(name) {
    if (name in fits) return fits[name];
    const meshes = badges[name] || [], front = meshes.find((m) => /_Front$/.test(m.name)), edge = meshes.find((m) => /_Outline$/.test(m.name));
    if (!front || !edge || !AS_BUILT[name]) return (fits[name] = null);
    model.updateMatrixWorld(true);
    // Sizes are taken straight from the front (the hat's +Z, the Front view), as the 3D session measured the patches
    // and as the artwork is projected (planarUV): across, up, and out towards the viewer. (Measured along the patch's
    // own tilt instead, the crown's sideways curve read as extra height, and a 1 in round came out 1.13 in tall.)
    const u = new THREE.Vector3(1, 0, 0), v = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3(0, 0, 1);
    const O = new THREE.Box3().setFromObject(front).getCenter(new THREE.Vector3());
    // Each point as (across, up, out) from O.
    const local = (m) => {
      const pos = m.userData.base.attributes.position, out = new Float32Array(pos.count * 3), p = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) {
        p.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld).sub(O);
        out[3 * i] = p.dot(u); out[3 * i + 1] = p.dot(v); out[3 * i + 2] = p.dot(n);
      }
      return out;
    };
    const extent = (P) => { const e = [Infinity, -Infinity, Infinity, -Infinity]; for (let i = 0; i < P.length; i += 3) { e[0] = Math.min(e[0], P[i]); e[1] = Math.max(e[1], P[i]); e[2] = Math.min(e[2], P[i + 1]); e[3] = Math.max(e[3], P[i + 1]); } return e; };
    const parts = meshes.map((m) => ({ m, P: local(m), front: m === front }));
    const fe = extent(parts.find((x) => x.front).P), ee = extent(parts.find((x) => x.m === edge).P);
    const s0 = (fe[0] + fe[1]) / 2, t0 = (fe[2] + fe[3]) / 2, a = (fe[1] - fe[0]) / 2, b = (fe[3] - fe[2]) / 2;
    const rim = [s0 - a - ee[0], ee[1] - s0 - a, t0 - b - ee[2], ee[3] - t0 - b];   // the edge: left, right, bottom, top
    const per = [(ee[1] - ee[0]) / AS_BUILT[name][0], (ee[3] - ee[2]) / AS_BUILT[name][1]];   // model units per real inch
    // The crown's height under the patch, on a grid wide enough for the largest size (3 × 2 in) and a margin, from
    // rays cast straight in along the facing; only the crown's parts near the patch are tried.
    const S = Math.max(ee[1] - s0, s0 - ee[0], 1.6 * per[0]) + 0.15 * per[0], T = Math.max(ee[3] - t0, t0 - ee[2], 1.1 * per[1]) + 0.15 * per[1];
    const nx = Math.ceil(2 * S / (CROWN_STEP * per[0])), ny = Math.ceil(2 * T / (CROWN_STEP * per[1]));
    const at = (s, tt, h) => O.clone().addScaledVector(u, s).addScaledVector(v, tt).addScaledVector(n, h);
    const slab = new THREE.Box3();
    for (const s of [s0 - S, s0 + S]) for (const tt of [t0 - T, t0 + T]) for (const h of [-1.2 * per[0], 0.6 * per[0]]) slab.expandByPoint(at(s, tt, h));
    // The crown's triangles near the patch, laid flat along the facing: each grid point keeps the outermost crown above
    // it (what a ray straight in would hit first), measured in milliseconds instead of casting a ray per point.
    const lo = -1.2 * per[0], hgt = new Float32Array((nx + 1) * (ny + 1)).fill(NaN), q = new THREE.Vector3();
    model.traverse((o) => {
      if (!o.isMesh || !/^head/i.test(o.name) || !slab.intersectsBox(new THREE.Box3().setFromObject(o))) return;
      const pos = o.geometry.attributes.position, idx = o.geometry.index, L = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) { q.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).sub(O); L[3 * i] = q.dot(u); L[3 * i + 1] = q.dot(v); L[3 * i + 2] = q.dot(n); }
      const count = idx ? idx.count : pos.count;
      for (let k = 0; k < count; k += 3) {
        const A = 3 * (idx ? idx.getX(k) : k), B = 3 * (idx ? idx.getX(k + 1) : k + 1), C = 3 * (idx ? idx.getX(k + 2) : k + 2);
        if (Math.max(L[A + 2], L[B + 2], L[C + 2]) < lo) continue;   // behind the front of the crown
        const ax = L[A], ay = L[A + 1], bx = L[B], by = L[B + 1], cx = L[C], cy = L[C + 1];
        const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
        if (Math.abs(det) < 1e-12) continue;   // edge-on to the facing
        const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - s0 + S) / (2 * S) * nx)), i1 = Math.min(nx, Math.floor((Math.max(ax, bx, cx) - s0 + S) / (2 * S) * nx));
        const j0 = Math.max(0, Math.ceil((Math.min(ay, by, cy) - t0 + T) / (2 * T) * ny)), j1 = Math.min(ny, Math.floor((Math.max(ay, by, cy) - t0 + T) / (2 * T) * ny));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const s = s0 - S + 2 * S * i / nx, tt = t0 - T + 2 * T * j / ny;
          const w1 = ((by - cy) * (s - cx) + (cx - bx) * (tt - cy)) / det, w2 = ((cy - ay) * (s - cx) + (ax - cx) * (tt - cy)) / det, w3 = 1 - w1 - w2;
          if (w1 < -1e-6 || w2 < -1e-6 || w3 < -1e-6) continue;
          const h = w1 * L[A + 2] + w2 * L[B + 2] + w3 * L[C + 2], g = j * (nx + 1) + i;
          if (Number.isNaN(hgt[g]) || h > hgt[g]) hgt[g] = h;
        }
      }
    });
    for (let pass = 0; pass < 8 && hgt.some(Number.isNaN); pass++) {   // a missed ray (past the crown's edge) takes its neighbours'
      const prev = hgt.slice();
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        if (!Number.isNaN(prev[j * (nx + 1) + i])) continue;
        let sum = 0, cnt = 0;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + di, y = j + dj; if (x >= 0 && x <= nx && y >= 0 && y <= ny && !Number.isNaN(prev[y * (nx + 1) + x])) { sum += prev[y * (nx + 1) + x]; cnt++; } }
        if (cnt) hgt[j * (nx + 1) + i] = sum / cnt;
      }
    }
    if (hgt.some(Number.isNaN)) return (fits[name] = null);
    const crown = (s, tt) => {
      const x = Math.min(nx, Math.max(0, (s - s0 + S) / (2 * S) * nx)), y = Math.min(ny, Math.max(0, (tt - t0 + T) / (2 * T) * ny));
      const i = Math.min(nx - 1, Math.floor(x)), j = Math.min(ny - 1, Math.floor(y)), fx = x - i, fy = y - j, w = nx + 1;
      return (hgt[j * w + i] * (1 - fx) + hgt[j * w + i + 1] * fx) * (1 - fy) + (hgt[(j + 1) * w + i] * (1 - fx) + hgt[(j + 1) * w + i + 1] * fx) * fy;
    };
    // Each point's height above the crown, kept at every size.
    for (const x of parts) { x.off = new Float32Array(x.P.length / 3); for (let i = 0; i < x.P.length; i += 3) x.off[i / 3] = x.P[i + 2] - crown(x.P[i], x.P[i + 1]); }
    return (fits[name] = { O, u, v, n, s0, t0, a, b, rim, per, parts, crown, edge, key: 'as-built' });
  }
  // The patch at `whole` (real inches, with its edge): the face scaled about its centre, the edge band kept at its
  // width (a round patch outwards from its centre, the others along each side), then set back on the crown.
  function sizePatch(name, whole) {
    const f = measurePatch(name);
    if (!f || !whole || f.key === whole.join('x')) return;
    f.key = whole.join('x');
    const round = name === 'Round';
    const ka = (whole[0] * f.per[0] - f.rim[0] - f.rim[1]) / (2 * f.a), kb = round ? ka : (whole[1] * f.per[1] - f.rim[2] - f.rim[3]) / (2 * f.b);
    const band = (d, half, k) => { const ad = Math.abs(d); return ad <= half ? d * k : Math.sign(d) * (half * k + ad - half); };
    const p = new THREE.Vector3(), inv = new THREE.Matrix4();
    for (const x of f.parts) {
      const P = x.P, out = new Float32Array(P.length);
      inv.copy(x.m.matrixWorld).invert();
      for (let i = 0; i < P.length; i += 3) {
        const ds = P[i] - f.s0, dt = P[i + 1] - f.t0;
        let s, tt;
        if (round) {
          // Outwards from the centre, the face's own outline in this direction (a circle, or the slight oval a file's
          // face can be) is where the edge band starts; the face inside it scales, the band keeps its width.
          const r = Math.hypot(ds, dt), e = Math.hypot(ds / f.a, dt / f.b), rf = e ? r / e : 0;
          const q = r ? (r <= rf ? ka : (rf * ka + r - rf) / r) : 0;
          s = f.s0 + ds * q; tt = f.t0 + dt * q;
        }
        else { s = f.s0 + band(ds, f.a, ka); tt = f.t0 + band(dt, f.b, kb); }
        p.copy(f.O).addScaledVector(f.u, s).addScaledVector(f.v, tt).addScaledVector(f.n, f.crown(s, tt) + x.off[i / 3]).applyMatrix4(inv);
        out[i] = p.x; out[i + 1] = p.y; out[i + 2] = p.z;
      }
      const g = x.m.userData.base.clone();
      g.setAttribute('position', new THREE.BufferAttribute(out, 3)); g.computeBoundingBox(); g.computeBoundingSphere();
      if (x.m.geometry !== x.m.userData.base) x.m.geometry.dispose();
      x.m.geometry = g;
      if (x.front) planarUV(x.m);   // the artwork projected straight on again, fitted to the new face
    }
  }
  // The shown patch's size as drawn, whole, in real inches (for the page's checks).
  function patchInches(name) {
    const f = fits[name]; if (!f) return null;
    const pos = f.edge.geometry.attributes.position, p = new THREE.Vector3(), e = [Infinity, -Infinity, Infinity, -Infinity];
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(f.edge.matrixWorld).sub(f.O);
      const s = p.dot(f.u), tt = p.dot(f.v); e[0] = Math.min(e[0], s); e[1] = Math.max(e[1], s); e[2] = Math.min(e[2], tt); e[3] = Math.max(e[3], tt);
    }
    return [+((e[1] - e[0]) / f.per[0]).toFixed(2), +((e[3] - e[2]) / f.per[1]).toFixed(2)];
  }

  // ---- The patch or embroidery from hat.js ----
  function applyPatch(p) {
    if (!model || !p) return;
    if (p.colorway) paintColorway(p.colorway);
    const emb = p.deco === 'embroidery';
    if (emb && !decal) decal = buildDecal();
    if (decal) decal.visible = emb;
    if (!emb && p.mesh) sizePatch(p.mesh, p.size);
    Object.entries(badges).forEach(([name, meshes]) => meshes.forEach((m) => { m.visible = !emb && name === p.mesh; }));
    const pvc = p.material === 'pvc';
    edges.forEach((m) => {
      m.material.color.set(p.edge).multiplyScalar(PATCH_LEVEL); m.material.toneMapped = false;
      Object.assign(m.material, pvc ? { roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 } : { roughness: 0.9, clearcoat: 0 });
    });
    fronts.forEach((m) => {
      Object.assign(m.material, pvc
        ? { roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.18, sheen: 0, bumpScale: 5 }
        : { roughness: 0.95, clearcoat: 0, sheen: 0.35, sheenRoughness: 0.7, bumpScale: 3 });
    });
    colorTex.needsUpdate = true; heightTex.needsUpdate = true;
    applySpots(p.spots);
    request();
  }

  // ---- The camera orbits the hat; the hat fits the stage's shorter side, like the still picture ----
  function place() {
    const w = mount.clientWidth, h = mount.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    const half = Math.min(THREE.MathUtils.degToRad(12), Math.atan(Math.tan(THREE.MathUtils.degToRad(12)) * cam.aspect));
    const dist = radius / Math.sin(half) * now.zoom, th = THREE.MathUtils.degToRad(now.theta), ph = THREE.MathUtils.degToRad(now.phi);
    cam.position.set(dist * Math.sin(ph) * Math.sin(th), dist * Math.cos(ph), dist * Math.sin(ph) * Math.cos(th));
    cam.lookAt(0, 0, 0);
    cam.near = dist / 50; cam.far = dist * 50; cam.updateProjectionMatrix();
  }
  function draw() { place(); renderer.render(scene, cam); }
  function request() { dirty = true; if (!frame) frame = requestAnimationFrame(tick); }
  function tick() {
    frame = 0;
    let moving = false;
    for (const k of ['theta', 'phi', 'zoom']) {
      const d = goal[k] - now[k];
      if (Math.abs(d) > (k === 'zoom' ? 0.0005 : 0.05)) { now[k] += d * (REDUCED ? 1 : 0.2); moving = true; } else now[k] = goal[k];
    }
    if (dirty || moving) { draw(); dirty = false; }
    if (moving) frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(request).observe(mount);

  // ---- Turning and zooming ----
  const clamp = (v, [a, b]) => Math.min(b, Math.max(a, v));
  function turnTo(theta, phi) {
    const d = ((theta - goal.theta) % 360 + 540) % 360 - 180;   // the shortest way round to the view
    goal.theta += d; goal.phi = phi; goal.zoom = START.zoom; request();
  }
  let drag = null;
  mount.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY }; mount.setPointerCapture(e.pointerId); stage.classList.add('is-dragging');
  });
  mount.addEventListener('pointermove', (e) => {
    if (!drag) return;
    // Sideways turns the hat; dragging up tips it over to show the underside, as in Angle3D.
    goal.theta -= (e.clientX - drag.x) * 0.45; goal.phi = clamp(goal.phi - (e.clientY - drag.y) * 0.35, LIMITS.phi);
    now.theta = goal.theta; now.phi = goal.phi;
    drag = { x: e.clientX, y: e.clientY }; request();
  });
  const endDrag = () => { drag = null; stage.classList.remove('is-dragging'); };
  mount.addEventListener('pointerup', endDrag); mount.addEventListener('pointercancel', endDrag);
  mount.addEventListener('wheel', (e) => {
    e.preventDefault();
    goal.zoom = clamp(goal.zoom * Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), LIMITS.zoom); request();
  }, { passive: false });
  mount.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [15, 0, 1], ArrowRight: [-15, 0, 1], ArrowUp: [0, -10, 1], ArrowDown: [0, 10, 1], '+': [0, 0, 0.9], '=': [0, 0, 0.9], '-': [0, 0, 1.1] }[e.key];
    if (!step) return;
    e.preventDefault();
    goal.theta += step[0]; goal.phi = clamp(goal.phi + step[1], LIMITS.phi); goal.zoom = clamp(goal.zoom * step[2], LIMITS.zoom); request();
  });
  stage.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => {
    const [theta, phi] = VIEWS[b.dataset.view]; turnTo(theta, b.dataset.view === 'front' && STYLE && STYLE.frontView ? STYLE.frontView : phi);
  }));

  // ---- The three-quarter view a design opens on, and the picture for the cart in it, taken the moment the design is
  // added (spec H-6): the front and the wearer's right (START, as the still picture), or, with side embroidery, the
  // mirror of it, the front and the wearer's left, so the side shows. A back-only design keeps the front's view: the
  // front is the main decoration. ----
  function openingView() {
    const sp = window.HonorsHat.latest && window.HonorsHat.latest.spots;
    return sp && sp.side ? { ...START, theta: -START.theta } : START;
  }
  function snapshot(size = 480) {
    if (!model) return null;
    const keep = { ...now };
    Object.assign(now, openingView()); draw();
    const src = renderer.domElement, side = Math.min(src.width, src.height), out = document.createElement('canvas');
    out.width = out.height = size;
    out.getContext('2d').drawImage(src, (src.width - side) / 2, (src.height - side) / 2, side, side, 0, 0, size, size);
    Object.assign(now, keep); draw();
    return out.toDataURL('image/webp', 0.9);
  }

  // ---- The lighting and the model ----
  Promise.all([angle3dLighting(renderer, scene), new GLTFLoader().loadAsync(MODEL)]).then(([, gltf]) => {
    const root = gltf.scene, maxAniso = renderer.capabilities.getMaxAnisotropy();
    const H = window.HonorsHat;
    colorTex = new THREE.CanvasTexture(H.latest.color); heightTex = new THREE.CanvasTexture(H.latest.height);
    for (const t of [colorTex, heightTex]) { t.flipY = false; t.channel = 1; t.anisotropy = maxAniso; }
    colorTex.colorSpace = THREE.SRGBColorSpace;
    const labels = [];
    root.traverse((o) => {
      if (!o.isMesh) return;
      for (const t of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) if (o.material[t]) o.material[t].anisotropy = maxAniso;
      base = base || o.material.map;
      const m = o.material.clone(); o.material = m; m.userData.baseMap = m.map;
      const part = /^head/i.test(o.name) ? 'head' : /^visor/i.test(o.name) ? 'visor' : /^button/i.test(o.name) ? 'button' : PARTS.strap.test(o.name) ? 'strap' : PARTS.rope.test(o.name) ? 'rope' : null;
      if (part) parts[part].push(m);
      if (m.aoMap) weaves.add(m.aoMap);                                                                     // the cloth's weave picture (`weaveFade` in a paint)
      if (/^lining_front/i.test(o.name)) { m.userData.ownColor = m.color.clone(); linings.push(m); }   // the net behind the front: the file's own colour unless the colourway names one
      if (/^clip_/i.test(o.name)) { m.userData.ownColor = m.color.clone(); clips.push(m); }                 // the clip, its elastic, the hook strip: the file's own colour unless the colourway names one
      const b = o.name.match(/^Badge_(Round|Square|Rectangular)_(Front|Outline)/);
      if (b) {
        (badges[b[1]] = badges[b[1]] || []).push(o);
        if (b[2] === 'Front') {
          planarUV(o); fronts.push(o);
          Object.assign(m, { map: colorTex, bumpMap: heightTex, normalMap: null, toneMapped: false }); m.color.setScalar(PATCH_LEVEL);
        } else edges.push(o);
        o.userData.base = o.geometry;   // the patch as built; every size is made from it
      } else if (/^Label/.test(o.name)) labels.push(m);
    });
    // The colorway the buyer opened on (Angle3D's recipe, in that hat's colors); Forest with a white rope without one.
    paintColorway(H.latest.colorway || { num: 'forest', paint: { crown: HAT, rope: ROPE } });
    // The Honors label over the old file's mark; a style whose file draws its own label (The Axis) keeps it as it is.
    if (base && labels.length && !(STYLE && STYLE.fileLabel)) { const t = honorsLabelTexture(base); labels.forEach((m) => { m.map = t; }); }
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
    root.position.sub(center); scene.add(root);
    model = root; radius = size.length() / 2;
    groundShadow(renderer, scene, size, 0.5);

    H.listen = applyPatch; applyPatch(H.latest);
    // A design that opens with side embroidery opens on its side of the hat (unless the buyer has turned it already).
    if (['theta', 'phi', 'zoom'].every((k) => now[k] === START[k] && goal[k] === START[k])) { Object.assign(now, openingView()); Object.assign(goal, openingView()); }
    draw();
    stage.classList.remove('is-loading'); stage.classList.add('is-3d');
    // The three patch shapes measured one at a time once the hat shows, so picking a size or shape later is instant.
    // Then the strap opening and the side and back spots' skins, the same way (spotJobs).
    const waiting = Object.keys(AS_BUILT).filter((k) => badges[k]).map((k) => () => measurePatch(k)).concat(() => openingTop(), spotJobs());
    (function next() { const job = waiting.shift(); if (job) { job(); setTimeout(next, 30); } })();
    // inspect() reports what's drawn, for the page's checks: each part's color as its Angle3D hex (null for a part the
    // hat doesn't have, such as The Axis's rope), whether a print is on it, which label shows, the parts left
    // unpainted, which decoration shows, whether the side and back spots' skins show, the scale used (inch) and the
    // patch's size as drawn (whole, real inches).
    const hexOf = (m) => (m ? '#' + m.color.getHexString(THREE.LinearSRGBColorSpace) : null);
    const printed = (m) => !!m && m.map !== m.userData.baseMap;
    const painted_ = new Set(Object.values(parts).flat()), unpainted = [];
    root.traverse((o) => { if (o.isMesh && !painted_.has(o.material) && !/^Badge_/.test(o.name)) unpainted.push(o.name); });
    const inspect = () => ({ colorway: painted, crown: hexOf(parts.head[0]), brim: hexOf(parts.visor[0]), button: hexOf(parts.button[0]), rope: hexOf(parts.rope[0]),
      strap: hexOf(parts.strap[0]), camo: printed(parts.head[0]), ropePrint: printed(parts.rope[0]),
      label: labels.length ? (printed(labels[0]) ? 'honors' : 'file') : null, unpainted: unpainted.slice(),
      patch: Object.values(badges).flat().some((m) => m.visible), embroidery: !!(decal && decal.visible),
      spots: { side: spotShown('side'), back: spotShown('back') }, scale: { unitsPerInch: inchUnits ? +inchUnits.toPrecision(5) : null, source: inchSource },
      patchSize: (() => { const k = Object.keys(badges).find((x) => badges[x].some((m) => m.visible)); return k ? patchInches(k) : null; })() });
    window.HonorsHat3D = { snapshot, view: () => ({ ...now }), inspect };
  }).catch(fail);
}

// A soft shadow on the "table" the hat stands on, as in the studio photos. The hat
// is drawn once from underneath, looking straight up, each point darker the nearer it is to the table (and never lighter
// than a floor value, so the whole footprint is in shade); that picture is blurred and laid flat under the hat. It is
// seen from above only: looking up from under the hat it is not drawn.
function groundShadow(renderer, scene, size, opacity) {
  const W = size.x * 2.0, D = size.z * 2.0, H = size.y, y0 = -size.y / 2, RES = 512;           // the hat is centred on the origin
  const cam = new THREE.OrthographicCamera(-W / 2, W / 2, D / 2, -D / 2, 0, H); cam.position.set(0, y0, 0); cam.rotation.x = Math.PI / 2; cam.updateMatrixWorld();
  const a = new THREE.WebGLRenderTarget(RES, RES), b = new THREE.WebGLRenderTarget(RES, RES);
  const depth = new THREE.ShaderMaterial({ side: THREE.DoubleSide, blending: THREE.NoBlending,
    vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'void main() { float k = 1.0 - gl_FragCoord.z; gl_FragColor = vec4(0.0, 0.0, 0.0, 0.35 + 0.65 * k * k * k); }' });
  const was = scene.overrideMaterial; scene.overrideMaterial = depth; renderer.setRenderTarget(a); renderer.clear(); renderer.render(scene, cam); scene.overrideMaterial = was;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D t; uniform vec2 d; varying vec2 u; void main() { vec4 s = texture2D(t, u) * 0.227027; s += (texture2D(t, u + d * 1.384615) + texture2D(t, u - d * 1.384615)) * 0.316216; s += (texture2D(t, u + d * 3.230769) + texture2D(t, u - d * 3.230769)) * 0.070270; gl_FragColor = s; }' }));
  const qs = new THREE.Scene(), qc = new THREE.Camera(); qs.add(quad);
  for (const r of [8, 8, 4, 4, 2]) for (const [src, dst, dx, dy] of [[a, b, r / RES, 0], [b, a, 0, r / RES]]) {
    quad.material.uniforms.t.value = src.texture; quad.material.uniforms.d.value.set(dx, dy); renderer.setRenderTarget(dst); renderer.clear(); renderer.render(qs, qc);
  }
  renderer.setRenderTarget(null);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshBasicMaterial({ map: a.texture, transparent: true, opacity, depthWrite: false, toneMapped: false, side: THREE.BackSide }));
  plane.rotation.x = Math.PI / 2; plane.position.y = y0; plane.renderOrder = -1; plane.name = 'Ground_Shadow'; scene.add(plane);
}

// Paseo por Benturillena kalea 14 - a papercraft pop-up street (papercraft skill, 3D path).
//
// PAPER SPEC
// BRIEF    a middle-aged person (1.75 m, 75 kg: an average adult build) walks a miniature pinscher in a green vest along
//          Benturillena kalea, from the portal of number 14, a Basque town street, a late-autumn
//          morning (5 Dec). Must-haves: the person, the dog with its green vest, the leash, portal 14, the street name.
// SUBJECT  a pop-up Basque street: plastered apartment blocks with shutters and balconies over stone ground floors with
//          shops, plane trees turning gold, parked cars; the eye goes to the walker and the little black-and-tan dog.
// STOCK    smooth cardstock for buildings and cars, faint fibre; kraft backs.
// PALETTE  ground (paving) #d6cfc0 / #c9bfac, asphalt #8e9096, lead family: plaster cream #efe2c4, ochre #e2b56c,
//          rose #d99a7c, pale sage #cfd6c4; Basque red shutters #8c3b2b, shutter green #3f6e4e; roofs #b65a3c;
//          accents: plane gold #d9a23a / amber #c47a2a; hero rust jacket #a3473a + mustard scarf; dog black #2a221e,
//          tan #b5652c, vest green #5f9a4f; ink #33261c; shadow tint warm brown.
// LIGHT    the harness day key (warm, from the upper left, toward the camera), frontal fill ~0.3.
// LENS     fov 26, pitch 46, dist 62; sharp band on the sidewalk; parked cars blurred at the bottom edge.
// FORMAT   16:9 live page, loops; capture.py stills at 1600x900.
// GROUND   paving tiles, cream curbs, torn asphalt with parking bays and a zebra, tree pits, fallen leaves, park grass.
// LAYOUT   the street bends gently across the frame (CURB); facades at the back, a tree row, the walking lane, the curb,
//          parked cars, the road. Kinds: front blocks, back blocks, balconies, plane trees, lamps, benches, fountain,
//          planters, bollards, cars, recycling bins, pigeons, street sign, number plate, hero, dog.
// MOTION   hinge rises with overshoot; the walk is steered along waypoints (two stops: the dog sniffs a tree and a
//          lamp post), the dog trots beside on a sagging leash, tail wagging.
// LIFE     plane leaves falling, pigeons pecking and scattering, a flock crossing, chimney smoke, cloud shadows.
// SOUND    the harness paper flaps + soft steps on 'path'.
// BANNED   flat vector fills, a sky or horizon, grey shadows, the countryside example's parts and colours.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, layeredCard } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';

const C = {
  ground: '#d6cfc0', groundWarm: '#d9cdb6', groundCool: '#cdcbc4', tile: '#d4cab7', joint: '#b2a690',
  asphalt: '#8e9096', asphaltDark: '#7a7c84', curb: '#ece4d2', paint: '#f1eadb', grass: '#a6ad78', soil: '#7a6248',
  plaster: ['#efe2c4', '#e2b56c', '#d99a7c', '#cfd6c4', '#f2eadb', '#e7cfa4'],
  stone: '#c7b28e', trim: '#f4ecdc', glass: '#56677a', glassLite: '#8fa3b4',
  shutRed: '#8c3b2b', shutGreen: '#3f6e4e', shutWood: '#8a5a34', roof: '#b65a3c', roofB: '#a24e36',
  gold: '#d9a23a', amber: '#c47a2a', olive: '#8f9548', leafBrown: '#9a5a2e', bark: '#a39a7e', barkLite: '#d8d0b4',
  iron: '#344640', wood: '#9a6a3e', ink: '#33261c',
};
const D = P2.draw2;
const DOG_K = 3;
// A drawn piece printed on BOTH faces. The kit's back: 'mirror' re-uses the front print with its u flipped about the
// box centre, which only registers on symmetric outlines; an asymmetric profile (a dog, a head in profile) then shows
// mostly the print's margin. Here the back gets its own print of the art mirrored, so it lands on the cut.
const twoSided = (draw, o, k = 1) => {
  const [pts, paint] = P2.drawnPiece((gg, ink) => { gg.save(); gg.scale(k, k); draw(gg, ink); gg.restore(); }, { ...o, w: o.w * k, h: o.h * k });
  const back = (P) => { P.parts((gg, ink) => { gg.save(); gg.scale(-k, k); draw(gg, ink); gg.restore(); }); P.innerShade('#3a2010', { alpha: 0.3, blurPx: 8 }); };
  return [pts, paint, back];
};

// ---- the street: a gentle bend across the frame; everything is placed relative to the curb ------------------------
const CURB = (x) => 0.045 * x + 1.4 * Math.sin(x * 0.045 + 0.6);
const slope = (x) => CURB(x + 0.5) - CURB(x - 0.5);
const LANE = (x) => CURB(x) - 2.7;        // where the walker goes
const TREEZ = (x) => CURB(x) - 5.4;       // the tree row, between the lane and the facades (never in front of the walker)
const FACADE = (x) => CURB(x) - 8.6;
const ROAD_W = 10;
const PORTAL_X = 10;
const START = [PORTAL_X, FACADE(PORTAL_X) + 1.4];
const yawAt = (x) => -Math.atan(slope(x));

const H = createHarness({
  ground: C.ground, bounds: { x0: -92, x1: 62, z0: -48, z1: 36 },
  view: { pitch: 46, dist: 42, target: [PORTAL_X - 3.6, 1.5, START[1] - 4.6], follow: [-5.5, -7] },
  light: { key: '#ffeedc', fill: '#e6e8f0', sky: '#f3f1ec', ground: '#a69e8e' },
  lens: { tint: [1.0, 0.995, 0.99], saturation: 0.92, haze: '#d2cdc2', aoTint: '#4a3628', shadowTint: '#2e2622' },
  play: true, walkArea: { x0: -34, x1: 14, z0: -8, z1: 1 }, subject: START,
});
H.heroSpeed = 0.85;   // a stroll (the harness default 1.9 hero heights a second is a jog)
const { walk } = H;
const QS = new URLSearchParams(location.search);

// ---- small drawing helpers -----------------------------------------------------------------------------------------
const text = (g, str, x, y, h, color, font = 'bold 100px Georgia, serif') => {   // print text (the print's y runs up)
  g.save(); g.translate(x, y); g.scale(h / 100, -h / 100); g.fillStyle = color; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 0, 0); g.restore();
};
const region = (x0, y0, x1, y1) => ({ x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 });

// ---- 1. the printed ground ------------------------------------------------------------------------------------------
const strip = (f0, f1, x0, x1, step = 0.8) => { const a = [], b = []; for (let x = x0; x <= x1 + 1e-6; x += step) { a.push([x, f0(x)]); b.push([x, f1(x)]); } return [...a, ...b.reverse()]; };
const TREES = [-80, -69, -58, -47, -36, -25.5, -14, -3.4, 4.6, 19, 29.5, 40, 50.5];
const LAMPS = [-63.5, -41.5, -19.4, 0.6, 22, 44];
const ZEBRA_X = -27.5;
H.printGround(({ g, ppu, X, Z, rnd, washes, torn }) => {
  const { x0, x1 } = H.bounds;
  washes([C.ground, C.groundWarm, C.groundCool]);
  const tiles = (zFrom, rows, dir) => {   // paving: a column of tiles every 1.2 units along the street
    for (let x = x0; x < x1; x += 1.2) {
      const c = zFrom(x + 0.6);
      for (let k = 0; k < rows; k++) {
        const z = dir < 0 ? c - (k + 1) * 1.2 : c + k * 1.2, v = (rnd() - 0.5) * 0.08 + (rnd() < 0.08 ? -0.08 : 0);
        g.fillStyle = P2.shade(C.tile, v); g.fillRect(X(x) + 0.06 * ppu, Z(z) + 0.06 * ppu, 1.08 * ppu, 1.08 * ppu);
      }
    }
  };
  g.fillStyle = C.joint; g.fillRect(0, Z(-48), X(x1), Z(36));
  tiles((x) => CURB(x) - 0.1, 10, -1);
  tiles((x) => CURB(x) + ROAD_W + 0.45, 4, 1);
  // tree pits: soil squares with an iron grate
  for (const tx of TREES) {
    const tz = TREEZ(tx);
    g.fillStyle = C.soil; g.fillRect(X(tx - 1), Z(tz - 1), 2 * ppu, 2 * ppu);
    g.strokeStyle = P2.rgba('#3c3a34', 0.8); g.lineWidth = 0.1 * ppu;
    for (const r of [0.45, 0.75]) { g.beginPath(); g.arc(X(tx), Z(tz), r * ppu, 0, 7); g.stroke(); }
    g.strokeRect(X(tx - 0.95), Z(tz - 0.95), 1.9 * ppu, 1.9 * ppu);
  }
  // the road: torn asphalt between the two curbs, fine grit, parking bays, the centre line, a zebra
  torn(strip((x) => CURB(x) + 0.42, (x) => CURB(x) + ROAD_W, x0 - 2, x1 + 2), C.asphalt, 'rgba(240,232,214,0.55)');
  for (let k = 0; k < 9000; k++) {
    const x = x0 + rnd() * (x1 - x0), z = CURB(x) + 0.6 + rnd() * (ROAD_W - 0.8);
    g.fillStyle = rnd() < 0.5 ? P2.rgba(C.asphaltDark, 0.6) : P2.rgba('#b4b4b8', 0.5); g.beginPath(); g.arc(X(x), Z(z), (0.04 + rnd() * 0.05) * ppu, 0, 7); g.fill();
  }
  const paintLine = (pts, w) => { g.strokeStyle = P2.rgba(C.paint, 0.85); g.lineWidth = w * ppu; g.lineCap = 'butt'; g.beginPath(); pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke(); };
  for (let x = x0; x < x1; x += 0.5) if (Math.abs(x - ZEBRA_X) > 4) paintLine([[x, CURB(x) + 2.9], [x + 0.5, CURB(x + 0.5) + 2.9]], 0.16);
  for (let x = -88; x < x1; x += 8.6) if (Math.abs(x - ZEBRA_X) > 4) paintLine([[x, CURB(x) + 0.5], [x, CURB(x) + 2.9]], 0.16);
  for (let x = x0; x < x1; x += 4.4) if (Math.abs(x - ZEBRA_X) > 4) paintLine([[x, CURB(x) + 6.5], [x + 2.4, CURB(x + 2.4) + 6.5]], 0.2);
  for (let z = 0.9; z < ROAD_W - 0.5; z += 1.1) { const c = CURB(ZEBRA_X); g.fillStyle = P2.rgba(C.paint, 0.9); g.fillRect(X(ZEBRA_X - 2.3), Z(c + z), 4.6 * ppu, 0.6 * ppu); }
  // curbs: cream torn strips with a dark gutter line
  for (const off of [0, ROAD_W - 0.05]) {
    torn(strip((x) => CURB(x) + off, (x) => CURB(x) + off + 0.48, x0 - 2, x1 + 2, 0.6), C.curb);
    g.strokeStyle = P2.rgba('#5a5048', 0.35); g.lineWidth = 0.08 * ppu; g.beginPath();
    for (let x = x0; x <= x1; x += 1) (x === x0 ? g.moveTo : g.lineTo).call(g, X(x), Z(CURB(x) + off + (off ? -0.02 : 0.5)));
    g.stroke();
  }
  // manholes
  for (const [mx, dz] of [[-44, 4.5], [-6, 7.8], [21, 4.2], [-17, -1.4], [33, -1.6]]) {
    const mz = CURB(mx) + dz; g.fillStyle = '#6f6f72'; g.beginPath(); g.arc(X(mx), Z(mz), 0.6 * ppu, 0, 7); g.fill();
    g.strokeStyle = P2.rgba('#4a4a4e', 0.8); g.lineWidth = 0.06 * ppu; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(X(mx - 0.45), Z(mz + k * 0.18)); g.lineTo(X(mx + 0.45), Z(mz + k * 0.18)); g.stroke(); }
  }
  // the park beyond the near sidewalk
  torn(strip((x) => CURB(x) + ROAD_W + 5.3, () => 40, x0 - 2, x1 + 2), C.grass, 'rgba(244,236,214,0.6)');
  for (let k = 0; k < 5000; k++) {
    const x = x0 + rnd() * (x1 - x0), z = CURB(x) + ROAD_W + 5.8 + rnd() * 18;
    g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#7e8a52' : '#c2c48a', 0.7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(x) + (rnd() - 0.5) * 3, Z(z) - 4 - rnd() * 4); g.stroke();
  }
  // fallen plane leaves: drifts around the trees and along the gutter, a few anywhere
  const leaf = (x, z) => { const a = rnd() * 6.28, L = (0.22 + rnd() * 0.2) * ppu; g.fillStyle = [C.gold, C.amber, C.leafBrown, '#e2bb5a'][Math.floor(rnd() * 4)]; P2.fillLeaf(g, X(x), Z(z), L, a, 0.42); };
  for (const tx of TREES) for (let k = 0; k < 70; k++) { const a = rnd() * 6.28, r = Math.pow(rnd(), 0.7) * 4.2; leaf(tx + Math.cos(a) * r * 1.3, TREEZ(tx) + Math.sin(a) * r * 0.8); }
  for (let k = 0; k < 500; k++) { const x = x0 + rnd() * (x1 - x0); leaf(x, CURB(x) + 0.6 + rnd() * 0.5); }
  for (let k = 0; k < 400; k++) { const x = x0 + rnd() * (x1 - x0); leaf(x, CURB(x) - rnd() * 8); }
});

// ---- 2. the buildings: box folds with layered printed facades ---------------------------------------------------------
const GF = 5.0, FH = 4.8;   // ground floor and floor heights (1 unit ~ 0.49 m; toy-compressed)
const SHOPS = [
  { label: 'OKINDEGIA', col: '#8c3b2b', goods: 'bread' }, { label: 'FARMAZIA', col: '#3f7a4f', goods: 'cross' },
  { label: 'TABERNA', col: '#2f4f6a', goods: 'bottles' }, { label: 'LORADENDA', col: '#7a4a6e', goods: 'flowers' },
  { label: 'HARATEGIA', col: '#9a4a32', goods: 'bread' }, { label: 'LIBURUDENDA', col: '#4a5a7a', goods: 'books' },
];
function paintFacade(s) {
  return (P) => {
    const { box, g } = P, x0 = box.x0, W = box.w, top = box.y1, cw = W / s.cols, r = P2.rng(s.seed);
    P.gradient(P2.shade(s.wall, 0.05), P2.shade(s.wall, -0.08), 0.25);
    P.felt(0.3);
    P.marks('dab', { color: P2.shade(s.wall, -0.14), alpha: 0.16, size: 0.025, density: 0.5 });
    // stone ground floor, string courses, cornice and a downpipe: the structure layers
    P.layer((gg) => { gg.fillRect(x0 - 1, -1, W + 2, GF + 1); }, s.stone, { lip: 0.6, depth: 0.8 });
    P.marks('brick', { color: P2.shade(s.stone, -0.32), alpha: 0.38, size: 0.035, region: region(x0, 0, x0 + W, GF - 0.1) });
    P.layer((gg) => {
      for (let f = 1; f <= s.floors; f++) D.rect(gg, x0 - 1, GF + (f - 1) * FH - 0.18, W + 2, 0.32);
      D.rect(gg, x0 - 1, top - 0.75, W + 2, 0.8);
    }, s.trim, { lip: 0.9 });
    // upper windows: shutters and frames, then the glass, then printed detail
    const win = [];
    for (let f = 0; f < s.floors; f++) for (let i = 0; i < s.cols; i++) {
      const cx = x0 + (i + 0.5) * cw, yb = GF + f * FH, balc = s.balc(f, i);
      win.push({ cx, yb, balc, f, i, wy: balc ? yb + 0.2 : yb + 1.15, wh: balc ? 3.25 : 2.45, ww: 1.75 });
    }
    P.layer((gg) => {
      for (const w of win) {
        if (s.shut === 'side') { gg.fillStyle = s.shutter; D.rect(gg, w.cx - w.ww / 2 - 0.92, w.wy, 0.82, w.wh); D.rect(gg, w.cx + w.ww / 2 + 0.1, w.wy, 0.82, w.wh); }
        gg.fillStyle = s.trim; D.rect(gg, w.cx - w.ww / 2 - 0.16, w.wy - (w.balc ? 0.05 : 0.3), w.ww + 0.32, w.wh + (w.balc ? 0.2 : 0.45));
      }
    }, s.trim, { lip: 0.8 });
    P.layer((gg) => { for (const w of win) D.rect(gg, w.cx - w.ww / 2, w.wy, w.ww, w.wh); }, C.glass, { lip: 0, shade: 1.2 });
    P.draw((gg) => {
      for (const w of win) {
        const gx = w.cx - w.ww / 2;
        gg.fillStyle = P2.rgba(C.glassLite, 0.55); D.poly(gg, [[gx + 0.15, w.wy + w.wh * 0.55], [gx + 0.75, w.wy + w.wh - 0.1], [gx + 1.05, w.wy + w.wh - 0.1], [gx + 0.15, w.wy + w.wh * 0.25]]);
        if (r() < 0.45) { gg.fillStyle = P2.rgba('#efe4cc', 0.9); D.rect(gg, gx + 0.05, w.wy + w.wh * 0.35, 0.42, w.wh * 0.62, 0.1); D.rect(gg, gx + w.ww - 0.47, w.wy + w.wh * 0.35, 0.42, w.wh * 0.62, 0.1); }   // curtains
        if (s.shut === 'roll') { const k = 0.2 + r() * 0.45; gg.fillStyle = P2.shade(s.shutter, 0.25); D.rect(gg, gx, w.wy + w.wh * (1 - k), w.ww, w.wh * k); gg.fillStyle = P2.rgba(P2.shade(s.shutter, -0.2), 0.7); for (let y = w.wy + w.wh * (1 - k); y < w.wy + w.wh; y += 0.22) D.rect(gg, gx, y, w.ww, 0.05); }
        gg.fillStyle = s.trim; D.rect(gg, w.cx - 0.06, w.wy, 0.12, w.wh); if (!w.balc) D.rect(gg, gx, w.wy + w.wh * 0.62, w.ww, 0.1);
        if (s.shut === 'side') { gg.fillStyle = P2.rgba(P2.shade(s.shutter, -0.3), 0.7); for (let y = w.wy + 0.2; y < w.wy + w.wh - 0.1; y += 0.28) { D.rect(gg, w.cx - w.ww / 2 - 0.86, y, 0.7, 0.06); D.rect(gg, w.cx + w.ww / 2 + 0.16, y, 0.7, 0.06); } }
        if (!w.balc && r() < 0.35) for (let k = 0; k < 3; k++) { const px = gx + 0.3 + k * 0.58; gg.fillStyle = '#b5683e'; D.rect(gg, px - 0.18, w.wy - 0.28, 0.36, 0.3); gg.fillStyle = '#4f7a3e'; D.ell(gg, px, w.wy + 0.12, 0.26, 0.2); gg.fillStyle = k % 2 ? '#d8423a' : '#e8c8d2'; D.ell(gg, px - 0.06, w.wy + 0.2, 0.08, 0.08); D.ell(gg, px + 0.1, w.wy + 0.14, 0.07, 0.07); }
      }
    });
    // the ground floor: shops, portals, doors
    P.layer((gg) => {
      for (const it of s.ground) {
        if (it.type === 'shop') { gg.fillStyle = it.shop.col; D.rect(gg, it.x - it.w / 2 - 0.2, 0, it.w + 0.4, 4.7); }
        else { gg.fillStyle = '#e9dcc0'; D.rect(gg, it.x - 1.35, 0, 2.7, 4.35); }
      }
    }, s.trim, { lip: 0.8 });
    P.layer((gg) => {
      for (const it of s.ground) {
        if (it.type === 'shop') { gg.fillStyle = C.glass; D.rect(gg, it.x - it.w / 2, 0.55, it.w, 2.75); gg.fillStyle = '#e8dcc2'; D.rect(gg, it.x - it.w / 2, 3.55, it.w, 0.95); }
        else { gg.fillStyle = it.type === 'portal' ? '#6b4329' : '#5a4636'; gg.beginPath(); gg.moveTo(it.x - 1.1, 0); gg.lineTo(it.x - 1.1, 3.4); gg.arc(it.x, 3.4, 1.1, Math.PI, 0, true); gg.lineTo(it.x + 1.1, 0); gg.closePath(); gg.fill(); }
      }
    }, '#000', { lip: 0.5 });
    P.draw((gg) => {
      for (const it of s.ground) {
        if (it.type === 'shop') {
          const sh = it.shop, gx = it.x - it.w / 2;
          text(gg, sh.label, it.x, 4.03, Math.min(0.72, it.w / (sh.label.length * 0.62)), sh.col);
          gg.fillStyle = P2.rgba(C.glassLite, 0.45); D.poly(gg, [[gx + 0.3, 1.2], [gx + 1.4, 3.2], [gx + 2.0, 3.2], [gx + 0.6, 0.6]]);
          gg.fillStyle = sh.col; D.rect(gg, gx, 0.55, it.w, 0.18);
          if (sh.goods === 'cross') { gg.fillStyle = '#4caf62'; D.rect(gg, it.x - 0.5, 1.55, 1.0, 0.34); D.rect(gg, it.x - 0.17, 1.22, 0.34, 1.0); }
          else for (let k = 0; k < Math.floor(it.w / 0.7); k++) {
            const px = gx + 0.45 + k * 0.7;
            if (sh.goods === 'bread') { gg.fillStyle = k % 2 ? '#c88a44' : '#dba45a'; D.ell(gg, px, 0.95, 0.3, 0.17); }
            else if (sh.goods === 'bottles') { gg.fillStyle = ['#3f6e4e', '#7a2e2a', '#c9a14a'][k % 3]; D.rect(gg, px - 0.1, 0.75, 0.2, 0.62, 0.05); D.rect(gg, px - 0.04, 1.35, 0.08, 0.2); }
            else if (sh.goods === 'flowers') { gg.fillStyle = '#4f7a3e'; D.ell(gg, px, 1.0, 0.3, 0.26); gg.fillStyle = ['#d8423a', '#e8b84a', '#e8c8d2'][k % 3]; D.ell(gg, px - 0.1, 1.1, 0.1, 0.1); D.ell(gg, px + 0.12, 1.0, 0.09, 0.09); }
            else { gg.fillStyle = ['#8c3b2b', '#3f6e4e', '#2f4f6a', '#c9a14a'][k % 4]; D.rect(gg, px - 0.13, 0.75, 0.26, 0.7); }
          }
        } else {
          gg.fillStyle = P2.rgba('#e9d9a8', 0.7); D.rect(gg, it.x - 0.75, 1.6, 0.6, 1.6, 0.06); D.rect(gg, it.x + 0.15, 1.6, 0.6, 1.6, 0.06);
          gg.fillStyle = '#c9a14a'; D.ell(gg, it.x + 0.85, 1.55, 0.07, 0.07);
          if (it.num) { gg.fillStyle = '#f6f0e2'; D.rect(gg, it.x - 0.55, 4.55, 1.1, 0.7, 0.08); text(gg, it.num, it.x, 4.9, 0.55, '#24324a'); }
        }
      }
    });
    // downpipe
    P.layer((gg) => { D.rect(gg, x0 + W - 0.5, 0, 0.28, top - 0.6); }, P2.shade(s.trim, -0.25), { lip: 0.7, depth: 0.7 });
    P.innerShade(P2.shade(s.wall, -0.55), { alpha: 0.25, blurPx: 10 });
  };
}
const paintGable = (s) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(s.wall, -0.04), P2.shade(s.wall, -0.14), 0.25); P.felt(0.3);
  P.layer((gg) => { gg.fillRect(box.x0 - 1, -1, box.w + 2, GF + 1); }, P2.shade(s.stone, -0.05), { lip: 0.5 });
  const cx = (box.x0 + box.x1) / 2;
  P.layer((gg) => { for (let f = 0; f < s.floors; f++) D.rect(gg, cx - 0.7, GF + f * FH + 1.2, 1.4, 2.2); }, C.glass, { lip: 0.5 });
  P.innerShade('#3a2010', { alpha: 0.3, blurPx: 10 });
};
const paintRoof = (col) => (P) => { P.fill(col); P2.scallopTiles(P, P.box, { color: col, rows: 6 }); P.innerShade('#3a1408', { alpha: 0.3, blurPx: 8 }); };
// a balcony: a parapet panel standing proud of the facade, pots of geraniums on some
const balconyPiece = (s, seed) => {
  const r = P2.rng(seed), pots = r() < 0.6, w = 2.7, h = 1.15;
  const pts = P2.fromDrawing((g) => { D.rect(g, -w / 2, 0, w, h); if (pots) for (let k = 0; k < 3; k++) D.ell(g, -0.8 + k * 0.8, h + 0.18, 0.32, 0.26); }, { w: w + 0.2, h: h + 0.6, name: 'balcony' });
  const paint = (P) => {
    const { box } = P;
    P.fill(s.trim); P.gradient(P2.shade(s.trim, 0.02), P2.shade(s.trim, -0.1), 0.3);
    P.layer((gg) => { D.rect(gg, -w / 2, h - 0.2, w, 0.2); D.rect(gg, -w / 2, 0, w, 0.15); for (let k = 0; k < 9; k++) D.rect(gg, -w / 2 + 0.2 + k * 0.29, 0.15, 0.08, h - 0.35); }, s.rail, { lip: 0.8 });
    if (pots) P.layer((gg) => { for (let k = 0; k < 3; k++) { gg.fillStyle = '#4f7a3e'; D.ell(gg, -0.8 + k * 0.8, h + 0.18, 0.32, 0.26); } }, '#4f7a3e', { lip: 0.7 });
    if (pots) P.draw((gg) => { for (let k = 0; k < 3; k++) { gg.fillStyle = k === 1 ? '#e8c8d2' : '#d8423a'; for (const [dx, dy] of [[-0.12, 0.25], [0.1, 0.32], [0.05, 0.1]]) D.ell(gg, -0.8 + k * 0.8 + dx, h + dy, 0.08, 0.08); } });
    P.innerShade('#3a2010', { alpha: 0.3, blurPx: 6 });
    void box;
  };
  return [pts, paint];
};

let seedN = 500;
const LIFE = { chimneys: [], pigeons: [] };
function building(cx, w, s, { back = false } = {}) {
  const z = FACADE(cx) - (back ? 11.5 : 0), yaw = yawAt(cx), wallH = GF + s.floors * FH + 0.8;
  const roofH = 3.4 + (back ? 0.6 : 0);
  const node = boxFold({ w, d: back ? 9 : 7.5, wallH, roofH, overhang: 0.35, paper: H.paper, seed: seedN += 7,
    paints: { front: paintFacade(s), gable: paintGable(s), roof: paintRoof(s.roof) }, print: H.cardOpts(cx, z, 1, null, back ? 0.6 : 1) });
  const front = node.userData.parts.front;
  if (!back) {   // balconies stand proud of the wall: shadows on the facade, depth from the front
    for (let f = 0; f < s.floors; f++) for (let i = 0; i < s.cols; i++) if (s.balc(f, i)) {
      const [pts, paint] = balconyPiece(s, seedN += 3);
      const m = makeCard(pts, { paint, paper: H.paper, thickness: 0.07, edgeWidth: 0.05, pxPerUnit: 40, seed: seedN, back: 'kraft', folds: ['bottom'] });
      m.position.set(-w / 2 + (i + 0.5) * w / s.cols, GF + f * FH + 0.02, 0.75); front.add(m);
    }
  }
  // a chimney on the ridge
  const ch = makeCard(P2.shape.rect(0.9, 1.9), { paper: H.paper, thickness: 0.08, edgeWidth: 0.06, back: 'kraft', seed: seedN += 2, folds: ['bottom'], pxPerUnit: 30,
    paint: (P) => { P.gradient('#b8664a', '#8c4a34', 0.4); P.marks('brick', { color: '#4a2214', alpha: 0.45, size: 0.14 }); P.draw((gg) => { gg.fillStyle = '#5a3020'; gg.fillRect(P.box.x0 - 1, P.box.y1 - 0.3, P.box.w + 2, 0.31); }); } });
  ch.position.set(w * (0.18 + (seedN % 5) * 0.05) - w / 2 + 1, -0.6, 0); node.userData.ridge.add(ch);
  if (!back && seedN % 3 === 0) LIFE.chimneys.push({ object: ch, offset: [0, 2.0, 0] });
  H.popup(null, null, { node, height: wallH + roofH, x: cx, z, yaw, res: back ? 0.6 : 1 });
  return node;
}
function buildStreet() {
  // the front row, left to right; the block that holds PORTAL_X gets portal 14 and the street sign. A dry run of the
  // same seeded widths finds that block first, so the neighbours' portals count in twos from it (..., 10, 12, 14, 16, ...)
  let p14 = 0; { const r0 = P2.rng(77); let x0 = -94, k = 0; while (x0 < 66) { const w = 12 + Math.round(r0() * 5); r0(); r0(); if (PORTAL_X > x0 + 1 && PORTAL_X < x0 + w - 1) p14 = k; x0 += w; k++; } }
  const r = P2.rng(77);
  let x = -94, n = 0, portalBlock = null;
  while (x < 66) {
    const w = 12 + Math.round(r() * 5), cx = x + w / 2, floors = 3, cols = Math.max(3, Math.round(w / 4.3));
    const has14 = PORTAL_X > x + 1 && PORTAL_X < x + w - 1;
    const wall = has14 ? '#efe2c4' : C.plaster[n % C.plaster.length];
    const shut = has14 ? 'side' : ['side', 'roll', 'side'][n % 3];
    const shutter = has14 ? C.shutGreen : [C.shutRed, C.shutWood, C.shutGreen, C.shutRed][n % 4];
    const bal = r();
    const s = { seed: 900 + n, wall, stone: P2.shade(C.stone, (r() - 0.5) * 0.1), trim: C.trim, shutter, shut, floors, cols, roof: n % 2 ? C.roof : C.roofB,
      rail: has14 ? '#2f4a3e' : ['#2e3a3a', '#5a3428', '#2f4a3e'][n % 3],
      balc: (f, i) => (has14 ? (f === 1 || (f === 2 && i % 2 === 0)) : (bal < 0.55 ? (i + f) % 2 === 0 : f > 0 && i % 2 === 1)), ground: [] };
    // ground floor: shops and doors laid out along the block
    const slots = Math.max(2, Math.floor(w / 4.6)), sw = w / slots;
    for (let k = 0; k < slots; k++) {
      const lx = -w / 2 + (k + 0.5) * sw;
      if (has14 && Math.abs(cx + lx - PORTAL_X) < sw / 2) s.ground.push({ type: 'portal', x: PORTAL_X - cx, num: '14' });
      else if (!has14 && k === 1) s.ground.push({ type: 'portal', x: lx, num: String(14 + 2 * (n - p14)) });
      else s.ground.push({ type: 'shop', x: lx, w: sw - 1.2, shop: SHOPS[(n * 2 + k) % SHOPS.length] });
    }
    const node = building(cx, w - 0.25, s);
    if (has14) portalBlock = { node, cx, w };
    x += w; n++;
  }
  // the street sign and a doorbell plate beside portal 14 (cards on the facade)
  if (portalBlock) {
    const front = portalBlock.node.userData.parts.front, px = PORTAL_X - portalBlock.cx;
    const sign = makeCard(P2.shape.roundedRect(5.4, 1.1, 0.12), { paper: H.paper, thickness: 0.06, edgeWidth: 0.05, back: 'kraft', seed: 4401, folds: [], pxPerUnit: 90,
      paint: (P) => { const { box } = P; P.fill('#f4efe4'); P.layer((gg) => { gg.lineWidth = 0.12; gg.strokeStyle = '#24447a'; gg.strokeRect(box.x0 + 0.14, box.y0 + 0.14, box.w - 0.28, box.h - 0.28); }, '#24447a', { lip: 0.4 });
        P.draw((gg) => { text(gg, 'BENTURILLENA KALEA', 0, box.y0 + box.h / 2, 0.41, '#24447a', 'bold 100px Arial, Helvetica, sans-serif'); }); } });
    sign.position.set(px + 4.0, 3.75, 0.1); front.add(sign);
    const bell = makeCard(P2.shape.roundedRect(0.55, 0.9, 0.06), { paper: H.paper, thickness: 0.05, edgeWidth: 0.04, back: 'kraft', seed: 4402, folds: [], pxPerUnit: 90,
      paint: (P) => { P.fill('#c9a14a'); P.draw((gg) => { gg.fillStyle = '#5a4020'; for (let k = 0; k < 4; k++) for (const dx of [-0.12, 0.12]) D.ell(gg, dx, 0.18 + k * 0.17, 0.05, 0.05); }); } });
    bell.position.set(px - 1.75, 1.7, 0.1); front.add(bell);
  }
  walk.block((bx, bz) => bz < FACADE(bx) + 0.5);
}

// ---- 3. street furniture and trees --------------------------------------------------------------------------------
const popup = (pts, paint, o) => H.popup(pts, paint, o);
function planeTree(seed) {
  const r = P2.rng(seed), h = 10.5 + r() * 1.6, cw = 6.4 + r() * 1.2, trunkTop = h * 0.42;
  const lobes = Array.from({ length: 7 }, (_, k) => { const a = Math.PI * (0.08 + 0.84 * k / 6); return [Math.cos(a) * cw * 0.36, trunkTop + 1.4 + Math.sin(a) * (h - trunkTop - 2.4) * 0.8 + (r() - 0.5) * 0.4, 1.25 + r() * 0.5]; });
  const pts = P2.roughen(P2.fromDrawing((g) => {
    D.poly(g, [[-0.38, 0], [0.38, 0], [0.3, trunkTop + 1], [-0.3, trunkTop + 1]]);
    D.ell(g, 0, trunkTop + (h - trunkTop) * 0.5, cw * 0.42, (h - trunkTop) * 0.46);
    for (const [lx, ly, lr] of lobes) D.ell(g, lx, ly, lr, lr * 0.9);
  }, { w: cw + 1.6, h: h + 0.6, name: 'plane tree' }), r);
  const paint = (P) => {
    const { box } = P, rr = P2.rng(seed + 1);
    P.fill(P2.shade(C.olive, -0.12));
    P.layer((gg) => { D.poly(gg, [[-0.38, -0.1], [0.38, -0.1], [0.3, trunkTop + 1], [-0.3, trunkTop + 1]]); gg.lineWidth = 0.22; gg.strokeStyle = C.bark; for (const sd of [-1, 1]) { gg.beginPath(); gg.moveTo(0, trunkTop); gg.quadraticCurveTo(sd * 0.6, trunkTop + 1.4, sd * cw * 0.3, trunkTop + 2.6); gg.stroke(); } }, C.bark, { lip: 0.8 });
    P.layer((gg) => { for (let k = 0; k < 9; k++) D.ell(gg, (rr() - 0.5) * 0.5, 0.4 + rr() * trunkTop, 0.12 + rr() * 0.1, 0.18 + rr() * 0.14); }, C.barkLite, { lip: 0.4, shadow: 0.5 });
    // crown: a darker base, then three leaf layers in gold, amber and a little olive (big countable leaves)
    P.layer((gg) => { gg.fillStyle = P2.shade(C.amber, -0.18); D.ell(gg, 0, trunkTop + (h - trunkTop) * 0.52, cw * 0.4, (h - trunkTop) * 0.42); for (const [lx, ly, lr] of lobes) D.ell(gg, lx, ly, lr * 0.92, lr * 0.84); }, C.amber, { lip: 0.5 });
    for (const [col, n, s] of [[C.olive, 14, 0.85], [C.amber, 18, 0.95], [C.gold, 22, 1.0]]) {
      P.layer((gg) => {
        gg.fillStyle = col;
        for (let k = 0; k < n; k++) {
          const a = rr() * 6.28, d = Math.sqrt(rr()), lx = Math.cos(a) * d * cw * 0.4, ly = trunkTop + (h - trunkTop) * (0.52 + Math.sin(a) * d * 0.4);
          P2.fillLeaf(gg, lx, ly, cw * 0.15 * s, rr() * 6.28, 0.55);
        }
      }, col, { lip: 0.8 });
    }
    P.innerShade('#3a1e08', { alpha: 0.35, blurPx: 10 });
    void box;
  };
  return [pts, paint];
}
const lampPiece = () => [P2.fromDrawing((g) => {
  D.rect(g, -0.32, 0, 0.64, 0.7, 0.08); D.rect(g, -0.11, 0, 0.22, 7.4); D.rect(g, -0.2, 7.2, 0.4, 0.3);
  D.poly(g, [[-0.42, 7.5], [0.42, 7.5], [0.58, 8.6], [-0.58, 8.6]]); D.poly(g, [[-0.72, 8.55], [0.72, 8.55], [0, 9.2]]);
}, { w: 1.6, h: 9.4, name: 'lamp' }), (P) => {
  P.gradient(P2.shade(C.iron, 0.1), P2.shade(C.iron, -0.1), 0.4);
  P.layer((gg) => { D.poly(gg, [[-0.32, 7.62], [0.32, 7.62], [0.45, 8.48], [-0.45, 8.48]]); }, '#f2e2b0', { lip: 0.6 });
  P.draw((gg) => { gg.fillStyle = C.iron; D.rect(gg, -0.04, 7.62, 0.08, 0.86); gg.fillStyle = '#c9a14a'; D.rect(gg, -0.3, 0.55, 0.6, 0.08); D.ell(gg, 0, 9.15, 0.08, 0.08); });
  P.innerShade('#101410', { alpha: 0.35, blurPx: 4 });
}];
const benchPiece = () => [P2.fromDrawing((g) => {
  D.rect(g, -1.9, 0.9, 3.8, 0.28, 0.06); D.rect(g, -1.9, 1.35, 3.8, 0.28, 0.06); D.rect(g, -1.9, 1.75, 3.8, 0.28, 0.06);
  for (const x of [-1.5, 1.5]) { D.rect(g, x - 0.12, 0, 0.24, 2.05); D.rect(g, x - 0.35, 0, 0.7, 0.16); }
}, { w: 4.2, h: 2.2, name: 'bench' }), (P) => {
  P.fill(C.iron);
  P.layer((gg) => { D.rect(gg, -1.9, 0.9, 3.8, 0.28, 0.06); D.rect(gg, -1.9, 1.35, 3.8, 0.28, 0.06); D.rect(gg, -1.9, 1.75, 3.8, 0.28, 0.06); }, C.wood, { lip: 0.9 });
  P.marks('hatch', { color: P2.shade(C.wood, -0.35), alpha: 0.3, size: 0.04, region: region(-1.9, 0.9, 1.9, 2.05) });
  P.innerShade('#2a1608', { alpha: 0.3, blurPx: 5 });
}];
const fountainPiece = () => [P2.fromDrawing((g) => {
  D.rect(g, -0.45, 0, 0.9, 0.3, 0.06); D.rect(g, -0.2, 0, 0.4, 2.4, 0.08); D.ell(g, 0, 2.5, 0.32, 0.24); D.rect(g, -0.75, 1.0, 1.5, 0.28, 0.1); D.rect(g, 0.12, 2.0, 0.42, 0.12);
}, { w: 1.7, h: 2.9, name: 'fountain' }), (P) => {
  P.gradient('#6f9282', '#4e7262', 0.3);
  P.layer((gg) => { D.rect(gg, -0.75, 1.0, 1.5, 0.28, 0.1); D.ell(gg, 0, 2.5, 0.3, 0.22); }, '#86aa96', { lip: 0.9 });
  P.draw((gg) => { gg.fillStyle = '#c9a14a'; D.rect(gg, 0.4, 1.95, 0.14, 0.18); gg.fillStyle = P2.rgba('#d8e6ec', 0.9); D.rect(gg, 0.44, 1.32, 0.05, 0.62); });
  P.innerShade('#101a14', { alpha: 0.35, blurPx: 4 });
}];
const bollardPiece = () => [P2.fromDrawing((g) => { D.rect(g, -0.2, 0, 0.4, 1.35, 0.06); D.ell(g, 0, 1.4, 0.24, 0.18); }, { w: 0.6, h: 1.65, name: 'bollard' }), (P) => {
  P.gradient('#9aa49c', '#7a847c', 0.4); P.layer((gg) => { D.rect(gg, -0.22, 1.0, 0.44, 0.14); }, '#e8e0cc', { lip: 0.8 }); P.innerShade('#101410', { alpha: 0.3, blurPx: 3 });
}];
function planter(x, z, seed) {
  const r = P2.rng(seed), w = 2.6 + r() * 0.8;
  const plants = P2.roughen(P2.shape.mound(r, { w: w * 0.95, h: 2.6, lobes: 8, depth: 0.22 }), r);
  const flowers = ['#d8423a', '#e8b84a', '#e8c8d2', '#f1eadb'][Math.floor(r() * 4)];
  const node = layeredCard([
    { pts: plants,
      paint: (P) => { P.fill('#4f7a3e'); P.layer((gg) => { for (let k = 0; k < 16; k++) P2.fillLeaf(gg, (r() - 0.5) * w * 0.8, 1.0 + r() * 1.4, 0.45, r() * 6.28, 0.5); }, '#6f9a52', { lip: 0.8 }); P.draw((gg) => { gg.fillStyle = flowers; for (let k = 0; k < 12; k++) D.ell(gg, (r() - 0.5) * w * 0.8, 1.2 + r() * 1.2, 0.13, 0.13); }); P.innerShade('#1e2a10', { alpha: 0.3, blurPx: 6 }); } },
    { pts: P2.shape.rect(w, 1.0), z: 0.6, paint: (P) => { P.gradient('#c9b89a', '#a8977a', 0.3); P.marks('brick', { color: '#6e5e48', alpha: 0.4, size: 0.12 }); P.layer((gg) => { D.rect(gg, -w / 2, 0.82, w, 0.18); }, '#e6dccb', { lip: 0.8 }); } },
  ], H.cardOpts(x, z));
  return popup(null, null, { node, height: 2.6, x, z, yaw: yawAt(x), solid: 0.9 });
}
function car(x, seed) {
  const r = P2.rng(seed), col = ['#3f7a86', '#d9c9a0', '#9a3a30', '#2f4466', '#c9a14a', '#6f7a72', '#e8e2d4'][seed % 7], L = 7.6 + r() * 1.2;
  const body = P2.fromDrawing((g) => {
    D.rect(g, -L / 2, 0.55, L, 1.55, 0.45); D.poly(g, [[-L * 0.3, 2.0], [L * 0.22, 2.0], [L * 0.1, 3.15], [-L * 0.22, 3.15]]);
    D.ell(g, -L * 0.31, 0.62, 0.66, 0.62); D.ell(g, L * 0.31, 0.62, 0.66, 0.62);
  }, { w: L + 0.4, h: 3.4, name: 'car' });
  const paintCar = (c, near) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.12), 0.1);
    P.layer((gg) => { D.poly(gg, [[-L * 0.27, 2.08], [-0.05, 2.08], [-0.05, 2.98], [-L * 0.2, 2.98]]); D.poly(gg, [[0.1, 2.08], [L * 0.19, 2.08], [L * 0.08, 2.98], [0.1, 2.98]]); }, near ? '#40505e' : '#2a3440', { lip: 0.5 });
    P.layer((gg) => { gg.fillStyle = '#222428'; D.ell(gg, -L * 0.31, 0.62, 0.64, 0.6); D.ell(gg, L * 0.31, 0.62, 0.64, 0.6); }, '#222428', { lip: 0.4 });
    P.draw((gg) => {
      gg.fillStyle = '#bfc2c4'; D.ell(gg, -L * 0.31, 0.62, 0.3, 0.28); D.ell(gg, L * 0.31, 0.62, 0.3, 0.28);
      gg.fillStyle = P2.rgba(P2.shade(c, -0.4), 0.7); D.rect(gg, -L / 2 + 0.2, 1.3, L - 0.4, 0.06); D.rect(gg, -0.05, 0.75, 0.06, 1.3);
      gg.fillStyle = '#f2e6b8'; D.rect(gg, L / 2 - 0.3, 1.45, 0.28, 0.28, 0.06); gg.fillStyle = '#c0392b'; D.rect(gg, -L / 2 + 0.02, 1.45, 0.24, 0.3, 0.06);
      gg.fillStyle = P2.rgba(C.glassLite, 0.5); D.poly(gg, [[-L * 0.2, 2.15], [-L * 0.12, 2.15], [-L * 0.16, 2.9], [-L * 0.19, 2.9]]);
    });
    P.innerShade('#141820', { alpha: 0.35, blurPx: 8 });
    void box;
  };
  const z = CURB(x) + 1.0;
  return popup(body, paintCar(col, true), { x, z, yaw: yawAt(x) + (r() - 0.5) * 0.05 });
}
const binColors = [['#3f7a4f', 'BEIRA'], ['#d9b23a', 'ONTZIAK'], ['#2f5f8a', 'PAPERA'], ['#7a7c80', 'ORGANIKOA']];
function bin(x, z, k) {
  const [col, label] = binColors[k % 4];
  const node = boxFold({ w: 2.3, d: 1.8, wallH: 2.3, roofH: 0.35, overhang: 0.1, paper: H.paper, seed: 6100 + k,
    paints: { front: (P) => { P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.12), 0.2); P.layer((gg) => { D.rect(gg, -1.15, 1.9, 2.3, 0.4); }, P2.shade(col, -0.2), { lip: 0.8 }); P.draw((gg) => { gg.fillStyle = '#f1eadb'; D.ell(gg, 0, 1.2, 0.36, 0.36); text(gg, label, 0, 0.45, 0.32, '#f1eadb', 'bold 100px Arial, sans-serif'); gg.fillStyle = col; D.ell(gg, 0, 1.2, 0.22, 0.22); }); P.innerShade('#141410', { alpha: 0.3, blurPx: 6 }); },
      gable: (P) => { P.gradient(P2.shade(col, -0.05), P2.shade(col, -0.2), 0.2); }, roof: (P) => { P.fill(P2.shade(col, -0.25)); } }, print: H.cardOpts(x, z) });
  return popup(null, null, { node, height: 2.6, x, z, yaw: yawAt(x), solid: 0.9 });
}
const pigeonPiece = () => P2.drawnPiece((gg, ink) => {
  gg.fillStyle = ink('#c46a4a'); D.rect(gg, -0.05, 0, 0.05, 0.2); D.rect(gg, 0.07, 0, 0.05, 0.2);
  gg.fillStyle = ink('#8d93a0'); D.ell(gg, 0, 0.34, 0.32, 0.17); D.poly(gg, [[-0.25, 0.38], [-0.58, 0.44], [-0.58, 0.32], [-0.25, 0.27]]); D.poly(gg, [[0.16, 0.36], [0.32, 0.38], [0.32, 0.58], [0.2, 0.52]]); D.ell(gg, 0.3, 0.58, 0.12, 0.11);
  gg.fillStyle = ink('#6f7684'); D.ell(gg, -0.06, 0.38, 0.2, 0.09);
  gg.fillStyle = ink('#5f8f7a', 'print'); D.ell(gg, 0.23, 0.45, 0.08, 0.07);
  gg.fillStyle = ink('#3a3f4a', 'print'); D.rect(gg, -0.18, 0.33, 0.16, 0.03); D.rect(gg, -0.14, 0.39, 0.14, 0.03);
  gg.fillStyle = ink('#d9b48a'); D.poly(gg, [[0.4, 0.6], [0.5, 0.56], [0.4, 0.54]]);
  gg.fillStyle = ink('#1a1410', 'print'); D.ell(gg, 0.33, 0.6, 0.025, 0.025);
}, { w: 1.2, h: 0.8, name: 'pigeon' });

function buildFurniture() {
  TREES.forEach((tx, k) => popup(...planeTree(3100 + k), { x: tx, z: TREEZ(tx), cross: true, sway: 0.45, solid: 0.5 }));
  for (const lx of LAMPS) popup(...lampPiece(), { x: lx, z: TREEZ(lx) + 0.4, cross: true, solid: 0.3 });
  for (const [bx, k] of [[-9, 0], [-30.5, 1], [32, 2], [-52, 3]]) popup(...benchPiece(), { x: bx, z: TREEZ(bx) + 0.3, yaw: yawAt(bx) + (k % 2 ? 0.08 : -0.06), solid: 0.9 });
  for (const [px, k] of [[1.8, 0], [21.5, 1], [-41, 2], [-60, 3], [44, 4]]) planter(px, FACADE(px) + 1.5, 7100 + k);
  for (const x of [ZEBRA_X + 3.0, ZEBRA_X - 3.0]) for (const dx of [0, 1.3]) popup(...bollardPiece(), { x: x + (x > ZEBRA_X ? dx : -dx), z: CURB(x) - 0.45, cross: true });
  [-33.8, -36.4, -39.0, -41.6].forEach((x, k) => bin(x, CURB(x) - 1.3, k));
  // parked cars: bays along the far curb, a few left empty
  let k = 0; for (let x = -84; x < 58; x += 8.6) { if (Math.abs(x + 4.3 - ZEBRA_X) < 6 || [3, 7, 11].includes(k)) { k++; continue; } car(x + 4.3, 8100 + k); k++; }
  // pigeons that peck along the walk and scatter from the walker
  for (const [px, dz] of [[-11.5, 0.4], [-12.6, -0.6], [-13.4, 0.9], [-26, -0.3], [-27.2, 0.6]]) {
    const h = popup(...pigeonPiece(), { x: px, z: LANE(px) + dz, scale: 0.95 });
    LIFE.pigeons.push(h);
  }
}

// ---- 4. the walker: a middle-aged person, 1.75 m / 75 kg, average build (the hero model, faces +z) -----------------
const heroDoll = () => {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2, T = 0.05, GAP = 0.03, SIDE = 0.01;
  const card = ([pts, paint, back2], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = null, name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 70, backRes: 0.8, seed, back: back || back2 || 'mirror', folds: [], geomPts: cut });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m;
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {
    const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } });
    return out;
  }, pts);
  const plain = (c) => (P) => { P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5); P.felt(); P.innerShade(P2.shade(c, -0.5), { alpha: 0.25, blurPx: 8 }); };
  const jacket = '#a3473a', jacketSide = '#8f3d33', scarf = '#d8b04e', trousers = '#3d4354', shoe = '#5a3822', skin = '#ebc7a1', hair = '#bfb8ad', hairDark = '#8a8378';
  const Z = { face: 0.08, jacket: 0, legs: -0.16 };
  // the quilted jacket with a mustard scarf, zip and pockets; a plain back
  const jacketFront = twoSided((gg, ink) => {
    gg.fillStyle = ink(jacket); D.rect(gg, -0.43, 0, 0.86, 1.4, 0.2);
    gg.fillStyle = ink('#86372d', 'print'); for (let k = 0; k < 4; k++) D.rect(gg, -0.43, 0.3 + k * 0.26, 0.86, 0.03);
    gg.fillStyle = ink('#3a2a22', 'print'); D.rect(gg, -0.018, 0.04, 0.036, 1.2);
    gg.fillStyle = ink('#8e3a30'); D.rect(gg, -0.36, 0.16, 0.22, 0.22, 0.04); D.rect(gg, 0.14, 0.16, 0.22, 0.22, 0.04);
    gg.fillStyle = ink(scarf); D.poly(gg, [[-0.32, 1.4], [0.32, 1.4], [0.22, 1.15], [-0.22, 1.15]]); D.rect(gg, 0.06, 0.72, 0.15, 0.5, 0.04);
    gg.fillStyle = ink('#a8802a', 'print'); D.rect(gg, 0.06, 0.8, 0.15, 0.035); D.rect(gg, 0.06, 0.88, 0.15, 0.035); D.rect(gg, -0.3, 1.27, 0.6, 0.035);
  }, { w: 0.92, h: 1.45, name: 'jacket' });
  const jacketY = 1.0, jx = ext(jacketFront), jacketTop = jacketY + jx.y1;
  card(jacketFront, 301, { y: jacketY, z: Z.jacket, back: plain(P2.shade(jacket, -0.06)), name: 'jacket' });
  const jacketSidePiece = twoSided((gg, ink) => {
    gg.fillStyle = ink(jacketSide); D.rect(gg, -0.26, 0, 0.52, 1.36, 0.18);
    gg.fillStyle = ink('#76322a', 'print'); for (let k = 0; k < 4; k++) D.rect(gg, -0.26, 0.3 + k * 0.26, 0.52, 0.03); D.rect(gg, -0.02, 0.05, 0.04, 1.15);
  }, { w: 0.58, h: 1.4, name: 'jacket side' });
  const TORSO = 0.34, jacketSideZ = behind(jacketSidePiece, Z.jacket), jacketBack = Z.jacket - T / 2 - GAP - TORSO;
  card(jacketSidePiece, 302, { y: jacketY + 0.02, z: jacketSideZ, ry: PROFILE, name: 'jacket side', cut: band(jacketSidePiece[0], jacketBack - jacketSideZ, 9, 0) });
  // legs: long adult legs (hip at 1.18), trousers and brown shoes
  const LEG = 1.18;
  const legFront = (i) => twoSided((gg, ink) => { gg.fillStyle = ink(trousers); D.rect(gg, -0.12, 0.18, 0.24, LEG - 0.18, 0.05); gg.fillStyle = ink(shoe); D.rect(gg, -0.13, 0, 0.26, 0.22, 0.08); gg.fillStyle = ink('#2e3240', 'print'); D.rect(gg, -0.02, 0.3, 0.04, LEG - 0.4); }, { w: 0.32, h: LEG + 0.04, name: `leg ${i}` });
  const legSide = (i) => twoSided((gg, ink) => { gg.fillStyle = ink(P2.shade(trousers, -0.08)); D.rect(gg, -0.12, 0.18, 0.24, LEG - 0.18, 0.05); gg.fillStyle = ink(shoe); D.rect(gg, -0.12, 0, 0.36, 0.22, 0.09); }, { w: 0.5, h: LEG + 0.04, name: `leg ${i} side` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new THREE.Group(); hip.position.set(x, LEG, Z.legs); body.add(hip);
    const side = legSide(i);
    card(legFront(i), 310 + i, { y: -LEG, parent: hip, name: `leg ${i}` });
    card(side, 320 + i, { y: -LEG, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` });
    return hip;
  });
  // the head: salt-and-pepper hair, glasses, a calm face; its profile behind, trimmed above the collar
  const face = twoSided((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, -0.34, 0.36, 0.06, 0.09); D.ell(gg, 0.34, 0.36, 0.06, 0.09); D.ell(gg, 0, 0.38, 0.33, 0.38);
    gg.fillStyle = ink(hair); D.ell(gg, 0, 0.64, 0.33, 0.16); D.rect(gg, -0.33, 0.44, 0.08, 0.22, 0.03); D.rect(gg, 0.25, 0.44, 0.08, 0.22, 0.03);
    gg.fillStyle = ink(hairDark, 'print'); for (const fx of [-0.18, -0.06, 0.06, 0.18]) D.rect(gg, fx, 0.66, 0.03, 0.08);
    gg.fillStyle = ink('#7a6e60', 'print'); D.rect(gg, -0.2, 0.47, 0.13, 0.03); D.rect(gg, 0.07, 0.47, 0.13, 0.03);
    gg.fillStyle = ink('#3a2a1e', 'print'); D.ell(gg, -0.13, 0.37, 0.1, 0.08); D.ell(gg, 0.13, 0.37, 0.1, 0.08); D.rect(gg, -0.04, 0.38, 0.08, 0.025);
    gg.fillStyle = ink('#dfe8e8', 'print'); D.ell(gg, -0.13, 0.37, 0.075, 0.058); D.ell(gg, 0.13, 0.37, 0.075, 0.058);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, -0.13, 0.36, 0.03, 0.035); D.ell(gg, 0.13, 0.36, 0.03, 0.035);
    gg.fillStyle = ink('#d8a888', 'print'); D.ell(gg, 0, 0.28, 0.04, 0.05); D.ell(gg, -0.2, 0.24, 0.05, 0.03); D.ell(gg, 0.2, 0.24, 0.05, 0.03);
    gg.fillStyle = ink('#8a4a32', 'print'); D.rect(gg, -0.08, 0.16, 0.16, 0.03, 0.015);
  }, { w: 0.84, h: 0.84, name: 'face' });
  const headY = jacketTop + 0.02;
  card(face, 304, { y: headY, z: Z.face, back: plain(hair), name: 'face' });
  const headSide = twoSided((gg, ink) => {
    gg.fillStyle = ink(P2.shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.33, 0.38); D.ell(gg, 0.32, 0.33, 0.05, 0.06);
    gg.fillStyle = ink(hair); D.ell(gg, -0.1, 0.48, 0.25, 0.3);
    gg.fillStyle = ink(hairDark, 'print'); D.rect(gg, -0.3, 0.5, 0.2, 0.03); D.rect(gg, -0.28, 0.4, 0.16, 0.03);
    gg.fillStyle = ink('#e0b896', 'print'); D.ell(gg, -0.02, 0.36, 0.06, 0.08);
    gg.fillStyle = ink('#3a2a1e', 'print'); D.rect(gg, 0.0, 0.39, 0.26, 0.025); D.ell(gg, 0.24, 0.37, 0.07, 0.06);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.24, 0.37, 0.025, 0.035);
  }, { w: 0.78, h: 0.84, name: 'head side' });
  card(headSide, 305, { y: headY, z: behind(headSide, Z.face), ry: PROFILE, name: 'head side', cut: band(headSide[0], jacketTop + GAP - headY, 9) });
  // arms hang beside the jacket; the left hand (+x: the model faces +z) holds the leash
  const armArt = (c, name) => twoSided((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.11, 0.15, 0.22, 0.82, 0.1); gg.fillStyle = ink('#86372d'); D.rect(gg, -0.11, 0.13, 0.22, 0.1, 0.04); gg.fillStyle = ink(skin); D.ell(gg, 0, 0.08, 0.09, 0.085); }, { w: 0.32, h: 1.0, name });
  const shoulderX = jx.x1 + ext(armArt(jacket, 'arm')).x1 + SIDE, ARM = 0.97;
  const arms = [-shoulderX, shoulderX].map((x, i) => {
    const sh = new THREE.Group(); sh.position.set(x, jacketTop - 0.1, Z.jacket); body.add(sh);
    const side = armArt(jacketSide, `arm ${i} side`);
    card(armArt(jacket, `arm ${i}`), 330 + i, { y: -ARM, parent: sh, name: `arm ${i}` });
    card(side, 340 + i, { y: -ARM, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm ${i} side` });
    return sh;
  });
  const hand = new THREE.Object3D(); hand.position.set(0.02, -ARM + 0.06, 0.08); arms[1].add(hand);
  g.userData.hand = hand;
  // the stride (motion.md section 8): legs linear in distance during the stance, arms opposite, a small bob
  const legLen = LEG * 1.12, stepLen = 1.25, R = stepLen / (2 * legLen);
  const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  g.userData.stride = (walked, gait) => {
    const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1;
    arms[0].rotation.x = l0 * 0.7; arms[1].rotation.x = 0.25 * gait + l1 * 0.18;   // the leash hand forward a little, swinging less
    body.position.y = Math.abs(Math.sin(ph)) * 0.04 * gait;
  };
  return g;
};

// ---- 5. the dog: a miniature pinscher, black and tan, in a green vest (faces +z) ------------------------------------
const dogDoll = () => {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  // built at K x its size and scaled down by its popup: the print's layer lips and shadows are sized in shape units
  // (~0.1), which would swallow a piece only ~1 unit long
  const PROFILE = -Math.PI / 2, K = DOG_K, T = 0.03 * K;
  const card = ([pts, paint, back], seed, { x = 0, y = 0, z = 0, ry = PROFILE, parent = body, name = '' } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.022 * K, pxPerUnit: 130 / K, backRes: 1, seed, back, folds: [] });
    m.position.set(x * K, y * K, z * K); m.rotation.y = ry; m.name = name; parent.add(m); return m;
  };
  const piece = (draw, o) => twoSided(draw, o, K);
  const black = '#2a221e', tan = '#c0703a', vest = '#6aac55';
  // the body in profile (+x of the drawing = forward): slim torso, deep chest, long neck, wedge head, tall ears
  const profile = piece((gg, ink) => {
    gg.fillStyle = ink(black);
    D.ell(gg, -0.06, 0.6, 0.38, 0.14); D.ell(gg, 0.22, 0.58, 0.16, 0.17);
    D.poly(gg, [[0.2, 0.66], [0.36, 0.56], [0.5, 0.92], [0.37, 1.0]]);
    D.ell(gg, 0.47, 0.98, 0.13, 0.1); D.poly(gg, [[0.5, 1.03], [0.72, 0.97], [0.72, 0.91], [0.5, 0.88]]);
    D.poly(gg, [[0.37, 1.03], [0.41, 1.33], [0.49, 1.05]]); D.poly(gg, [[0.45, 1.04], [0.52, 1.3], [0.56, 1.02]]);
    gg.fillStyle = ink(tan, 'print'); D.poly(gg, [[0.52, 0.95], [0.71, 0.93], [0.71, 0.91], [0.5, 0.88]]); D.ell(gg, 0.49, 0.93, 0.06, 0.04); D.ell(gg, 0.46, 1.03, 0.025, 0.018); D.ell(gg, 0.3, 0.55, 0.07, 0.09);
    gg.fillStyle = ink('#8a5040', 'print'); D.poly(gg, [[0.4, 1.06], [0.42, 1.25], [0.46, 1.07]]);
    gg.fillStyle = ink('#120c08', 'print'); D.ell(gg, 0.5, 1.0, 0.025, 0.025); D.ell(gg, 0.715, 0.955, 0.022, 0.02);
    gg.fillStyle = ink('#f1e6c8', 'print'); D.ell(gg, 0.507, 1.006, 0.008, 0.008);
    gg.fillStyle = ink('#c23a2a'); D.poly(gg, [[0.33, 0.84], [0.43, 0.8], [0.46, 0.86], [0.36, 0.9]]);
    gg.fillStyle = ink('#d9b04a', 'print'); D.ell(gg, 0.41, 0.8, 0.025, 0.025);
  }, { w: 1.6, h: 1.42, name: 'dog' });
  card(profile, 501, { name: 'dog body' });
  // the green vest on both flanks: cream trim, a reflective band, a chest strap
  const vestArt = piece((gg, ink) => {
    gg.fillStyle = ink(vest); D.rect(gg, -0.34, 0.45, 0.66, 0.33, 0.1); D.poly(gg, [[0.2, 0.74], [0.34, 0.78], [0.36, 0.5], [0.26, 0.47]]);
    gg.fillStyle = ink('#efe3c4'); D.rect(gg, -0.3, 0.47, 0.6, 0.05, 0.02);
    gg.fillStyle = ink('#e6ecd6', 'print'); D.rect(gg, -0.22, 0.62, 0.36, 0.035);
    gg.fillStyle = ink('#3f6e3a', 'print'); D.rect(gg, -0.28, 0.72, 0.5, 0.025); D.ell(gg, 0.0, 0.73, 0.03, 0.03);
  }, { w: 0.8, h: 0.85, name: 'vest' });
  for (const sd of [-1, 1]) card(vestArt, 510 + sd, { x: sd * (0.03 + 0.012), name: `vest ${sd}` });
  // four slim legs beside the body, on shoulder and hip pivots: black above, tan below
  const legArt = (hind) => piece((gg, ink) => {
    gg.fillStyle = ink(black); if (hind) D.poly(gg, [[-0.06, 0.5], [0.05, 0.5], [0.0, 0.26], [0.04, 0.03], [-0.02, 0.03], [-0.06, 0.26]]); else D.rect(gg, -0.035, 0.03, 0.07, 0.48, 0.03);
    gg.fillStyle = ink(tan, 'print'); D.rect(gg, -0.04, 0.04, 0.08, 0.2); gg.fillStyle = ink(tan); D.ell(gg, 0.02, 0.03, 0.05, 0.028);
  }, { w: 0.2, h: 0.54, name: 'dog leg' });
  const pivots = [];
  for (const [zf, hind] of [[0.22, false], [-0.33, true]]) for (const sd of [-1, 1]) {
    const pv = new THREE.Group(); pv.position.set(sd * 0.11 * K, 0.5 * K, zf * K); body.add(pv);
    card(legArt(hind), 520 + pivots.length, { y: -0.5, parent: pv, name: 'dog leg' });
    pivots.push({ pv, phase: (hind ? Math.PI : 0) + (sd > 0 ? Math.PI : 0) });   // a trot: diagonal pairs together
  }
  // the tail, upright, wagging on its own pivot
  const tailPv = new THREE.Group(); tailPv.position.set(T * 1.1, 0.66 * K, -0.42 * K); body.add(tailPv);
  card(piece((gg, ink) => { gg.fillStyle = ink(black); D.poly(gg, [[-0.03, 0], [0.04, 0], [-0.06, 0.28], [-0.11, 0.26]]); }, { w: 0.3, h: 0.32, name: 'tail' }), 530, { parent: tailPv, name: 'dog tail' });
  const collar = new THREE.Object3D(); collar.position.set(0, 0.84 * K, 0.4 * K); body.add(collar);
  g.userData = { body, pivots, tailPv, collar };
  return g;
};

// ---- 6. build -------------------------------------------------------------------------------------------------------
buildStreet();
buildFurniture();
// (the parked cars are the big blurred pieces across the bottom edge)
const doll = heroDoll();
const hero = popup(null, null, { node: doll, height: 3.3, x: START[0], z: START[1], sway: 0.15, scale: 1.12 });
H.setHero(hero, { stride: doll.userData.stride, step: 1.25, surface: () => 'path' });
const dog = dogDoll();
const DOG_SCALE = 0.92;
const dogH = popup(null, null, { node: dog, height: 1.1 * DOG_K, x: START[0] + 1.2, z: START[1] + 0.9, scale: DOG_SCALE / DOG_K, sway: 0.1 });

// ---- 7. the walk: steered along waypoints with two stops; the dog trots beside on a leash -----------------------------
const WALK_AT = 3.4, LEASH = 2.7;
const SNIFF_TREE = [-3.4 + 0.5, TREEZ(-3.4) + 1.15], SNIFF_LAMP = [-19.4 + 0.35, TREEZ(-19.4) + 1.0];
const ROUTE = [{ p: [PORTAL_X - 0.6, LANE(PORTAL_X - 0.6) - 0.6] }];
const lane = (xa, xb, stepX = 3.5) => { for (let x = xa; x > xb + 0.1; x -= stepX) ROUTE.push({ p: [x, LANE(x)] }); ROUTE.push({ p: [xb, LANE(xb)] }); };
lane(PORTAL_X - 4, -2.2); ROUTE[ROUTE.length - 1].wait = 4.2; ROUTE[ROUTE.length - 1].sniff = SNIFF_TREE;
lane(-5.5, -18.4); ROUTE[ROUTE.length - 1].wait = 3.8; ROUTE[ROUTE.length - 1].sniff = SNIFF_LAMP;
lane(-21.5, -31); ROUTE[ROUTE.length - 1].wait = 3.5; ROUTE[ROUTE.length - 1].end = true;
const W = { i: 0, wait: 0, sniff: null, done: false };
const DOG = { x: 0, z: 0, vx: 0, vz: 0, heading: 0, walked: 0, gait: 0, t: 0 };
const resetWalk = () => {
  W.i = 0; W.wait = 0; W.sniff = null; W.done = false;
  Object.assign(DOG, { x: START[0] + 1.2, z: START[1] + 0.9, vx: 0, vz: 0, heading: Math.PI * 0.15, walked: 0, gait: 0, t: 0 });
};
resetWalk();
H.onRestart(resetWalk);
const SPEED = (H.heroSpeed ?? 1.9) * H.heroHeight;
function routeStep(t, dt) {
  const pc = window.__papercraft; if (!pc || !pc.ready) return;
  if (t < WALK_AT || W.done) { pc.steer(null); return; }
  const w = ROUTE[W.i]; if (!w) { pc.steer(null); return; }
  if (W.wait > 0) {
    W.wait -= dt; pc.steer(null);
    if (W.wait <= 0) { W.sniff = null; if (w.end) { W.done = true; if (!QS.has('capture')) setTimeout(() => window.__papercraft.restart(), 50); } else W.i++; }
    return;
  }
  const hp = hero.group.position, dx = w.p[0] - hp.x, dz = w.p[1] - hp.z;
  if (Math.hypot(dx, dz) < (w.wait ? 0.25 : 0.9)) {
    if (w.wait) { W.wait = w.wait; W.sniff = w.sniff || null; pc.steer(null); } else W.i++;
    return;
  }
  pc.steer(dx, dz);
}
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function dogStep(t, dt) {
  if (dt <= 0) return;
  DOG.t += dt;
  const hp = hero.group.position, hh = hero.group.rotation.y;
  // where the dog wants to be: at the walker's left (+x of the model: the camera side when walking left), a little
  // ahead; or at the thing it sniffs
  const fx = Math.sin(hh), fz = Math.cos(hh), lx = Math.cos(hh), lz = -Math.sin(hh);
  let tx = hp.x + fx * 0.7 + lx * 1.35, tz = hp.z + fz * 0.7 + lz * 1.35;
  if (t < WALK_AT) { tx = START[0] + 1.2; tz = START[1] + 0.9; }
  if (W.sniff) [tx, tz] = W.sniff;
  if (W.done) { tx = hp.x + lx * 1.0 + fx * 0.3; tz = hp.z + lz * 1.0 + fz * 0.3; }
  const ex = tx - DOG.x, ez = tz - DOG.z, ed = Math.hypot(ex, ez);
  const want = Math.min(SPEED * 1.6, ed * 3.2), wx = ed > 1e-3 ? ex / ed * want : 0, wz = ed > 1e-3 ? ez / ed * want : 0;
  const k = 1 - Math.exp(-dt * 6); DOG.vx += (wx - DOG.vx) * k; DOG.vz += (wz - DOG.vz) * k;
  const ox = DOG.x, oz = DOG.z; DOG.x += DOG.vx * dt; DOG.z += DOG.vz * dt;
  // the leash is the limit
  const hx = hp.x + lx * 0.45, hz = hp.z + lz * 0.45, dd = Math.hypot(DOG.x - hx, DOG.z - hz), LMAX = LEASH * 0.92;
  if (dd > LMAX) { DOG.x = hx + (DOG.x - hx) / dd * LMAX; DOG.z = hz + (DOG.z - hz) / dd * LMAX; }
  const step = Math.hypot(DOG.x - ox, DOG.z - oz), sp = step / dt;
  DOG.walked += step; DOG.gait += ((sp > 0.25 ? 1 : 0) - DOG.gait) * (1 - Math.exp(-dt * 8));
  // heading: the way it goes; standing, toward what it sniffs or up at the walker
  let wantH = DOG.heading;
  if (sp > 0.3) wantH = Math.atan2(DOG.vx, DOG.vz);
  else if (W.sniff) wantH = Math.atan2(W.sniff[0] - 0.5 - DOG.x, W.sniff[1] - 1.1 - DOG.z);
  else if (W.done || t < WALK_AT) wantH = Math.atan2(hp.x - DOG.x, hp.z - DOG.z);
  DOG.heading = wrapA(DOG.heading + wrapA(wantH - DOG.heading) * (1 - Math.exp(-dt * 9)));
  dogH.group.position.x = DOG.x; dogH.group.position.z = DOG.z; dogH.group.rotation.y = DOG.heading;
  // the trot, the tail, the nose down when sniffing
  const { body, pivots, tailPv } = dog.userData, ph = DOG.walked / 0.36 * Math.PI;
  for (const { pv, phase } of pivots) pv.rotation.x = Math.sin(ph + phase) * 0.55 * DOG.gait;
  body.position.y = Math.abs(Math.sin(ph)) * 0.025 * DOG_K * DOG.gait;
  const sniffing = W.sniff && sp < 0.3 && ed < 0.4;
  body.rotation.x += ((sniffing ? 0.16 + Math.sin(DOG.t * 9) * 0.03 : 0) - body.rotation.x) * (1 - Math.exp(-dt * 6));
  tailPv.rotation.y = Math.sin(DOG.t * (sniffing ? 16 : 10)) * (sniffing ? 0.5 : 0.32);
}
// the leash: a thin leather cord from the walker's hand to the collar, sagging with the slack
const leashMat = new THREE.MeshLambertMaterial({ color: '#7a2c22' });
let leash = null;
function leashStep() {
  hero.group.updateMatrixWorld(true); dogH.group.updateMatrixWorld(true);
  doll.userData.hand.getWorldPosition(v1); dog.userData.collar.getWorldPosition(v2);
  const d = v1.distanceTo(v2), sag = Math.max(0.06, (LEASH - d) * 0.5), mid = v1.clone().lerp(v2, 0.5); mid.y -= sag;
  const geo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(v1.clone(), mid, v2.clone()), 18, 0.035, 5, false);
  if (leash) { leash.geometry.dispose(); leash.geometry = geo; } else { leash = new THREE.Mesh(geo, leashMat); leash.castShadow = true; leash.name = 'leash'; H.scene.add(leash); }
}
H.onStep((t, dt) => { routeStep(t, dt); dogStep(t, dt); leashStep(); });

// ---- 8. a living street: falling plane leaves, pigeons, a flock, chimney smoke, cloud shadows -----------------------
{
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 23, wind: [0.9, 0.3] });
  life.fallers({ count: 46, cut: 'leaf', colors: [C.gold, C.amber, C.leafBrown, '#e2bb5a'], size: [0.22, 0.32], land: 9 });
  life.flock({ size: 6, height: 7.5, colors: ['#9aa0aa', '#8a909a', '#b4b8be'], every: 18 });
  life.puffs({ at: LIFE.chimneys, perEmitter: 3, life: 5, rise: 0.5, size: [0.3, 0.55], colors: ['#f1ece2', '#e6e2da'] });
  life.cloudShadows({ count: 3 });
  for (const h of LIFE.pigeons) life.critter(h.group, { behaviour: 'peck', hero: hero.group.position, walk: H.walk, roam: 0.8 });
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

H.start();

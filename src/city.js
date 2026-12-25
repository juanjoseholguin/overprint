// Puerto Tinta: azoteas jugables y ciudad de fondo en una sola malla.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { paint } from './rig.js';
let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, pick = (a) => a[Math.floor(r() * a.length)];
const WALL = ['#5a2bd1', '#e0357f', '#1c6fe0', '#ff7a2e', '#2c1a86', '#0fa3b8', '#b81f6c'];
export const ROOFS = [[0, 0, 18, 18, 30], [-3, 23, 15, 17, 28], [18, 27, 14, 14, 32.4], [20, 49, 17, 16, 29], [0, 50, 13, 15, 31.5], [-20, 38, 12, 18, 33], [-22, 6, 14, 14, 26]];
export const solids = []; // x0,x1,z0,z1,alto
export function city(mat, signMat) {
  const G = [], grp = new T.Group(), box = (x, y, z, w, h, d, c, em = 0, kind = 0, ry = 0) => { const g = new T.BoxGeometry(w, h, d); g.rotateY(ry); g.translate(x, y + h / 2, z); G.push(paint(g, c, em, kind)); }, cyl = (x, y, z, a, b, h, c, em = 0) => { const g = new T.CylinderGeometry(a, b, h, 16); g.translate(x, y + h / 2, z); G.push(paint(g, c, em)); };
  const solid = (x, z, w, d, h) => solids.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h]);
  ROOFS.forEach(([x, z, w, d, h], i) => {
    box(x, 0, z, w, h, d, WALL[i % 7], 0, 1); solid(x, z, w, d, h); box(x, h, z, w - 0.7, 0.03, d - 0.7, ['#3a2a8c', '#6a2a86', '#234a9c'][i % 3], 0, 2);
    for (const [a, b, c, e] of [[0, d / 2 - 0.18, w, 0.36], [0, -d / 2 + 0.18, w, 0.36], [w / 2 - 0.18, 0, 0.36, d], [-w / 2 + 0.18, 0, 0.36, d]]) box(x + a, h, z + b, c, 0.42, e, '#ffd9b0');
    const ax = x - w / 2 + 2.4, az = z + d / 2 - 2.6; if (i % 2 === 0) { for (const [a, b] of [[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]]) cyl(ax + a, h, az + b, 0.07, 0.07, 1.5, '#2a1a5e'); cyl(ax, h + 1.5, az, 1.15, 1.15, 1.9, '#ff7a2e'); cyl(ax, h + 3.4, az, 0.05, 1.3, 0.8, '#b81f6c'); solid(ax, az, 2, 2, h + 3.4); } else { box(ax, h, az, 2.6, 2.4, 2.4, '#0fa3b8'); box(ax + 0.2, h, az - 1.22, 0.95, 1.9, 0.06, '#ffd21f', 0.6); solid(ax, az, 2.6, 2.4, h + 2.4); }
    const bx = x + w / 2 - 2.2, bz = z - d / 2 + 2.2; box(bx, h, bz, 1.7, 1.05, 1.3, '#8b7bd8'); cyl(bx, h + 1.05, bz, 0.45, 0.45, 0.1, '#2a1a5e'); solid(bx, bz, 1.7, 1.3, h + 1.05); cyl(x + w / 2 - 1, h, z + d / 2 - 1, 0.04, 0.05, 4.2, '#2a1a5e'); for (let q = 0; q < 3; q++) box(x + w / 2 - 1, h + 2.6 + q * 0.6, z + d / 2 - 1, 1.5 - q * 0.35, 0.05, 0.05, '#2a1a5e');
  });
  const near = (x, z, w) => ROOFS.some(([a, b, c, d]) => Math.abs(a - x) < (c + w) / 2 + 3 && Math.abs(b - z) < (d + w) / 2 + 3);
  for (let i = 0; i < 260; i++) { const a = r() * 6.283, q = 26 + Math.pow(r(), 0.7) * 170, x = Math.cos(a) * q, z = 24 + Math.sin(a) * q, w = 10 + r() * 12; if (near(x, z, w)) continue; const h = 16 + r() * 22 + (q > 70 ? r() * 60 : 0); box(x, 0, z, w, h, 10 + r() * 10, pick(WALL), 0, 1); if (r() < 0.5) box(x, h, z, w * 0.55, 3 + r() * 9, w * 0.5, pick(WALL), 0, 1); if (r() < 0.3) cyl(x, h, z, 0.12, 0.2, 9 + r() * 14, '#ff2a7f', 0.5); }
  box(0, -0.5, 20, 500, 0.5, 500, '#2a1466');
  const m = new T.Mesh(mergeGeometries(G), mat); m.frustumCulled = false; grp.add(m);
  const sign = (t, x, y, z, w, h, bg, fg, ry, sub) => { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = c.height * (sub ? 0.6 : 0.78); do { g.font = `900 ${f}px Impact, "Arial Black"`; f *= 0.95; } while (g.measureText(t).width > 940); g.fillText(t, 512, c.height * (sub ? 0.42 : 0.53)); if (sub) { g.font = `800 ${c.height * 0.15}px Arial`; g.fillText(sub, 512, c.height * 0.85); } const tx = new T.CanvasTexture(c); tx.colorSpace = T.NoColorSpace; const mm = new T.Mesh(new T.PlaneGeometry(w, h), signMat(tx)); mm.position.set(x, y, z); mm.rotation.y = ry; grp.add(mm); };
  sign('PUERTO TINTA', 1, 45, 66, 30, 8.5, '#ffd21f', '#120a2b', Math.PI, 'the city that never dries'); sign('NOCTURNO', -32, 41, 30, 22, 7, '#ff2a7f', '#ffffff', Math.PI / 2 + 0.25); sign('PRENSA 24H', 34, 40, 36, 18, 6, '#00c8f0', '#120a2b', -Math.PI / 2 - 0.2); sign('NO BLANK PAGES', -2, 33.6, 14.2, 11, 3.4, '#ffffff', '#e0357f', Math.PI);
  return grp;
}
export const ground = (x, z, y) => { let h = -1; for (const [a, b, c, d, t] of solids) if (x > a - 0.2 && x < b + 0.2 && z > c - 0.2 && z < d + 0.2 && t <= y + 0.55 && t > h) h = t; return h; };
export const blocked = (x, z, y) => solids.some(([a, b, c, d, t]) => x > a - 0.32 && x < b + 0.32 && z > c - 0.32 && z < d + 0.32 && t > y + 0.55);

// Personajes articulados hechos por código: el héroe y los Blancos comparten esqueleto.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const v = new T.Color();
export const paint = (g, c, em = 0, kind = 0) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3), e = new Float32Array(n * 2); v.set(c); for (let i = 0; i < n; i++) { a.set([v.r, v.g, v.b], i * 3); e[i * 2] = em; e[i * 2 + 1] = kind; } g.setAttribute('color', new T.BufferAttribute(a, 3)); g.setAttribute('em', new T.BufferAttribute(e, 2)); g.deleteAttribute('uv'); return g; };
const lathe = (p, c, sx = 1, sz = 1) => paint(new T.LatheGeometry(p.map(([r, y]) => new T.Vector2(r, y)), 14).scale(sx, 1, sz), c);
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)));
const flat = (pts, c, em, d = 0.012) => { const s = new T.Shape(pts.map((p) => new T.Vector2(...p))); return paint(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), c, em); };
export const HERO = { suit: '#2a35b8', dark: '#1a1650', a: '#00c8f0', b: '#ff2a7f', y: '#ffd21f', eye: '#ffffff', hood: '#ffd21f', hero: true };
export const BLANK = { suit: '#f1ece0', dark: '#cfc7b6', a: '#f1ece0', b: '#f1ece0', y: '#dcd4c4', eye: '#120a2b', hood: '#f1ece0' };
export function rig(P, mat) {
  const J = {}, root = new T.Group(), id = P.hero ? 0.95 : 0.6;
  const joint = (n, par, x, y, z, ...gs) => { const o = new T.Group(); o.position.set(x, y, z); (par ? J[par] : root).add(o); J[n] = o; if (gs.length) { const m = new T.Mesh(mergeGeometries(gs), mat); m.userData.id = id; m.onBeforeRender = () => {}; o.add(m); } return o; };
  joint('hips', 0, 0, 0.98, 0, lathe([[0, -0.13], [0.12, -0.1], [0.165, 0], [0.15, 0.11], [0, 0.13]], P.dark, 1, 0.74), at(paint(new T.TorusGeometry(0.15, 0.022, 6, 18).rotateX(Math.PI / 2).scale(1, 1, 0.76), P.y), 0, 0.08, 0));
  joint('spine', 'hips', 0, 0.1, 0, lathe([[0, -0.04], [0.142, -0.02], [0.135, 0.1], [0.16, 0.2], [0, 0.22]], P.suit, 1, 0.7));
  const reg = P.hero ? [at(paint(new T.TorusGeometry(0.062, 0.011, 5, 22), '#ffffff', 0.75), 0, 0.15, 0.134, -0.12), at(paint(new T.BoxGeometry(0.2, 0.016, 0.012), '#ffffff', 0.75), 0, 0.15, 0.138, -0.12), at(paint(new T.BoxGeometry(0.016, 0.2, 0.012), '#ffffff', 0.75), 0, 0.15, 0.138, -0.12)] : [];
  joint('chest', 'spine', 0, 0.19, 0, lathe([[0, -0.03], [0.155, -0.01], [0.205, 0.13], [0.2, 0.22], [0.1, 0.295], [0.06, 0.32], [0, 0.33]], P.suit, 1, 0.62), at(lathe([[0.19, 0], [0.212, 0.06], [0.2, 0.12]], P.y, 1, 0.64), 0, 0.03, 0, 0, 0, P.hero ? 0.5 : 0), ...reg);
  const hood = P.hero ? [at(paint(new T.SphereGeometry(0.152, 18, 12, Math.PI * 0.86, Math.PI * 1.28).scale(1, 1.13, 1.12), P.hood), 0, 0.135, -0.012, -0.12), at(paint(new T.ConeGeometry(0.075, 0.2, 10), P.hood), 0, 0.17, -0.19, -1.95), at(paint(new T.TorusGeometry(0.13, 0.045, 8, 18).rotateX(Math.PI / 2), P.hood), 0, -0.015, -0.01, 0.2)] : [];
  const eye = [[0.018, -0.012], [0.085, 0.008], [0.098, 0.05], [0.03, 0.03]], mir = eye.map(([x, y]) => [-x, y]).reverse();
  joint('head', 'chest', 0, 0.35, 0, lathe([[0, -0.03], [0.055, -0.02], [0.092, 0.05], [0.118, 0.14], [0.108, 0.22], [0.06, 0.268], [0, 0.275]], P.hero ? P.dark : P.suit, 0.94, 1.06), lathe([[0.05, -0.05], [0.05, 0.0]], P.dark), ...(P.hero ? [at(flat(eye, P.eye, 1), 0, 0.12, 0.112, -0.08, 0.28), at(flat(mir, P.eye, 1), 0, 0.12, 0.112, -0.08, -0.28)] : [at(paint(new T.TorusGeometry(0.05, 0.007, 4, 14), P.eye), 0, 0.12, 0.118), at(paint(new T.TorusGeometry(0.03, 0.006, 4, 12), P.eye), 0.012, 0.115, 0.122)]), ...hood);
  for (const [s, k, c] of [['L', 1, P.a], ['R', -1, P.b]]) {
    joint('s' + s, 'chest', 0.215 * k, 0.215, 0, lathe([[0, 0.065], [0.055, 0.045], [0.072, -0.01], [0.058, -0.14], [0.044, -0.27], [0, -0.29]], c));
    joint('e' + s, 's' + s, 0, -0.275, 0, lathe([[0, 0.04], [0.045, 0.02], [0.054, -0.06], [0.038, -0.2], [0, -0.22]], P.hero ? P.suit : c), lathe([[0.04, -0.13], [0.06, -0.15], [0.056, -0.21], [0.04, -0.225]], P.y), at(paint(new T.SphereGeometry(0.052, 10, 8).scale(0.85, 1.15, 1.05), P.dark), 0, -0.265, 0.008));
    joint('t' + s, 'hips', 0.088 * k, -0.05, 0, lathe([[0, 0.07], [0.082, 0.03], [0.096, -0.08], [0.07, -0.28], [0.056, -0.42], [0, -0.44]], P.suit));
    joint('k' + s, 't' + s, 0, -0.42, 0, lathe([[0, 0.05], [0.057, 0.02], [0.067, -0.1], [0.045, -0.3], [0, -0.33]], P.dark), lathe([[0.05, -0.12], [0.078, -0.14], [0.068, -0.3], [0.056, -0.4]], c));
    joint('f' + s, 'k' + s, 0, -0.4, 0, at(paint(new T.SphereGeometry(0.07, 10, 8).scale(0.8, 0.72, 1.75), c), 0, -0.03, 0.05), at(paint(new T.BoxGeometry(0.1, 0.022, 0.23), '#ffffff'), 0, -0.075, 0.055));
  }
  root.traverse((o) => { o.frustumCulled = false; }); return { root, J };
}
const Z = [0, 0, 0], base = { y: 0, hips: Z, spine: Z, chest: Z, head: Z, sL: [0, 0, 0.14], sR: [0, 0, -0.14], eL: [-0.3, 0, 0], eR: [-0.3, 0, 0], tL: Z, tR: Z, kL: Z, kR: Z, fL: Z, fR: Z };
export const POSE = {
  idle: (t) => { const b = Math.sin(t * 2.4); return { y: -0.07 + b * 0.008, hips: [0, 0.45, 0], spine: [0.12, -0.12, 0], chest: [0.08 + b * 0.02, -0.16, 0], head: [-0.12, -0.16, 0], sL: [-0.55, 0, 0.28], eL: [-1.5, 0, 0], sR: [0.1, 0, -0.42], eR: [-1.2, 0, 0], tL: [-0.42, 0, 0.12], kL: [0.55, 0, 0], tR: [0.18, 0, -0.16], kR: [0.4, 0, 0], fL: [-0.13, 0, 0], fR: [-0.5, 0, 0] }; },
  run: (t) => { const a = Math.sin(t), c = Math.cos(t); return { y: -0.09 + Math.abs(c) * 0.09, hips: [0.3, a * 0.22, 0], spine: [0.16, -a * 0.25, 0], chest: [0.1, -a * 0.3, 0], head: [-0.42, a * 0.3, 0], sL: [a * 1.25, 0, 0.18], eL: [-1.5, 0, 0], sR: [-a * 1.25, 0, -0.18], eR: [-1.5, 0, 0], tL: [-0.35 - a * 1.05, 0, 0], kL: [0.5 + Math.max(0, c) * 1.5, 0, 0], tR: [-0.35 + a * 1.05, 0, 0], kR: [0.5 + Math.max(0, -c) * 1.5, 0, 0], fL: [-0.1, 0, 0], fR: [-0.1, 0, 0] }; },
  jump: () => ({ y: 0, hips: [0.15, 0.2, 0], chest: [-0.12, 0, 0], head: [-0.25, 0, 0], sL: [-2.7, 0, 0.25], eL: [-0.35, 0, 0], sR: [0.7, 0, -0.5], eR: [-0.7, 0, 0], tL: [-1.5, 0, 0], kL: [1.9, 0, 0], tR: [0.45, 0, 0], kR: [0.35, 0, 0], fL: [0.5, 0, 0], fR: [0.7, 0, 0] }),
  fall: (t) => { const f = Math.sin(t * 9) * 0.1; return { y: 0, hips: [0.35, 0, 0], spine: [-0.2, 0, 0], chest: [-0.25, 0, 0], head: [0.1, 0, 0], sL: [-0.3, 0, 1.75 + f], eL: [-0.5, 0, 0], sR: [-0.3, 0, -1.75 - f], eR: [-0.5, 0, 0], tL: [-1.05, 0, 0.15], kL: [1.3, 0, 0], tR: [0.1, 0, -0.15], kR: [0.95, 0, 0], fL: [0.4, 0, 0], fR: [0.6, 0, 0] }; },
  slip: () => ({ y: -0.28, hips: [0.85, 0, 0], chest: [0.1, 0.35, 0], head: [-0.8, 0, 0], sL: [1.1, 0, 0.35], eL: [-0.2, 0, 0], sR: [1.3, 0, -0.35], eR: [-0.2, 0, 0], tL: [-1.9, 0, 0], kL: [1.7, 0, 0], tR: [0.2, 0, 0], kR: [0.35, 0, 0], fR: [0.6, 0, 0] }),
  hit0: () => ({ y: -0.14, hips: [0.12, -0.7, 0], chest: [0.1, -0.5, 0], head: [0, 1.0, 0], sL: [0.4, 0, 0.5], eL: [-2, 0, 0], sR: [-1.6, -0.9, 0], eR: [0, 0, 0], tL: [0.55, 0, 0.1], kL: [0.35, 0, 0], tR: [-0.95, 0, -0.1], kR: [0.95, 0, 0], fL: [-0.4, 0, 0] }),
  hit1: () => ({ y: -0.12, hips: [0.1, 0.8, 0], chest: [0.05, 0.6, 0], head: [0, -1.1, 0], sR: [0.5, 0, -0.5], eR: [-2, 0, 0], sL: [-1.7, 0.9, 0], eL: [0, 0, 0], tR: [0.6, 0, -0.1], kR: [0.3, 0, 0], tL: [-0.95, 0, 0.1], kL: [0.95, 0, 0], fR: [-0.4, 0, 0] }),
  hit2: () => ({ y: 0.05, hips: [-0.55, 1.1, 0.35], chest: [0.3, 0.2, 0], head: [0.35, -0.9, 0], sL: [-0.3, 0, 1.2], eL: [-0.8, 0, 0], sR: [0.8, 0, -1.0], eR: [-0.9, 0, 0], tR: [-1.55, 0, -0.5], kR: [0.05, 0, 0], tL: [0.35, 0, 0], kL: [0.35, 0, 0], fR: [0.5, 0, 0] }),
  hurt: () => ({ y: -0.05, hips: [-0.45, 0, 0], chest: [-0.5, 0, 0], head: [0.6, 0, 0], sL: [-1.3, 0, 0.5], eL: [-0.4, 0, 0], sR: [-1.2, 0, -0.5], eR: [-0.4, 0, 0], tL: [-0.7, 0, 0], kL: [0.8, 0, 0], tR: [0.2, 0, 0], kR: [0.5, 0, 0] }),
  walk: (t) => { const a = Math.sin(t); return { y: -0.03, hips: [0.05, 0, a * 0.06], chest: [0.35, 0, 0], head: [-0.1, 0, a * 0.2], sL: [-1.3 + a * 0.15, 0, 0.1], eL: [-0.25, 0, 0], sR: [-1.15 - a * 0.15, 0, -0.1], eR: [-0.35, 0, 0], tL: [-a * 0.5, 0, 0], kL: [0.35, 0, 0], tR: [a * 0.5, 0, 0], kR: [0.35, 0, 0] }; },
};
export function pose(R, p, k) { for (const n in R.J) { const g = p[n] || base[n], o = R.J[n].rotation; o.x += (g[0] - o.x) * k; o.y += (g[1] - o.y) * k; o.z += (g[2] - o.z) * k; } const h = R.J.hips.position; h.y += (0.98 + (p.y || 0) - h.y) * k; }
export const copyPose = (a, b) => { a.root.position.copy(b.root.position); a.root.rotation.copy(b.root.rotation); for (const n in a.J) { a.J[n].rotation.copy(b.J[n].rotation); a.J[n].position.copy(b.J[n].position); } };

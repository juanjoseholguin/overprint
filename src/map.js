// Mapa: redondo en la esquina y grande con la tecla M. Amarillo = misión, rojo = villanos y peleas, azul = carreras.
import { SPOT, P, N } from './city.js';
const NAME = { shop: ['Print shop', 'Imprenta'], bakery: ['Bakery', 'Panadería'], school: ['School', 'Colegio'], market: ['Market', 'Mercado'], theatre: ['Theatre', 'Teatro'], garage: ['Garage', 'Taller'], press: ['Nocturno', 'Nocturno'], radio: ['Radio', 'Radio'], mill: ['Paper mill', 'Papelera'], docks: ['Docks', 'Muelle'], library: ['Library', 'Biblioteca'], tower: ['White tower', 'Torre blanca'], clock: ['Clock roof', 'Reloj'], hotel: ['Hotel Sal', 'Hotel Sal'], station: ['Station', 'Estación'] };
const K = '#120a2b', Y = '#ffd21f', R = '#ff1f3d', C = '#00c8f0';
export class CityMap {
  constructor(G, ui, marks) {
    Object.assign(this, { G, ui, marks, big: false, t: 0, n: 0 }); this.e = document.querySelector('#map'); this.cv = this.e.querySelector('canvas'); this.x = this.cv.getContext('2d'); this.fit(); addEventListener('resize', () => this.fit()); this.e.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.toggle(); });
  }
  fit() { const r = Math.min(2, devicePixelRatio || 1), s = this.cv.clientWidth || 150; this.cv.width = this.cv.height = Math.round(s * r); this.r = r; this.s = s; this.n = 0; }
  toggle(on = !this.big) { if (on === this.big) return; this.big = on; this.e.classList.toggle('big', on); this.fit(); this.G.sfx('page'); }
  step(dt) { this.t += dt; if ((this.n -= dt) > 0) return; this.n = 1 / 20; this.draw(); }
  draw() {
    const { x, s, r, big, G } = this, me = G.P.p, yaw = big ? 0 : G.C.yaw, c = Math.cos(yaw), q = Math.sin(yaw), H = s / 2, k = big ? s / ((N * 2 + 1.3) * P) : s / 190, ox = big ? 16 : me.x, oz = big ? 16 : me.z, lim = H - (big ? 14 : 11), at = (p) => { const a = p.x - ox, b = p.z - oz; return [H + (-a * c + b * q) * k, H - (a * q + b * c) * k]; };
    x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, s, s); x.save(); x.beginPath(); if (big) x.rect(0, 0, s, s); else x.arc(H, H, H - 3, 0, 7); x.clip(); x.fillStyle = '#2c1a86'; x.fillRect(0, 0, s, s);
    x.save(); x.transform(-c * k, -q * k, q * k, -c * k, H, H); x.translate(-ox, -oz); for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { x.fillStyle = '#6a49cf'; x.fillRect(i * P, j * P, 32, 32); } for (const n in SPOT) { x.fillStyle = n === 'tower' ? '#fff' : '#a98cf5'; x.fillRect(SPOT[n][0] * P, SPOT[n][1] * P, 32, 32); } x.restore();
    const M = this.marks(), pulse = 0.5 + 0.5 * Math.sin(this.t * 5);
    for (const z of M.zones) { const [a, b] = at(z.p); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(a, b, z.R * k, 0, 7); x.fill(); }
    if (big && s > 300) { x.textAlign = 'center'; x.textBaseline = 'middle'; const f = Math.max(9, s * 0.0225); x.font = `700 ${f}px "Familjen Grotesk",sans-serif`; x.lineJoin = 'round'; x.lineWidth = 3.5; x.strokeStyle = K; x.fillStyle = '#fff'; for (const n in NAME) { const [a, b] = at({ x: SPOT[n][0] * P + 16, z: SPOT[n][1] * P + 16 }), t = this.ui.t(NAME[n]); x.strokeText(t, a, b + 22 * k); x.fillText(t, a, b + 22 * k); } }
    // lo que queda fuera se pega al borde, para saber hacia dónde ir
    const pin = (p, col, z, shape, far = true) => { let [a, b] = at(p); const dx = a - H, dy = b - H, d = Math.hypot(dx, dy); if (!big && d > lim) { if (!far) return; a = H + dx / d * lim; b = H + dy / d * lim; } x.save(); x.translate(a, b); if (shape === 'v') { x.fillStyle = col; x.globalAlpha = 0.35 * (1 - pulse); x.beginPath(); x.arc(0, 0, z * (1.2 + pulse * 1.5), 0, 7); x.fill(); x.globalAlpha = 1; } x.fillStyle = col; x.strokeStyle = K; x.lineWidth = 2.5; x.beginPath(); if (shape === 'd') { const w = z * (1 + pulse * 0.2); x.moveTo(0, -w); x.lineTo(w, 0); x.lineTo(0, w); x.lineTo(-w, 0); x.closePath(); } else x.arc(0, 0, z, 0, 7); x.stroke(); x.fill(); if (shape === 'v') { x.fillStyle = '#fff'; x.fillRect(-1.6, -z * 0.62, 3.2, z * 0.72); x.fillRect(-1.6, z * 0.32, 3.2, 3); } x.restore(); };
    const u = big ? 1.35 : 1; for (const p of M.races) pin(p, C, 3.6 * u, 'o', false); for (const p of M.foes) pin(p, R, 3.4 * u, 'o', !M.goal && !M.crime); if (M.goal) pin(M.goal, Y, 7 * u, 'd'); if (M.crime) pin(M.crime, R, 6.5 * u, 'v'); if (M.vil) pin(M.vil, R, 8 * u, 'v');
    const [a, b] = at(me); x.save(); x.translate(a, b); x.rotate(-(G.P.yaw - yaw)); x.beginPath(); x.moveTo(0, -8 * u); x.lineTo(6 * u, 6 * u); x.lineTo(0, 3 * u); x.lineTo(-6 * u, 6 * u); x.closePath(); x.lineWidth = 3; x.strokeStyle = K; x.stroke(); x.fillStyle = '#fff'; x.fill(); x.restore(); x.restore();
  }
}

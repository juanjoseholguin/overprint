// Vecinos de las azoteas: caminan, hablan, se asustan con las peleas y celebran cuando ganas.
import * as T from 'three';
import { spot, ground, blocked, SPOT } from './city.js'; import { load, Char } from './chars.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), any = (l) => l[(Math.random() * l.length) | 0];
const COL = ['#ff7a2e', '#00a8d8', '#e0357f', '#39c98a', '#ffd21f', '#8b5cf0', '#ff5b3a', '#2f6bff'];
// en cada azotea: qué dice cada vecino
const SAY = {
  shop: [['Your aunt still owes me two posters.', 'Tu tía todavía me debe dos afiches.'], ['Is the cape new? It suits you.', '¿La capa es nueva? Te queda bien.']],
  bakery: [['Bread at six, if nobody erases the oven.', 'Pan a las seis, si nadie borra el horno.'], ['I dreamed in white last night. Awful.', 'Anoche soñé en blanco. Horrible.'], ['Try the cheese one.', 'Prueba el de queso.']],
  school: [['My pupils draw you with six arms.', 'Mis alumnos te dibujan con seis brazos.'], ['Homework: one honest mistake per page.', 'Tarea: un error honesto por página.']],
  market: [['Mangoes! Printed today!', '¡Mangos! ¡Impresos hoy!'], ['Two for one. Your ghost pays half.', 'Dos por uno. Tu fantasma paga la mitad.'], ['The big ones are made of my boxes.', 'Los grandes están hechos con mis cajas.']],
  theatre: [['Moiré used to pull rabbits. Then audiences.', 'Moiré sacaba conejos. Después, públicos.'], ['Row three went to the bathroom in 2019.', 'La fila tres fue al baño en 2019.']],
  garage: [['Nice swing. Mind the antennas.', 'Buen balanceo. Ojo con las antenas.'], ['I fix everything except paper.', 'Arreglo todo menos papel.']],
  press: [['Front page! You, upside down.', '¡Primera página! Tú, de cabeza.'], ['Lía has not slept since Tuesday.', 'Lía no duerme desde el martes.']],
  radio: [['You are live on Marea 98.1. Say hi!', 'Estás en vivo en Marea 98.1. ¡Saluda!'], ['This next song goes to our Misprint.', 'La que sigue va para nuestro Misprint.']],
  mill: [['The mill hums at night. Nobody works there.', 'La papelera zumba de noche. Nadie trabaja ahí.'], ['I saw a woman made of blades.', 'Vi a una mujer hecha de cuchillas.']],
  docks: [['The ferry is late. It is always late.', 'El ferry viene tarde. Siempre viene tarde.'], ['Eleven people waited here once.', 'Una vez aquí esperaron once personas.']],
  library: [['Shhh. Punch quietly.', 'Shhh. Pega bajito.'], ['Half the shelves went blank.', 'Medio estante quedó en blanco.']],
  clock: [['Look at the sky. Dots everywhere.', 'Mira el cielo. Puntos por todas partes.'], ['Best view in Puerto Tinta.', 'La mejor vista de Puerto Tinta.'], ['Do the flip! Do the flip!', '¡Haz la voltereta! ¡Haz la voltereta!']],
  hotel: [['Room 12 pays in blank notes.', 'El cuarto 12 paga con billetes en blanco.'], ['Towels are not capes, sir.', 'Las toallas no son capas.']],
  station: [['Next train: whenever.', 'Próximo tren: cuando llegue.'], ['I missed it watching you.', 'Lo perdí por verte.']] };
const FEAR = [['Behind you!', '¡Detrás de ti!'], ['They have no faces!', '¡No tienen cara!'], ['Not my colours!', '¡Mis colores no!'], ['Hit the paper one!', '¡Dale al de papel!']], JOY = [['Misprint! Misprint!', '¡Misprint! ¡Misprint!'], ['Did you see that?', '¿Vieron eso?'], ['You saved the block!', '¡Salvaste la cuadra!'], ['Print more like that one!', '¡Impriman más así!']];
// si Nico los golpea, no se quedan callados
const MAD = [['Hey! I pay taxes!', '¡Oiga! ¡Yo pago impuestos!'], ['Ow! The bad guys are over there!', '¡Ay! ¡Los malos están para allá!'], ['I voted for you as best hero. I want my vote back.', 'Voté por ti como mejor héroe. Devuélveme el voto.'], ['Does your aunt know you do this?', '¿Tu tía sabe que haces esto?'], ['My back! I just had it fixed!', '¡Mi espalda! ¡La acababa de arreglar!'], ['Do I look like I am made of paper?', '¿Me ves cara de papel?'], ['Hit me again and I tell Lía.', 'Pégame otra vez y le cuento a Lía.'], ['That is a one star review for you.', 'Te ganaste una estrella de reseña.'], ['Nice punch. Wrong person!', 'Buen puño. ¡Persona equivocada!'], ['I came up here for fresh air, not this!', '¡Subí a tomar aire, no a esto!'], ['You owe me a sandwich. And a shoulder.', 'Me debes un sánduche. Y un hombro.'], ['Wow, very brave, hitting a baker.', 'Uy, qué valiente, pegarle a un panadero.'], ['Watch the hair!', '¡El peinado no!'], ['Superhero? Super rude!', '¿Superhéroe? ¡Supergrosero!']];
const BACK = [['That is IT. Take this!', '¡Se acabó! ¡Toma!'], ['My turn!', '¡Ahora voy yo!'], ['I also know how to punch!', '¡Yo también sé pegar!']], ALLY = [['I am on your side!', '¡Estoy de tu lado!'], ['Save it for the paper ones!', '¡Guárdalo para los de papel!'], ['Seriously, Nico?', '¿En serio, Nico?']];
export class Life {
  constructor(G, ui, L, max = 7) {
    Object.assign(this, { G, ui, L, max, folk: [], slots: [], joy: 0, was: 0, wait: 0, t: 0, v: V() });
    G.onNeighbour = (c, hv) => this.hit(c, hv); this.b = [0, 1].map(() => { const e = document.createElement('div'); e.className = 'bub'; e.hidden = true; document.querySelector('#hud').append(e); return { e, c: null, t: 0 }; });
  }
  async fill() {
    let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (const n in SAY) SAY[n].forEach((say, i) => { for (let k = 0; k < 30; k++) { const a = i * 2.4 + 0.7 + r() * 1.2 + k * 0.4, R = 6 + r() * 5, p = spot(n, Math.sin(a) * R, Math.cos(a) * R); p.y = ground(p.x, p.z, SPOT[n][2] + 1.5); if (Math.abs(p.y - SPOT[n][2]) > 1 || blocked(p.x, p.z, p.y, 0.6)) continue; const b = a + 0.5, q = spot(n, Math.sin(b) * R, Math.cos(b) * R); q.y = p.y; const walk = r() < 0.6 && !blocked(q.x, q.z, q.y, 0.6) && Math.abs(ground(q.x, q.z, q.y + 1) - p.y) < 0.3; this.slots.push({ n, p, q: walk ? q : null, say, col: COL[(this.slots.length * 3) % 8], v1: r(), v2: r() }); break; } });
    const m = await load('civil'); while (this.folk.length < this.max) { const c = new Char(this.L, m, { id: 0.52 }); c.folk = true; c.pn = 'stand'; c.tt = Math.random() * 9; c.show(false); this.folk.push(c); this.G.civs.push(c); } }
  talk(c, t, d = 3) { let b = this.b.find((q) => q.c === c) || this.b.find((q) => !q.c); if (!b) return; b.c = c; b.t = d; b.e.textContent = this.ui.t(t); b.e.hidden = false; }
  // golpe a un vecino: se queja, y al cuarto se lo devuelve (sin quitar vida)
  hit(c, hv) {
    const G = this.G, P = G.P, a = Math.atan2(c.p.x - P.p.x, c.p.z - P.p.z), top = c.p.clone().add(V(0, 1.3, 0)); for (const b of this.b) if (b.c !== c && !this.b.some((q) => q.c === c)) { b.c = null; break; }
    G.sfx('hit'); G.fx.burst(top, 9, [c.folk ? c.s.col : '#ffd21f', '#fff']); G.fx.word(G.ui.t(any([['OUCH', 'AUCH'], ['HEY!', '¡OIGA!'], ['OOF', 'UF']])), top.clone().add(V(0, 1, 0)), '#ffffff', 0.9); G.stop = 0.04; G.shake = Math.max(G.shake, 0.12); c.u.flash.value = 1;
    if (!c.folk) { this.talk(c, any(ALLY), 2.6); return; }
    c.hits = (c.hits || 0) + 1; c.oof = 0.42; c.mad = 3.4; c.hi = 14; c.kx = Math.sin(a) * (hv ? 7 : 4); c.kz = Math.cos(a) * (hv ? 7 : 4);
    if (c.hits % 4 === 0) { c.back = 0.6; this.talk(c, any(BACK), 2.4); } else { let l; do l = any(MAD); while (l === this.last); this.last = l; this.talk(c, l, 3.4); }
  }
  // devuelve true mientras el vecino sigue molesto
  angry(c, dt, face) {
    const G = this.G, P = G.P; c.u.flash.value *= Math.exp(-dt * 9); if (!(c.mad > 0)) return false; c.mad -= dt;
    if (c.oof > 0) { c.oof -= dt; c.pn = 'hurt'; const x = c.p.x + c.kx * dt, z = c.p.z + c.kz * dt; if (Math.abs(ground(x, z, c.p.y + 0.4, -0.5) - c.p.y) < 0.2 && !blocked(x, z, c.p.y, 0.5)) { c.p.x = x; c.p.z = z; } c.kx *= 1 - Math.min(1, dt * 6); c.kz *= 1 - Math.min(1, dt * 6); return true; }
    face(P.p, 9); if (c.back > 0) { c.back -= dt; c.pn = 'wind'; if (c.back <= 0) { c.slap = 0.4; if (flat(c.p, P.p) < 3.2 && Math.abs(c.p.y - P.p.y) < 1.5 && !P.dead) { const a = Math.atan2(P.p.x - c.p.x, P.p.z - c.p.z); P.v.set(Math.sin(a) * 6, 3, Math.cos(a) * 6); P.on = false; P.pose = 'hurt'; P.pt = 0.3; P.atk = -1; G.sfx('heavy'); G.shake = 0.3; G.fx.word(G.ui.t(['SLAP', 'PLAF']), P.p.clone().add(V(0, 2.3, 0)), '#ffd21f', 1.5); } } return true; }
    if (c.slap > 0) { c.slap -= dt; c.pn = 'strike'; return true; } c.pn = 'aim'; return true;
  }
  // un vecino atrapado en una pelea; vuelve a su color al ganar
  async victim(p) { const c = await this.G.civil(p, { pn: 'cower', white: true }); this.held = c; return c; }
  free(ok) { const c = this.held; if (!c) return; this.held = null; c.white = false; if (ok) { c.pn = 'cheer'; this.G.fx.burst(c.p.clone().add(V(0, 1.2, 0)), 40); this.talk(c, any([['My name is back. Thank you!', 'Recuperé mi nombre. ¡Gracias!'], ['I can see red again!', '¡Veo el rojo otra vez!'], ['I owe you a coffee.', 'Te debo un café.']]), 4); } this.old = { c, t: ok ? 14 : 0 }; }
  drop(c) { this.G.civs = this.G.civs.filter((q) => q !== c); this.b.forEach((b) => { if (b.c === c) b.c = null; }); c.dispose(); }
  step(dt, on) {
    const G = this.G, P = G.P.p; this.t += dt; this.joy = Math.max(0, this.joy - dt); const alive = G.foes.reduce((a, e) => a + (e.hp > 0 && !e.hide), 0); if (this.was > 1 && !alive && on) this.cheer = 1; this.was = alive ? Math.max(this.was, alive) : 0; if (this.cheer) { this.cheer = 0; this.joy = 6; const n = this.folk.filter((c) => c.s && flat(c.p, P) < 30); if (n.length) this.talk(any(n), any(JOY), 3); }
    if (this.held && !G.civs.includes(this.held)) this.held = null; if (this.old && !G.civs.includes(this.old.c)) this.old = null;
    if (this.old && (this.old.t -= dt) <= 0 && flat(this.old.c.p, P) > 14) { this.drop(this.old.c); this.old = null; }
    // los más cercanos ocupan el grupo de personajes
    if ((this.wait -= dt) <= 0) { this.wait = 0.5; const quiet = !on || G.boss?.hp > 0; const near = quiet ? [] : this.slots.filter((s) => !(s.n === this.skip) && flat(s.p, P) < 62).sort((a, b) => flat(a.p, P) - flat(b.p, P)).slice(0, this.max); for (const c of this.folk) if (c.s && !near.includes(c.s)) { c.s = null; c.show(false); } for (const s of near) if (!this.folk.some((c) => c.s === s)) { const c = this.folk.find((q) => !q.s); if (!c) break; c.s = s; c.p.copy(s.p); c.go = 1; c.rest = Math.random() * 4; c.yaw = Math.random() * 6; c.hi = 0; c.mad = c.hits = c.back = c.slap = 0; c.u.flash.value = 0; c.u.tint.value.set(s.col); c.u.v1.value = s.v1; c.u.v2.value = s.v2; c.show(true); } }
    for (const c of this.folk) { const s = c.s; if (!s) continue; c.hi -= dt; const d = c.p.distanceTo(P); let foe = null, fd = 13; for (const e of G.foes) if (e.hp > 0 && !e.hide) { const q = e.p.distanceTo(c.p); if (q < fd) { fd = q; foe = e; } } const face = (p, k = 5) => (c.yaw += wrap(Math.atan2(p.x - c.p.x, p.z - c.p.z) - c.yaw) * Math.min(1, dt * k));
      if (this.angry(c, dt, face)) continue; if (foe) { c.pn = 'cower'; face(foe.p); if (c.hi <= 0 && d < 22) { c.hi = 9 + Math.random() * 8; this.talk(c, any(FEAR), 2.2); } continue; }
      if (this.joy > 0 && d < 34) { c.pn = 'cheer'; face(P); continue; }
      if (d < 7) { face(P); c.pn = c.hi > 21 ? 'cheer' : 'stand'; if (c.hi <= 0) { c.hi = 24; this.talk(c, s.say, 3.6); } continue; }
      if (!s.q) { c.pn = 'stand'; continue; } if (c.rest > 0) { c.rest -= dt; c.pn = 'stand'; continue; }
      const g = c.go ? s.q : s.p; if (flat(g, c.p) < 0.3) { c.go ^= 1; c.rest = 1.5 + Math.random() * 4; continue; } face(g, 7); c.pn = 'stroll'; c.tt += dt * 5; const k = Math.min(1, 1.25 * dt / flat(g, c.p)); c.p.lerp(g, k); }
    for (const b of this.b) { if (!b.c) { b.e.hidden = true; continue; } b.t -= dt; const v = this.v.copy(b.c.p); v.y += 2.15; const d = v.distanceTo(P); v.project(this.L.cam); if (b.t <= 0 || d > 40 || b.c.folk && !b.c.s) { b.c = null; b.e.hidden = true; continue; } b.e.hidden = v.z > 1 || Math.abs(v.x) > 0.95 || !on; b.e.style.transform = `translate(${(v.x * 0.5 + 0.5) * innerWidth}px,${(0.5 - v.y * 0.5) * innerHeight}px)`; }
  }
}

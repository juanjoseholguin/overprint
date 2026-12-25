// En un celular vertical pide girar la pantalla. Mientras el aviso está puesto, `giro.on` es true y el juego espera.
const TX = [['Turn your phone sideways', 'The game needs the wide screen so every button fits.', 'Turn the screen', 'Not turning? Switch off rotation lock on your phone.', 'Play upright anyway'], ['Gira tu celular', 'El juego necesita la pantalla ancha para que quepan todos los botones.', 'Girar la pantalla', '¿No gira? Quita el bloqueo de rotación de tu celular.', 'Jugar en vertical']];
export const giro = { on: false };
export function startGiro({ lang = () => 0, when = () => true, change = () => {}, watch } = {}) {
  if (!matchMedia('(pointer: coarse)').matches && !/[?&]touch/.test(location.search)) return;
  const el = document.createElement('div'); el.id = 'giro'; el.hidden = true; el.setAttribute('role', 'dialog'); el.innerHTML = '<svg viewBox="0 0 120 120" aria-hidden="true"><g><rect x="36" y="12" width="48" height="96" rx="9"/><path d="M54 99h12"/></g></svg><h2></h2><p></p><button class="go"></button><small></small><button class="no"></button>'; document.body.append(el);
  const [h, p, go, sm, no] = ['h2', 'p', '.go', 'small', '.no'].map((q) => el.querySelector(q)); let skip = false;
  const can = !!document.documentElement.requestFullscreen && !!screen.orientation?.lock; go.hidden = !can; sm.hidden = can;
  const check = () => { const on = !skip && innerHeight > innerWidth && innerWidth < 600 && when(); if (on) { const t = TX[lang() ? 1 : 0]; [h, p, go, sm, no].forEach((e, i) => (e.textContent = t[i])); el.setAttribute('aria-label', t[0]); } if (on === giro.on) return; giro.on = on; el.hidden = !on; change(on); };
  // Android entra a pantalla completa y gira solo; si no lo permite, se muestra cómo hacerlo a mano
  go.onclick = async () => { try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { document.fullscreenElement && document.exitFullscreen().catch(() => {}); go.hidden = true; sm.hidden = false; } };
  no.onclick = () => { skip = true; check(); };
  addEventListener('resize', check); new MutationObserver(check).observe(document.body, { attributes: true, attributeFilter: ['class'] }); new MutationObserver(check).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); if (watch) new MutationObserver(check).observe(watch, { childList: true }); check();
}

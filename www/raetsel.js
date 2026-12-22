// Rätsel-Modus: alle farbigen Kugeln in höchstens par + 2 Stößen versenken. Die schwarze muss liegen bleiben.
import { neuesSpiel, starte, schritt, pruefeStoss } from './sim.js';

export function raetselStart(level) {
  const z = neuesSpiel(1);
  z.kugeln.forEach((k) => { k.an = false; });
  for (const [nr, x, y] of level.k) Object.assign(z.kugeln[nr], { x, y, an: true });
  return Object.assign(z, { anstoss: false, hand: 0, dran: 0, stoesse: 0, par: level.par, foul: '' });
}
export const offen = (z) => z.kugeln.reduce((n, k, i) => n + (k.an && i !== 0 && i !== 8 ? 1 : 0), 0);
export const erlaubt = (z) => z.par + 2;
export const sterne = (z) => Math.max(1, Math.min(3, 3 - (z.stoesse - z.par)));

export function raetselAuswerten(z, L) {
  const n = { ...z, kugeln: L.b.map((k) => ({ x: k.x, y: k.y, an: k.an })), stoesse: z.stoesse + 1, nr: z.nr + 1, grund: '' };
  if (L.gefallen.includes(0)) { n.sieger = 1; n.grund = 'Die Weiße ist gefallen'; }
  else if (L.gefallen.includes(8)) { n.sieger = 1; n.grund = 'Die Schwarze muss liegen bleiben'; }
  else if (offen(n) === 0) { n.sieger = 0; n.grund = n.stoesse === 1 ? 'Mit einem Stoß' : `Mit ${n.stoesse} Stößen`; }
  else if (n.stoesse >= erlaubt(n)) { n.sieger = 1; n.grund = 'Keine Stöße mehr übrig'; }
  return n;
}
export function raetselStoss(z, s) {
  const g = pruefeStoss(z, s); if (!g) return null;
  const L = starte(z, g);
  while (!L.fertig) { schritt(L); L.ereignisse.length = 0; }
  return raetselAuswerten(z, L);
}

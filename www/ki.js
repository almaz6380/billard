// Computergegner. Darf Zufall und Winkelfunktionen nutzen, weil nur der fertige Stoß zählt.
import { R, TASCHEN, KOPF_Y, gruppeVon, rest, darfLiegen, pruefeStoss, spieleStoss } from './sim.js';

export const STUFEN = {
  leicht: { fehler: 0.03, proben: 0, suche: 10 },
  mittel: { fehler: 0.011, proben: 5, suche: 40 },
  schwer: { fehler: 0.0025, proben: 14, suche: 90 },
};
const ZIELE = TASCHEN.map((t) => ({
  x: Math.min(0.985, Math.max(0.015, t.x)), y: Math.min(1.985, Math.max(0.015, t.y)), mitte: t.y === 1,
}));

function frei(z, ax, ay, bx, by, ohne) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1e-9;
  return z.kugeln.every((k, i) => {
    if (!k.an || ohne.includes(i)) return true;
    const t = Math.max(0, Math.min(1, ((k.x - ax) * dx + (k.y - ay) * dy) / l2));
    return Math.hypot(k.x - ax - dx * t, k.y - ay - dy * t) > 2 * R * 0.99;
  });
}

function bewerte(z, nach) {
  const ich = z.dran;
  if (nach.sieger === ich) return 1000;
  if (nach.sieger !== null) return -1000;
  if (nach.foul) return -60;
  let p = nach.dran === ich ? 40 : 0;
  const g = nach.gruppen[ich];
  if (g) p += 6 * (rest(nach, g === 'voll' ? 'halb' : 'voll') - rest(nach, g));
  return p;
}

export function kiStoss(z, stufe, rnd = Math.random) {
  const S = STUFEN[stufe], meine = z.gruppen[z.dran], w0 = z.kugeln[0];
  const fertig = (s) => {
    const a = Math.atan2(s.dy, s.dx) + (rnd() + rnd() + rnd() - 1.5) * 1.15 * S.fehler;
    const kraft = s.kraft * (1 + (rnd() - 0.5) * S.fehler * 5);
    return pruefeStoss(z, { ...s, dx: Math.cos(a), dy: Math.sin(a), kraft });
  };
  if (z.anstoss) {
    const x = 0.5 + (rnd() - 0.5) * 0.3;
    return fertig({ x, y: KOPF_Y + 0.02, dx: 0.5 - x, dy: 0.5 - KOPF_Y - 0.02, kraft: 0.95, lauf: 0, seite: 0 });
  }
  const aufAcht = meine && rest(z, meine) === 0;
  const ziele = [];
  for (let i = 1; i < 16; i++) {
    if (z.kugeln[i].an && (aufAcht ? i === 8 : meine ? gruppeVon(i) === meine : i !== 8)) ziele.push(i);
  }
  const kand = [];
  for (const i of ziele) for (const T of ZIELE) {
    const k = z.kugeln[i], d2 = Math.hypot(T.x - k.x, T.y - k.y) || 1e-9;
    const ux = (T.x - k.x) / d2, uy = (T.y - k.y) / d2;
    if (T.mitte && Math.abs(ux) < 0.55) continue;
    if (!frei(z, k.x, k.y, T.x, T.y, [0, i])) continue;
    const gx = k.x - ux * 2 * R, gy = k.y - uy * 2 * R;
    const plaetze = z.hand
      ? [0.16, 0.3, 0.45].map((a) => ({ x: gx - ux * a, y: gy - uy * a })).filter((p) => darfLiegen(z, p.x, p.y))
      : [{ x: w0.x, y: w0.y }];
    for (const p of plaetze) {
      const d1 = Math.hypot(gx - p.x, gy - p.y) || 1e-9;
      const dx = (gx - p.x) / d1, dy = (gy - p.y) / d1, schnitt = dx * ux + dy * uy;
      if (schnitt < 0.22 || !frei(z, p.x, p.y, gx, gy, [0, i])) continue;
      kand.push({
        ...p, dx, dy, lauf: 0, seite: 0, kraft: Math.min(0.9, 0.2 + 0.22 * (d1 + d2 / schnitt)),
        wert: schnitt * 2 - d1 * 0.5 - d2 * 0.8 - (T.mitte ? 0.3 : 0),
      });
    }
  }
  kand.sort((a, b) => b.wert - a.wert);
  if (kand.length && !S.proben) return fertig(kand[0]);
  let best = null, bw = -Infinity;
  const teste = (s) => {
    const g = pruefeStoss(z, s);
    if (!g) return;
    const { nach } = spieleStoss(z, g);
    let w = bewerte(z, nach) + (s.wert || 0);
    if (nach.dran === z.dran && nach.sieger === null && stufe === 'schwer') {
      // gute Lage für den nächsten Stoß: freie Sicht auf eine eigene Kugel
      const W = nach.kugeln[0], g2 = nach.gruppen[z.dran];
      nach.kugeln.forEach((k, i) => {
        if (i && k.an && gruppeVon(i) === g2 && frei(nach, W.x, W.y, k.x, k.y, [0, i])) w += 1.5;
      });
    }
    if (w > bw) { bw = w; best = s; }
  };
  for (const s of kand.slice(0, S.proben)) {
    teste(s);
    if (stufe === 'schwer') { teste({ ...s, lauf: -0.7 }); teste({ ...s, lauf: 0.7 }); }
  }
  if (bw < 30) {
    for (let n = 0; n < S.suche; n++) {
      const a = rnd() * 2 * Math.PI;
      let p = { x: w0.x, y: w0.y };
      if (z.hand) for (let v = 0; v < 20; v++) {
        const q = { x: 0.05 + rnd() * 0.9, y: 0.05 + rnd() * 1.9 };
        if (darfLiegen(z, q.x, q.y)) { p = q; break; }
      }
      teste({ ...p, dx: Math.cos(a), dy: Math.sin(a), kraft: 0.25 + rnd() * 0.55, lauf: 0, seite: 0 });
    }
  }
  return fertig(best || { x: w0.x, y: w0.y, dx: 0, dy: -1, kraft: 0.5, lauf: 0, seite: 0 })
    || pruefeStoss(z, { ...w0, dx: 0, dy: -1, kraft: 0.5, lauf: 0, seite: 0 });
}

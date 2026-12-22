// Erzeugt www/level.js: würfelt Aufstellungen und behält nur, was nachweislich lösbar ist.
// node werkzeug/baue-level.mjs            (rechnet jede Gruppe in einem eigenen Prozess)
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { zufall, R, TASCHEN, starte, schritt } from '../www/sim.js';
import { raetselStart, raetselStoss, offen } from '../www/raetsel.js';

// Anzahl Level, farbige Kugeln, schwarze, Stöße, Anteil der Kugeln nah an einer Tasche, Sicht verstellt
const GRUPPEN = [
  { n: 8, kugeln: 1, schwarz: 0, par: 1, nah: 0.3 },
  { n: 6, kugeln: 2, schwarz: 0, par: 2, nah: 0.4 },
  { n: 6, kugeln: 1, schwarz: 1, par: 1, nah: 0.6, verstellt: true },
  { n: 8, kugeln: 2, par: 1, kette: true },
  { n: 6, kugeln: 3, schwarz: 1, par: 2, nah: 0.7 },
  { n: 6, par: 2, doppelt: true, zeit: 45000 },
];
const SCHRITT = 0.0042, KRAFT = [0.3, 0.55, 0.85], runde = (v, s = 1e4) => Math.round(v * s) / s;
const stoss = (w, kraft) => ({ dx: runde(Math.cos(w), 1e5), dy: runde(Math.sin(w), 1e5), kraft, lauf: 0, seite: 0 });

function wuerfle(g, r, weisse) {
  const k = [], frei = (x, y, a) => k.every((q) => Math.hypot(q[1] - x, q[2] - y) > a);
  const lege = (nr, nah) => {
    for (let v = 0; v < 200; v++) {
      let x = 0.08 + r() * 0.84, y = 0.08 + r() * 1.84;
      if (nah) {
        const T = TASCHEN[Math.floor(r() * 6)], w = r() * 7, d = 0.09 + r() * 0.09;
        x = T.x + Math.cos(w) * d; y = T.y + Math.sin(w) * d;
        if (x < R + 0.004 || x > 1 - R - 0.004 || y < R + 0.004 || y > 2 - R - 0.004) continue;
      }
      if (frei(x, y, 0.09)) { k.push([nr, runde(x), runde(y)]); return true; }
    }
    return false;
  };
  const w = weisse || [0, runde(0.2 + r() * 0.6), runde(0.9 + r() * 0.9)]; k.push(w);
  for (let i = 1; i <= g.kugeln; i++) if (!lege(i, r() < g.nah)) return null;
  if (g.verstellt) {               // Schwarze genau in den direkten Weg
    const z = k[1], t = 0.4 + r() * 0.25, x = w[1] + (z[1] - w[1]) * t, y = w[2] + (z[2] - w[2]) * t;
    if (Math.hypot(z[1] - w[1], z[2] - w[2]) < 0.45) return null;
    k.push([8, runde(x), runde(y)]);
  } else if (g.schwarz && !lege(8, false)) return null;
  return k;
}
// Alle Richtungen durchspielen, mit gezielt = nur die auf eine farbige Kugel zu
function rundum(z, gezielt) {
  const W = z.kugeln[0], fenster = z.kugeln.flatMap((k, i) => (k.an && i && i !== 8 ? [[Math.atan2(k.y - W.y, k.x - W.x), 2 * R / Math.hypot(k.x - W.x, k.y - W.y)]] : []));
  const passt = (w) => !gezielt || fenster.some(([m, b]) => Math.abs(Math.atan2(Math.sin(w - m), Math.cos(w - m))) < b);
  const treffer = [], zwischen = []; let n = 0;
  for (const kraft of KRAFT) for (let w = 0; w < 6.283; w += SCHRITT) {
    if (!passt(w)) continue;
    const a = raetselStoss(z, stoss(w, kraft)); n++;
    if (a.sieger === 0) treffer.push({ w, kraft });
    else if (a.sieger === null && offen(a) < offen(z)) zwischen.push({ w, kraft, a });
  }
  return { treffer, zwischen, anteil: treffer.length / n };
}
// Verzeiht der Stoß kleine Ungenauigkeiten?
const sicher = (z, t) => [[0, 0], [0.003, 0], [-0.003, 0], [0, 0.03], [0, -0.03]].every(([dw, dk]) => raetselStoss(z, stoss(t.w + dw, runde(t.kraft + dk, 100)))?.sieger === 0);

function pruefe(k, par, r) {
  const z = raetselStart({ k, par }), e = rundum(z, par > 1);
  if (par === 1) {
    const t = e.treffer.find((q) => sicher(z, q));
    return t && { k, par, l: [stoss(t.w, t.kraft)], leicht: e.anteil };
  }
  if (e.treffer.length) return null; // ginge schon mit einem Stoß
  const wahl = e.zwischen.sort((a, b) => offen(a.a) - offen(b.a) || r() - 0.5).slice(0, 6);
  for (const q of wahl) {
    const f = rundum(q.a, true), t = f.treffer.find((x) => sicher(q.a, x));
    if (t && f.treffer.length > 3) return { k, par, l: [stoss(q.w, q.kraft), stoss(t.w, t.kraft)], leicht: f.anteil * e.zwischen.length / 100 };
  }
  return null;
}
// Kette: von einem gelungenen Stoß ausgehen und weitere Kugeln auf den Laufweg der Weißen legen
function kette(g, r, weisse) {
  let k = wuerfle({ kugeln: 1, nah: 0.4 }, r, weisse); if (!k) return null;
  const gute = rundum(raetselStart({ k, par: 1 }), true).treffer.filter((t) => t.kraft > 0.5);
  if (!gute.length) return null;
  const t = gute[Math.floor(r() * gute.length)], s = stoss(t.w, t.kraft);
  for (let nr = 2; nr <= g.kugeln; nr++) {
    const L = starte(raetselStart({ k, par: 1 }), s), weg = [];
    while (!L.fertig) { schritt(L); L.ereignisse.length = 0; if (L.erste !== null && L.schritte % 6 === 0) weg.push({ ...L.b[0] }); }
    let neu = null;
    for (let v = 0; v < 150 && !neu && weg.length; v++) {
      const p = weg[Math.floor(r() * weg.length)], a = Math.hypot(p.vx, p.vy); if (a < 0.25) continue;
      const w = Math.atan2(p.vy, p.vx) + (r() - 0.5) * 1.8, x = runde(p.x + Math.cos(w) * 2 * R), y = runde(p.y + Math.sin(w) * 2 * R);
      if (x < R + 0.004 || x > 1 - R - 0.004 || y < R + 0.004 || y > 2 - R - 0.004 || k.some((q) => Math.hypot(q[1] - x, q[2] - y) < 0.085)) continue;
      const m = [...k, [nr, x, y]];
      if (sicher(raetselStart({ k: m, par: 1 }), t)) neu = m;
    }
    if (!neu) return null; k = neu;
  }
  return { k, par: 1, l: [s], leicht: Math.max(0.0007, rundum(raetselStart({ k, par: 1 }), true).anteil) };
}
// Zwei Doppelstöße hintereinander: der zweite beginnt dort, wo die Weiße nach dem ersten liegt
function doppelt(r) {
  const a = kette({ kugeln: 2 }, r); if (!a) return null;
  const mitte = raetselStoss(raetselStart({ k: a.k.slice(0, 3), par: 1 }), a.l[0]).kugeln[0];
  for (let v = 0; v < 6; v++) {
    const b = kette({ kugeln: 2 }, r, [0, mitte.x, mitte.y]); if (!b) continue;
    const k = [...a.k, ...b.k.slice(1).map(([nr, x, y]) => [nr + 2, x, y])];
    if (k.some((p, i) => k.some((q, j) => j > i && Math.hypot(p[1] - q[1], p[2] - q[2]) < 0.07))) continue;
    const z = raetselStoss(raetselStart({ k, par: 2 }), a.l[0]);
    if (z.sieger === null && offen(z) === 2 && raetselStoss(z, b.l[0]).sieger === 0) return { k, par: 2, l: [a.l[0], b.l[0]], leicht: Math.min(a.leicht, b.leicht) };
  }
  return null;
}
if (process.argv[3] !== undefined) {
  const nr = +process.argv[2], g = GRUPPEN[nr], r = zufall(+process.argv[3]), gut = [], ende = Date.now() + (g.zeit || 25000);
  while (gut.length < g.n * (g.doppelt ? 2 : 3) && Date.now() < ende) {
    const k = g.kette || g.doppelt ? null : wuerfle(g, r), e = g.doppelt ? doppelt(r) : g.kette ? kette(g, r) : k && pruefe(k, g.par, r);
    if (e && e.leicht > 0.0006) gut.push(e);
  }
  gut.sort((a, b) => b.leicht - a.leicht);  // gleichmäßig von leicht nach schwer auswählen
  const aus = gut.length <= g.n ? gut : Array.from({ length: g.n }, (_, i) => gut[Math.round(i * (gut.length - 1) / (g.n - 1))]);
  console.error(`Gruppe ${nr + 1}: ${gut.length} gefunden, Treffer ${aus.map((e) => (e.leicht * 100).toFixed(2) + '%').join(' ')}`);
  console.log(JSON.stringify(aus));
} else {
  // Erst die Gruppen 1 bis 5, dann die seltene Gruppe 6 auf vier Kernen. --letzte erneuert nur Gruppe 6.
  const lauf = (nr, seed) => new Promise((ok, nein) => execFile(process.execPath, [fileURLToPath(import.meta.url), String(nr), String(seed)], (f, o, e) => { process.stderr.write(e); f ? nein(f) : ok(JSON.parse(o)); }));
  const letzte = GRUPPEN.length - 1, davor = GRUPPEN.slice(0, letzte).reduce((n, g) => n + g.n, 0);
  let alle;
  if (process.argv[2] === '--letzte') {
    alle = (await import('../www/level.js')).LEVEL.slice(0, davor).map((L) => ({ ...L, l: L.l.map(([dx, dy, kraft]) => ({ dx, dy, kraft })) }));
  } else alle = (await Promise.all(GRUPPEN.slice(0, letzte).map((_, i) => lauf(i, 4200 + i)))).flat();
  const schwer = (await Promise.all([1, 2, 3, 4].map((n) => lauf(letzte, 9000 + n)))).flat();
  alle.push(...schwer.sort((a, b) => b.leicht - a.leicht).slice(0, GRUPPEN[letzte].n));
  const zeilen = alle.map(({ k, par, l }) => '  ' + JSON.stringify({ k, par, l: l.map((s) => [s.dx, s.dy, s.kraft]) }));
  writeFileSync(new URL('../www/level.js', import.meta.url), `// Erzeugt von werkzeug/baue-level.mjs, nicht von Hand ändern.\n// k: Kugeln [Nummer, x, y], par: nötige Stöße, l: geprüfte Lösung [dx, dy, Kraft]\nexport const LEVEL = [\n${zeilen.join(',\n')},\n];\n`);
  console.error(`${zeilen.length} Level geschrieben`);
}

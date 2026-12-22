// Prüft Physik, Regeln und Computergegner ohne Browser: node tests/sim.test.js
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { neuesSpiel, zufall, pruefeStoss, spieleStoss, starte, schritt, kopie, R } from '../www/sim.js';
import { kiStoss } from '../www/ki.js';

const code = readFileSync(new URL('../www/sim.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
assert.ok(!/Math\.(random|sin|cos|tan|atan2?|hypot|pow|exp)|Date|document|\*\*/.test(code), 'sim.js muss auf allen Geräten gleich rechnen');

const leer = (kugeln, mehr = {}) => {
  const z = neuesSpiel(1);
  z.kugeln.forEach((k, i) => { k.an = false; if (kugeln[i]) Object.assign(k, { x: kugeln[i][0], y: kugeln[i][1], an: true }); });
  return Object.assign(z, { anstoss: false, hand: 0 }, mehr);
};
const st = (z, dx, dy, kraft, lauf = 0) => { const s = pruefeStoss(z, { dx, dy, kraft, lauf, seite: 0 }); assert.ok(s); return spieleStoss(z, s); };

// Wiederholbar, auch nach Übertragung als JSON
{ const z = neuesSpiel(7), s = pruefeStoss(z, { dx: 0.01, dy: -1, kraft: 1, lauf: 0.2, seite: 0.3 });
  assert.equal(JSON.stringify(spieleStoss(z, s).nach), JSON.stringify(spieleStoss(kopie(z), kopie(s)).nach)); }
// Energie wächst nie (ohne Drall), Kugeln bleiben auf dem Tisch
{ const z = neuesSpiel(3), L = starte(z, pruefeStoss(z, { dx: 0.02, dy: -1, kraft: 1, lauf: -0.17, seite: 0 }));
  let e = Infinity;
  while (!L.fertig) { schritt(L); const n = L.b.reduce((s, k) => s + k.vx ** 2 + k.vy ** 2, 0); assert.ok(n <= e + 1e-2, 'Energie'); e = n; }
  for (const k of L.b) if (k.an) assert.ok(k.x >= 0 && k.x <= 1 && k.y >= 0 && k.y <= 2); }
const gruppen = ['voll', 'halb'];
// Gerader Stoß in die obere linke Ecke
{ const z = leer({ 0: [0.5, 0.5], 1: [0.3, 0.3], 2: [0.8, 1.5], 9: [0.2, 1.5], 8: [0.5, 1.8] }, { gruppen });
  const { nach } = st(z, -1, -1, 0.4); assert.equal(nach.kugeln[1].an, false); assert.equal(nach.dran, 0); assert.equal(nach.foul, ''); }
// Rückläufer kommt zurück, Nachläufer läuft weiter
{ const z = leer({ 0: [0.5, 1.5], 1: [0.5, 1.2], 9: [0.1, 1.7], 8: [0.9, 1.7] }, { gruppen });
  assert.ok(st(z, 0, -1, 0.35, -1).nach.kugeln[0].y > 1.3); assert.ok(st(z, 0, -1, 0.35, 1).nach.kugeln[0].y < 1.15); }
// Fouls: nichts getroffen, falsche Gruppe, Weiße versenkt
{ const z = leer({ 0: [0.5, 1.5], 1: [0.2, 0.4], 9: [0.5, 1.2], 8: [0.9, 0.7] }, { gruppen });
  let n = st(z, 1, 0, 0.1).nach; assert.equal(n.foul, 'Keine Kugel getroffen'); assert.equal(n.hand, 1); assert.equal(n.dran, 1);
  assert.equal(st(z, 0, -1, 0.4).nach.foul, 'Falsche Kugel zuerst getroffen');
  const w = leer({ 0: [0.2, 0.2], 1: [0.5, 1], 9: [0.8, 1], 8: [0.5, 1.5] }, { gruppen });
  n = st(w, -1, -1, 0.3).nach; assert.equal(n.foul, 'Weiße versenkt'); assert.ok(n.kugeln[0].an); }
// Acht: richtig = Sieg, zu früh = Niederlage
{ const p = { 0: [0.5, 0.5], 8: [0.3, 0.3], 9: [0.2, 1.5] };
  let n = st(leer(p, { gruppen }), -1, -1, 0.35).nach; assert.equal(n.sieger, 0, n.grund);
  n = st(leer({ ...p, 1: [0.8, 1.5] }, { gruppen }), -1, -1, 0.35).nach; assert.equal(n.sieger, 1); }
// Gruppen werden beim ersten Versenken verteilt
{ const n = st(leer({ 0: [0.5, 0.5], 9: [0.3, 0.3], 1: [0.8, 1.5], 8: [0.5, 1.8] }), -1, -1, 0.4).nach; assert.deepEqual(n.gruppen, ['halb', 'voll']); }
// Unsinn aus dem Netz wird abgelehnt
{ const z = neuesSpiel(1);
  for (const s of [null, {}, { dx: 0, dy: 0, kraft: 1, lauf: 0, seite: 0 }, { dx: NaN, dy: 1, kraft: 1, lauf: 0, seite: 0 },
    { dx: 0, dy: 1, kraft: 1, lauf: 0, seite: 0, x: 0.5, y: 0.5 }, { dx: '1', dy: 1, kraft: 1, lauf: 0, seite: 0 }]) assert.equal(pruefeStoss(z, s), null);
  assert.equal(pruefeStoss(z, { dx: 0, dy: -9, kraft: 99, lauf: 9, seite: 0 }).kraft, 1); }
console.log('Physik und Regeln: ok');

// Ganze Partien Computer gegen Computer
let max = 0;
function partie(a, b, seed) {
  const r = zufall(seed); let z = neuesSpiel(seed, seed % 2), n = 0;
  while (z.sieger === null && n < 300) {
    const t = performance.now(), s = kiStoss(z, z.dran ? b : a, r); max = Math.max(max, performance.now() - t);
    assert.ok(s, 'Computer liefert gültigen Stoß');
    z = spieleStoss(z, s).nach; n++;
    for (const k of z.kugeln) assert.ok(!k.an || (k.x >= 0 && k.x <= 1 && k.y >= 0 && k.y <= 2));
  }
  assert.notEqual(z.sieger, null, 'Partie endet');
  return [z.sieger, n];
}
for (const [a, b] of [['mittel', 'leicht'], ['schwer', 'mittel']]) {
  let s = 0, n = 0; const N = 24;
  for (let i = 0; i < N; i++) { const [w, k] = partie(a, b, 100 + i); if (w === 0) s++; n += k; }
  console.log(`${a} gegen ${b}: ${s}/${N} gewonnen, im Schnitt ${(n / N).toFixed(0)} Stöße`);
  assert.ok(s > N / 2, `${a} muss stärker sein als ${b}`);
}
console.log(`längste Denkzeit ${max.toFixed(0)} ms`);

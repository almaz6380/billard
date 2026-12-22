// Spielt zu jedem Level die gespeicherte Lösung durch: node tests/raetsel.test.js
import assert from 'node:assert/strict';
import { LEVEL } from '../www/level.js';
import { raetselStart, raetselStoss, sterne, offen } from '../www/raetsel.js';
import { darfLiegen } from '../www/sim.js';

assert.equal(LEVEL.length, 40);
LEVEL.forEach((L, n) => {
  let z = raetselStart(L); assert.ok(offen(z) > 0);
  assert.ok(darfLiegen(z, z.kugeln[0].x, z.kugeln[0].y), `Level ${n + 1}: Weiße liegt frei`);
  for (const [dx, dy, kraft] of L.l) { assert.equal(z.sieger, null); z = raetselStoss(z, { dx, dy, kraft, lauf: 0, seite: 0 }); }
  assert.equal(z.sieger, 0, `Level ${n + 1} lösbar`); assert.equal(sterne(z), 3);
});
let z = raetselStart(LEVEL[0]);    // danebenstoßen verliert nach par + 2 Versuchen
const [dx, dy] = LEVEL[0].l[0];
while (z.sieger === null) z = raetselStoss(z, { dx: -dx, dy: -dy, kraft: 0.02, lauf: 0, seite: 0 });
assert.equal(z.sieger, 1); assert.equal(z.stoesse, LEVEL[0].par + 2);
console.log('Alle 40 Level nachweislich lösbar');

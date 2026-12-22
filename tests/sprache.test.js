// Prüft alle Übersetzungen: node tests/sprache.test.js
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TEXTE, SCHLUESSEL, NAMEN, waehle } from '../www/texte.js';
assert.equal(Object.keys(NAMEN).length, 18); assert.deepEqual(Object.keys(NAMEN).sort(), Object.keys(TEXTE).sort());
const platz = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
for (const [s, t] of Object.entries(TEXTE)) {
  assert.equal(t.anzahl, SCHLUESSEL.length, `${s}: Anzahl der Texte`);
  for (const k of SCHLUESSEL) { assert.ok(t[k]?.trim(), `${s}.${k} fehlt`); assert.equal(platz(t[k]), platz(TEXTE.en[k]), `${s}.${k}: Platzhalter`); }
}
for (const [a, b] of [['de-AT', 'de'], ['es-MX', 'es-MX'], ['es-419', 'es-MX'], ['es-ES', 'es'], ['zh-TW', 'zh-Hant'], ['zh-CN', 'zh-Hans'], ['pt-PT', 'pt-BR'], ['ar-SA', 'ar'], ['sv-SE', 'en']]) assert.equal(waehle([a]), b);
assert.equal(waehle(['sv', 'ja-JP']), 'ja');
const w = ['index.html', 'spiel.js'].map((f) => readFileSync(new URL('../www/' + f, import.meta.url), 'utf8')).join('');
for (const m of w.matchAll(/(?:data-t="|\bt\(')(\w+)["']/g)) assert.ok(SCHLUESSEL.includes(m[1]), 'unbekannter Text ' + m[1]);
console.log(`18 Sprachen vollständig (${SCHLUESSEL.length} Texte)`);

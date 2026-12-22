// Zwei Spieler gegen den echten Server: erst `npm start`, dann node tests/online.test.js [Adresse]
import assert from 'node:assert/strict';
import { spieleStoss, zufall } from '../www/sim.js';
import { kiStoss } from '../www/ki.js';
const A = process.argv[2] || 'http://localhost:8787';

function spieler(code, id, name) {
  const ws = new WebSocket(A.replace('http', 'ws') + '/api/raum/' + code), post = [], wartet = [];
  ws.onmessage = (e) => { const m = JSON.parse(e.data); const i = wartet.findIndex((w) => w.f(m)); if (i >= 0) wartet.splice(i, 1)[0].ok(m); else post.push(m); };
  const s = {
    ws, zu: new Promise((ok) => { ws.onclose = (e) => ok(e.code); }), schicke: (m) => ws.send(JSON.stringify(m)),
    warte: (f) => new Promise((ok, nein) => {
      const i = post.findIndex(f); if (i >= 0) return ok(post.splice(i, 1)[0]);
      const t = setTimeout(() => nein(new Error('Zeit um: ' + f)), 8000); wartet.push({ f, ok: (m) => { clearTimeout(t); ok(m); } });
    }),
  };
  return new Promise((ok) => { ws.onopen = () => { if (id) s.schicke({ t: 'hallo', id, name }); ok(s); }; });
}
const { code } = await (await fetch(A + '/api/neu', { method: 'POST' })).json();
assert.match(code, /^[A-Z2-9]{6}$/);
const idA = 'a'.repeat(32), idB = 'b'.repeat(32);
let a = await spieler(code, idA, 'Anna<b>'); assert.equal((await a.warte((m) => m.t === 'stand')).z, null);
const b = await spieler(code, idB, 'Ben');
let st = await a.warte((m) => m.t === 'stand' && m.z); await b.warte((m) => m.t === 'stand' && m.z);
assert.deepEqual(st.namen, ['Annab', 'Ben']);
const c = await spieler(code, 'c'.repeat(32), 'Dritter'); assert.equal(await c.zu, 4003);
const leer = await spieler('ZZZZZZ', idA, 'x'); assert.equal(await leer.zu, 4004);

let z = st.z; const S = [a, b], r = zufall(5);
// Falscher Spieler und ungültiger Stoß ändern nichts
S[1 - z.dran].schicke({ t: 'stoss', nr: 0, dx: 0, dy: -1, kraft: 1, lauf: 0, seite: 0 });
assert.equal((await S[1 - z.dran].warte((m) => m.t === 'stand')).z.nr, 0);
S[z.dran].schicke({ t: 'stoss', nr: 0, dx: 0, dy: -1, kraft: 'viel', lauf: 0, seite: 0 });
assert.equal((await S[z.dran].warte((m) => m.t === 'stand')).z.nr, 0);
S[z.dran].schicke({ t: 'ziel', dx: 1, dy: 0, x: 0.5, y: 1.5 }); assert.equal((await S[1 - z.dran].warte((m) => m.t === 'ziel')).dx, 1);

let n = 0;
while (z.sieger === null && n < 200) {
  S[z.dran].schicke({ t: 'stoss', nr: z.nr, ...kiStoss(z, 'mittel', r) });
  const [x, y] = await Promise.all(S.map((s) => s.warte((m) => m.t === 'stoss')));
  assert.deepEqual(x, y); assert.equal(JSON.stringify(spieleStoss(z, x.s).nach), JSON.stringify(x.z), 'Handy und Server rechnen gleich');
  z = x.z; n++;
  if (n === 3) {                   // Verbindung weg und wieder da
    a.ws.close(); assert.equal((await b.warte((m) => m.t === 'da')).da, false);
    a = S[0] = await spieler(code, idA, 'Anna'); assert.deepEqual((await a.warte((m) => m.t === 'stand')).z, z); await b.warte((m) => m.t === 'stand');
  }
}
assert.notEqual(z.sieger, null);
a.schicke({ t: 'revanche' }); assert.deepEqual((await b.warte((m) => m.t === 'stand')).revanche, [true, false]);
b.schicke({ t: 'revanche' }); st = await b.warte((m) => m.t === 'stand' && m.z.nr === 0); assert.equal(st.z.sieger, null);
b.schicke({ t: 'aufgeben' }); assert.equal((await b.warte((m) => m.t === 'stand' && m.z.sieger !== null)).z.sieger, 0);
a.ws.close(); b.ws.close();
console.log(`Online: ok (${n} Stöße, Abbruch, Revanche, Aufgeben)`);

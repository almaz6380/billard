// Spielt im simulierten Handy: erst `npm start`, dann node tests/ui.test.js [Adresse]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const A = process.argv[2] || 'http://localhost:8787', B = fileURLToPath(new URL('./bilder/', import.meta.url));
mkdirSync(B, { recursive: true });
const br = await chromium.launch(), fehler = [];
async function handy(geraet, url = A, locale = 'en-US') {
  const x = await br.newContext({ ...devices[geraet], locale }), s = await x.newPage();
  s.on('pageerror', (e) => fehler.push(geraet + ': ' + e.message)); s.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
  await s.goto(url); await s.waitForFunction(() => window.__billard); return s;
}
const stoss = async (s, anteil = 1) => {
  const k = await s.locator('#kraft').boundingBox(), x = k.x + 20, y = k.y + 30;
  await s.mouse.move(x, y); await s.mouse.down(); await s.mouse.move(x, y + Math.min(260, k.height * 0.6) * anteil, { steps: 5 }); return () => s.mouse.up();
};
const frei = (s) => s.waitForFunction(() => window.__billard.frei, null, { timeout: 45000 });

async function computer() {
  const s = await handy('iPhone 13 landscape'); await s.screenshot({ path: B + '1-menue.png' });
  await s.click('[data-ki=schwer]'); await s.waitForTimeout(300); await s.screenshot({ path: B + '2-anstoss.png' });
  // Weiße verschieben, zielen, stoßen
  const t = await s.locator('#tisch').boundingBox(), m = t.height / 1.17, P = (x, y) => [t.x + (2.085 - y) * m, t.y + (x + 0.085) * m];
  await s.mouse.move(...P(0.5, 1.5)); await s.mouse.down(); await s.mouse.move(...P(0.42, 1.6), { steps: 8 }); await s.mouse.up();
  const w = await s.evaluate(() => window.__billard.weisse); assert.ok(Math.abs(w.x - 0.42) < 0.02 && Math.abs(w.y - 1.6) < 0.02, 'Weiße verschoben');
  await s.mouse.click(...P(0.5, 0.5));
  await s.click('#drall'); await s.screenshot({ path: B + '3-drall.png' }); await s.click('#drallok');
  const los = await stoss(s); await s.screenshot({ path: B + '4-zielen.png' }); await los();
  await s.waitForFunction(() => window.__billard.lauf); await s.waitForTimeout(900); await s.screenshot({ path: B + '5-lauf.png' });
  await s.waitForFunction(() => !window.__billard.lauf && window.__billard.z.nr >= 1, null, { timeout: 30000 });
  await frei(s); await s.waitForTimeout(100); await s.screenshot({ path: B + '6-danach.png' });
  const fps = await s.evaluate(() => new Promise((ok) => { let n = 0; const a = performance.now(); (function f() { n++; performance.now() - a < 1000 ? requestAnimationFrame(f) : ok(n); })(); }));
  // Partie-Ende
  await s.evaluate(() => { const z = structuredClone(window.__billard.z); z.kugeln.forEach((k, i) => { k.an = i === 0 || i === 8 || i === 9; }); Object.assign(z.kugeln[0], { x: 0.5, y: 0.5 }); Object.assign(z.kugeln[8], { x: 0.3, y: 0.3 }); Object.assign(z.kugeln[9], { x: 0.8, y: 1.5 }); Object.assign(z, { dran: 0, gruppen: ['voll', 'halb'], hand: 0, anstoss: false, foul: '' }); window.__billard.setze(z); window.__billard.ziele({ dx: -Math.SQRT1_2, dy: -Math.SQRT1_2 }); });
  await (await stoss(s, 0.4))(); await s.waitForSelector('#ende:not([hidden])', { timeout: 20000 });
  assert.equal(await s.textContent('#ende h1'), 'You win!'); await s.screenshot({ path: B + '7-ende.png' });
  console.log('Gegen Computer: ok, Bilder je Sekunde:', fps);
}
async function hoch() {            // Hochformat und Drehen mitten im Spiel
  const s = await handy('iPhone 13'); await s.click('[data-ki=leicht]'); await s.waitForTimeout(300); await s.screenshot({ path: B + '11-hoch.png' });
  const m = async () => { const t = await s.locator('#tisch').boundingBox(); return t.width > t.height; };
  assert.equal(await m(), false); await s.setViewportSize({ width: 750, height: 342 }); await s.waitForTimeout(200); assert.equal(await m(), true);
  console.log('Drehen: ok');
}
async function raetsel() {
  const s = await handy('iPhone 13 landscape'); await s.click('#raetsel'); await s.screenshot({ path: B + '12-level.png' });
  assert.equal(await s.locator('#levelliste button').count(), 40); assert.equal(await s.locator('#levelliste button:enabled').count(), 3);
  await s.click('#levelliste button >> nth=0'); await s.click('#tipp'); await s.screenshot({ path: B + '13-tipp.png' });
  const k = await s.evaluate(async () => (await import('./level.js')).LEVEL[0].l[0][2]);
  await (await stoss(s, k))(); await s.waitForSelector('#ende:not([hidden])', { timeout: 20000 });
  assert.equal(await s.textContent('#ende h1'), 'Solved!'); assert.equal(await s.textContent('#ende p'), '★★★'); await s.screenshot({ path: B + '14-geschafft.png' });
  await s.click('#nochmal'); assert.equal(await s.textContent('#sp0 b'), 'Level 2'); await s.click('#zurueck');
  assert.equal(await s.locator('#levelliste button:enabled').count(), 4); await s.reload(); await s.click('#raetsel');
  assert.match(await s.textContent('#levelliste button >> nth=0'), /★★★/);
  // Danach muss das normale Spiel wieder normal aussehen
  await s.click('#levelzurueck'); await s.click('#zuzweit'); assert.equal(await s.locator('#tipp').isVisible(), false); assert.equal(await s.textContent('#sp1 b'), 'Player 2');
  console.log('Rätsel: ok');
}
async function app() {             // Store-App mit nachgestellter Werbung: Reihenfolge, Regeln, Kauf
  const x = await br.newContext({ ...devices['iPhone 13 landscape'], viewport: { width: 844, height: 390 }, locale: 'de-DE' }), s = await x.newPage();
  s.on('pageerror', (e) => fehler.push('App: ' + e.message));
  await x.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true }; window.ruf = []; localStorage.setItem('bi_starts', '3'); });
  await s.route('**/lib/capacitor-core.js', (r) => r.fulfill({ contentType: 'text/javascript', body: `
    const h = {}, los = (n, d) => setTimeout(() => (h[n] || []).forEach((f) => f(d)), 60); let att = 'notDetermined', besitz = localStorage.besitz === '1';
    const tun = { trackingAuthorizationStatus: () => ({ status: att }), requestTrackingAuthorization: () => { att = 'denied'; },
      requestConsentInfo: () => ({ status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false }), showConsentForm: () => ({ status: 'OBTAINED', canRequestAds: true, privacyOptionsRequirementStatus: 'REQUIRED' }),
      showAppOpen: () => los('appOpenAdClosed'), showInterstitial: () => los('interstitialAdDismissed'), showBanner: () => los('bannerAdSizeChanged', { height: 50 }),
      showRewardVideoAd: () => { los('onRewardedVideoAdReward'); los('onRewardedVideoAdDismissed'); }, getProduct: () => ({ product: { priceString: '3,99 €' } }),
      purchaseProduct: () => { besitz = true; localStorage.besitz = '1'; }, getPurchases: () => ({ purchases: besitz ? [{ productIdentifier: 'at.gallab.billard.removeads' }] : [] }) };
    export const Capacitor = { getPlatform: () => 'ios' };
    export const registerPlugin = () => new Proxy({}, { get: (_, n) => async (a, b) => { if (n === 'addListener') { (h[a] ||= []).push(b); return; } window.ruf.push([n, a]); return tun[n]?.(a); } });` }));
  await s.goto(A); await s.waitForFunction(() => window.ruf.some(([n]) => n === 'prepareInterstitial'));
  const ruf = async () => (await s.evaluate(() => window.ruf.map(([n]) => n))), pos = (l, n) => { assert.ok(l.includes(n), n); return l.indexOf(n); };
  let l = await ruf(); const folge = ['requestTrackingAuthorization', 'requestConsentInfo', 'showConsentForm', 'initialize', 'loadAppOpen', 'showAppOpen', 'showBanner'].map((n) => pos(l, n));
  assert.deepEqual(folge, [...folge].sort((a, b) => a - b), 'erst Apple, dann Einwilligung, dann Werbung');
  assert.equal(await s.evaluate(() => window.ruf.find(([n]) => n === 'showBanner')[1].npa), true, 'nach Ablehnung nur nicht-personalisiert');
  assert.match(await s.evaluate(() => window.ruf.find(([n]) => n === 'showBanner')[1].adId), /3940256099942544/, 'Test-Werbeblock');
  await s.waitForTimeout(150); await s.screenshot({ path: B + '15-app-menue.png' });
  const passt = await s.evaluate(() => { const k = document.querySelector('#menue .karte').getBoundingClientRect(); return k.top >= 0 && k.bottom <= innerHeight - 50; }); assert.ok(passt, 'Menü passt über den Banner');
  await s.click('#raetsel'); await s.click('#levelliste button >> nth=0'); assert.ok((await ruf()).includes('removeBanner'), 'kein Banner am Tisch');
  await s.click('#tipp'); await s.click('#videoja'); await s.waitForFunction(() => /%/.test(document.querySelector('#hinweis').textContent)); // Tipp nach Video
  await s.click('#zurueck'); await s.click('#levelzurueck'); await s.click('#ohnewerbung'); await s.waitForSelector('#ohnewerbung', { state: 'hidden' });
  await s.reload(); await s.waitForFunction(() => window.ruf.some(([n]) => n === 'initialize')); await s.waitForTimeout(300);
  l = await ruf(); assert.ok(!l.includes('showBanner') && !l.includes('showAppOpen') && !l.includes('prepareInterstitial'), 'nach dem Kauf keine Werbung');
  console.log('Store-App: ok');
}
async function sprachen() {        // jede Sprache: nichts darf aus Knöpfen oder dem Menü ragen
  const s = await handy('iPhone SE landscape', A, 'de-AT'); assert.equal(await s.textContent('#raetsel'), 'Billard-Rätsel');
  const zuGross = () => s.evaluate(() => [...document.querySelectorAll('button,h1,h2,.karte')].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map((e) => e.id + ' ' + e.textContent.slice(0, 40)));
  for (const l of await s.evaluate(() => [...document.querySelectorAll('#sprachwahl option')].map((o) => o.value))) {
    await s.selectOption('#sprachwahl', l); assert.deepEqual(await zuGross(), [], l);
    if (['ar', 'ru', 'ja', 'fr'].includes(l)) await s.screenshot({ path: B + `s-${l}.png` });
    await s.click('#online'); assert.deepEqual(await zuGross(), [], l); await s.click('#netzzurueck');
    await s.click('[data-ki=mittel]'); if (['ar', 'pl'].includes(l)) await s.screenshot({ path: B + `s-${l}-spiel.png` });
    await s.click('#zurueck'); assert.deepEqual(await zuGross(), [], l); await s.click('#gehen');
  }
  await s.reload(); assert.equal(await s.inputValue('#sprachwahl'), 'zh-Hant'); console.log('Sprachen: ok');
}
async function online() {
  const a = await handy('iPhone SE landscape'); await a.click('#online'); await a.fill('#name', 'Anna'); await a.click('#erstellen');
  await a.waitForSelector('#warten:not([hidden])'); const code = await a.textContent('#raumcode'); await a.screenshot({ path: B + '8-einladen.png' });
  const b = await handy('Pixel 7 landscape', A + '/?raum=' + code); await b.screenshot({ path: B + '8b-beitreten.png' }); await b.fill('#name', 'Ben'); await b.click('#beitreten');
  await a.waitForSelector('#menue', { state: 'hidden' }); await b.waitForSelector('#menue', { state: 'hidden' });
  const [am, zu] = (await a.evaluate(() => window.__billard.frei)) ? [a, b] : [b, a];
  assert.equal(await zu.evaluate(() => window.__billard.frei), false);
  await (await stoss(am))(); await zu.waitForFunction(() => window.__billard.lauf, null, { timeout: 5000 });
  await Promise.all([a, b].map((s) => s.waitForFunction(() => !window.__billard.lauf && window.__billard.z.nr === 1, null, { timeout: 30000 })));
  const [x, y] = await Promise.all([a, b].map((s) => s.evaluate(() => JSON.stringify(window.__billard.z)))); assert.equal(x, y);
  await b.reload(); await b.waitForFunction(() => window.__billard?.z.nr === 1, null, { timeout: 8000 }); // Neuladen: Spiel geht weiter
  await Promise.all([a.screenshot({ path: B + '9-online-se.png' }), b.screenshot({ path: B + '10-online-pixel.png' })]);
  await b.click('#zurueck'); await b.click('#gehen'); await a.waitForSelector('#ende:not([hidden])'); assert.equal(await a.textContent('#ende h1'), 'You win!');
  console.log('Online im Handy: ok');
}
try { await Promise.all([computer(), online(), hoch(), raetsel(), sprachen(), app()]); assert.deepEqual(fehler, []); } finally { if (fehler.length) console.log(fehler); await br.close(); }

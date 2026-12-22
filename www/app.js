// Alles, was nur in der Store-App läuft: Werbung und Kauf. Im Browser tut diese Datei nichts.
// Feste Reihenfolge: 1. Apple-Abfrage (ATT), 2. Einwilligung (UMP), 3. erst dann AdMob.
import { IDS, TEST } from './werbe-ids.js';
import { KAUF_ID } from './konfig.js';

export const nativ = !!window.Capacitor?.isNativePlatform?.();
const MIN = 60000;
let AdMob, Kauf, ids, npa = true, bereit = false, frei = false, imMenue = true, banner = 'aus';
let runden = 0, zuletzt = 0, zwischenDa = false, lager, melde = () => {};

const wartet = [];                 // wartet auf eines von mehreren Ereignissen, höchstens ms
const auf = (namen, ms) => new Promise((ok) => { const e = { namen, ok }; wartet.push(e); setTimeout(() => ende(e, 'zeit'), ms); });
function ende(e, name) { const i = wartet.indexOf(e); if (i >= 0) { wartet.splice(i, 1); e.ok(name); } }
const passiert = (name) => { for (const e of [...wartet]) if (e.namen.includes(name)) ende(e, name); };

export async function startApp(l, optionen) {
  lager = l; melde = optionen.melde; frei = lager.lies('frei') === '1'; melde({ frei });
  if (!nativ) return;
  const { registerPlugin, Capacitor } = await import('./lib/capacitor-core.js');
  AdMob = registerPlugin('AdMob'); Kauf = registerPlugin('NativePurchases');
  const os = Capacitor.getPlatform(); ids = IDS[os];
  registerPlugin('App').addListener('backButton', optionen.zurueck);
  pruefeKauf(os).catch(() => {}); preis();
  try { await werbungAn(os); } catch (e) { console.warn('Werbung nicht verfügbar', e?.message); }
}

async function werbungAn(os) {
  if (os === 'ios') {
    await new Promise((ok) => setTimeout(ok, 700)); // Apple zeigt die Abfrage nur in der aktiven App
    let { status } = await AdMob.trackingAuthorizationStatus();
    if (status === 'notDetermined') { await AdMob.requestTrackingAuthorization(); ({ status } = await AdMob.trackingAuthorizationStatus()); }
    npa = status !== 'authorized';
  } else npa = false;              // Android: die Einwilligung (UMP) regelt es
  let info = await AdMob.requestConsentInfo();
  if (info.status === 'REQUIRED' && info.isConsentFormAvailable) info = await AdMob.showConsentForm();
  melde({ datenschutz: info.privacyOptionsRequirementStatus === 'REQUIRED' });
  if (!info.canRequestAds) return;
  await AdMob.initialize({ initializeForTesting: TEST, maxAdContentRating: 'General' });
  for (const n of ['appOpenAdClosed', 'appOpenAdFailedToShow', 'interstitialAdDismissed', 'interstitialAdFailedToShow',
    'onRewardedVideoAdDismissed', 'onRewardedVideoAdFailedToShow', 'onRewardedVideoAdReward']) await AdMob.addListener(n, () => passiert(n));
  await AdMob.addListener('bannerAdSizeChanged', (g) => document.documentElement.style.setProperty('--banner', (banner === 'an' ? g.height || 0 : 0) + 'px'));
  bereit = true; zuletzt = Date.now();
  await startWerbung(); zeigBanner(); ladeZwischen();
}

async function startWerbung() {    // erst ab dem 4. Start und höchstens alle 4 Stunden, nie über einem laufenden Spiel
  const n = (+lager.lies('starts') || 0) + 1; lager.schreib('starts', n);
  if (frei || n < 4 || Date.now() - (+lager.lies('startwerbung') || 0) < 240 * MIN) return;
  const da = await Promise.race([AdMob.loadAppOpen({ adId: ids.start }).then(() => true, () => false), new Promise((ok) => setTimeout(ok, 5000, false))]);
  if (!da || !imMenue || frei) return;
  lager.schreib('startwerbung', Date.now());
  const zu = auf(['appOpenAdClosed', 'appOpenAdFailedToShow'], 60000);
  try { await AdMob.showAppOpen(); await zu; } catch { /* dann eben ohne */ }
  zuletzt = Date.now();
}

export function menueSichtbar(ja) { imMenue = ja; zeigBanner(); }
async function zeigBanner() {      // nur im Menü, nie am Tisch
  if (!bereit) return;
  const soll = imMenue && !frei;
  if (soll === (banner === 'an')) return;
  banner = soll ? 'an' : 'aus';
  if (!soll) document.documentElement.style.setProperty('--banner', '0px');
  try {
    if (soll) await AdMob.showBanner({ adId: ids.banner, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0, npa, isTesting: TEST });
    else await AdMob.removeBanner();
  } catch { /* ohne Banner */ }
}

async function ladeZwischen() {
  if (!bereit || frei) return;
  try { await AdMob.prepareInterstitial({ adId: ids.zwischen, npa, isTesting: TEST }); zwischenDa = true; } catch { zwischenDa = false; }
}
// Nach einer beendeten Runde: jede dritte, höchstens alle zwei Minuten
export async function rundeZuEnde() {
  if (!bereit || frei) return;
  runden++;
  if (runden < 3 || Date.now() - zuletzt < 2 * MIN) return;
  if (!zwischenDa) { ladeZwischen(); return; }
  runden = 0; zwischenDa = false;
  const zu = auf(['interstitialAdDismissed', 'interstitialAdFailedToShow'], 60000);
  try { await AdMob.showInterstitial(); await zu; } catch { /* weiter ohne */ }
  zuletzt = Date.now(); ladeZwischen();
}
// Freiwilliges Video. true = Belohnung geben (auch wenn gerade keine Werbung da ist)
export async function video() {
  if (!bereit) return true;
  try { await AdMob.prepareRewardVideoAd({ adId: ids.video, npa, isTesting: TEST }); } catch { return true; }
  let verdient = false;
  auf(['onRewardedVideoAdReward'], 120000).then((n) => { if (n !== 'zeit') verdient = true; });
  const zu = auf(['onRewardedVideoAdDismissed', 'onRewardedVideoAdFailedToShow'], 120000);
  try { await AdMob.showRewardVideoAd(); } catch { return true; }
  const wie = await zu; await new Promise((ok) => setTimeout(ok, 150));
  zuletzt = Date.now();
  return verdient || wie === 'onRewardedVideoAdFailedToShow';
}
export const datenschutz = () => AdMob?.showPrivacyOptionsForm().catch(() => {});

// ---------- Kauf „Werbung entfernen“ ----------
function setzeFrei(ja) { frei = ja; lager.schreib('frei', ja ? '1' : '0'); melde({ frei }); zeigBanner(); }
async function pruefeKauf(os) {
  const { purchases } = await Kauf.getPurchases({ productType: 'inapp', ...(os === 'ios' ? { onlyCurrentEntitlements: true } : {}) });
  const da = purchases.some((p) => p.productIdentifier === KAUF_ID && (p.purchaseState === undefined || p.purchaseState === '1'));
  if (da !== frei) setzeFrei(da);
  return da;
}
async function preis() {
  try { const { product } = await Kauf.getProduct({ productIdentifier: KAUF_ID, productType: 'inapp' }); melde({ preis: product.priceString }); } catch { /* Kauf noch nicht freigeschaltet */ }
}
export async function kaufe() {
  const { Capacitor } = await import('./lib/capacitor-core.js');
  try { await Kauf.purchaseProduct({ productIdentifier: KAUF_ID, productType: 'inapp' }); } catch { return pruefeKauf(Capacitor.getPlatform()).catch(() => false); }
  return pruefeKauf(Capacitor.getPlatform()).catch(() => false);
}
export async function stelleHer() {
  const { Capacitor } = await import('./lib/capacitor-core.js');
  try { await Kauf.restorePurchases(); } catch { /* trotzdem nachsehen */ }
  return pruefeKauf(Capacitor.getPlatform()).catch(() => false);
}

import { R, KOPF_Y, TASCHEN, NASEN, gruppeVon, neuesSpiel, darfLiegen, pruefeStoss, starte, schritt, auswerten, rest } from './sim.js';
import { kiStoss } from './ki.js';
import { TEXTE, NAMEN, waehle } from './texte.js';
import { SERVER_APP } from './konfig.js';
import { nativ, startApp, menueSichtbar, rundeZuEnde, video, datenschutz, kaufe, stelleHer } from './app.js';
import { LEVEL } from './level.js';
import { raetselStart, raetselAuswerten, offen, erlaubt, sterne } from './raetsel.js';

const $ = (id) => document.getElementById(id);
const FARBEN = ['#f7f2e6', '#f2b91d', '#1f56c4', '#d92d23', '#6b2c91', '#ee7422', '#157a43', '#8a1c2c', '#17171a'];
const farbe = (n) => FARBEN[n > 8 ? n - 8 : n];
const SERVER = nativ ? SERVER_APP : location.origin;

const lager = {
  lies(k) { try { return localStorage.getItem('bi_' + k); } catch { return null; } },
  schreib(k, v) { try { localStorage.setItem('bi_' + k, v); } catch { /* ohne Speicher spielbar */ } },
};

// ---------- Sprache ----------
let sprache = NAMEN[lager.lies('sprache')] ? lager.lies('sprache') : waehle(navigator.languages || [navigator.language || 'en']);
const t = (k, w = {}) => TEXTE[sprache][k].replace(/\{(\w+)\}/g, (_, n) => w[n] ?? '');
function setzeSprache(s) {
  sprache = s; document.documentElement.lang = s; document.documentElement.dir = s === 'ar' ? 'rtl' : 'ltr'; document.title = t('titel');
  document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll('[data-l]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.l)));
  $('sprachwahl').value = s;
}

let z = neuesSpiel(1), modus = null, stufe = 'mittel', ich = 0, namen = ['', ''], da = [true, true];
let lauf = null, danach = null, rest_t = 0, denkt = false, partie = 0;
let ziel = { dx: 0, dy: -1 }, drall = { x: 0, y: 0 }, kraft = 0, weisse = { ...z.kugeln[0] }, fremd = null, gesendet = false;
let fallend = [];
let level = 0, tipp = null, punkte = [];
try { punkte = JSON.parse(lager.lies('raetsel')) || []; } catch { /* neu anfangen */ }
if (!Array.isArray(punkte)) punkte = [];

// ---------- Ton ----------
let ton = null;
function tonAn() {
  try { ton ||= new (window.AudioContext || window.webkitAudioContext)(); if (ton.state === 'suspended') ton.resume(); } catch { ton = null; }
}
function klick(f, laut, dauer, art = 'triangle') {
  if (!ton || ton.state !== 'running') return;
  const o = ton.createOscillator(), g = ton.createGain(), t = ton.currentTime;
  o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.55, t + dauer);
  g.gain.setValueAtTime(Math.min(0.5, laut), t); g.gain.exponentialRampToValueAtTime(0.0008, t + dauer);
  o.connect(g).connect(ton.destination); o.start(t); o.stop(t + dauer);
}

// ---------- Aufteilung und Tischbild ----------
const cv = $('tisch'), c = cv.getContext('2d');
const RAND = 0.085;
let S = 300, dpr = 1, brett = null, quer = false; // quer: Tisch um 90° gedreht, Weiße links
const px = (v) => (v + RAND) * S;

function groesse() {
  dpr = Math.min(3, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight, kurz = 1 + 2 * RAND, lang = 2 + 2 * RAND;
  quer = W > H; document.body.classList.toggle('quer', quer);
  const kopf = document.querySelector('header'), k = kopf.getBoundingClientRect(), st = getComputedStyle(kopf);
  const li = parseFloat(st.paddingLeft) - 8, re = parseFloat(st.paddingRight) - 8; // Aussparungen (Kamera)
  let w, h, links, top;
  if (quer) {
    const oben = k.bottom + 4, unten = 10;
    S = Math.min((W - li - re - 2 * 54) / lang, (H - oben - unten) / kurz);
    w = S * lang; h = S * kurz; links = li + (W - li - re - w) / 2; top = oben + (H - oben - unten - h) / 2;
    ['drall', 'neustart', 'tipp'].forEach((id, i) => Object.assign($(id).style, { left: links - 47 + 'px', top: top + i * 54 + 'px' }));
    Object.assign($('kraft').style, { left: links + w + 7 + 'px', top: top + 'px', height: h + 'px' });
  } else {
    const oben = k.bottom + 32, unten = 14 + (k.top > 0 ? 20 : 0);
    S = Math.min((W - 62) / kurz, (H - oben - unten) / lang);
    w = S * kurz; h = S * lang; links = Math.max(6, (W - w - 50) / 2); top = oben + (H - oben - unten - h) / 2;
    ['drall', 'neustart', 'tipp'].forEach((id, i) => Object.assign($(id).style, { left: links + w + 7 + 'px', top: top + i * 54 + 'px' }));
    const ab = modus === 'raetsel' ? 162 : 54;
    Object.assign($('kraft').style, { left: links + w + 7 + 'px', top: top + ab + 'px', height: h - ab + 'px' });
  }
  Object.assign(cv.style, { width: w + 'px', height: h + 'px', left: links + 'px', top: top + 'px' });
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  malBrett();
  for (const b of bilder) if (b) { b.neu = true; b.x = null; }
}

function malBrett() {
  brett = document.createElement('canvas'); brett.width = Math.round(S * (1 + 2 * RAND) * dpr); brett.height = Math.round(S * (2 + 2 * RAND) * dpr);
  const g = brett.getContext('2d'); g.scale(dpr, dpr);
  const w = S * (1 + 2 * RAND), h = S * (2 + 2 * RAND);
  const holz = g.createLinearGradient(0, 0, w, 0);
  for (const [p, f] of [[0, '#7a4520'], [0.05, '#5b3216'], [0.5, '#6a3b1b'], [0.95, '#4b2911'], [1, '#381d0b']]) holz.addColorStop(p, f);
  g.fillStyle = holz; g.beginPath(); g.roundRect(0, 0, w, h, S * 0.07); g.fill();
  g.strokeStyle = 'rgba(232,180,85,.35)'; g.lineWidth = 1; g.beginPath(); g.roundRect(3, 3, w - 6, h - 6, S * 0.06); g.stroke();
  const b = 0.032;
  g.fillStyle = '#0d5d5c'; g.fillRect(px(-b), px(-b), S * (1 + 2 * b), S * (2 + 2 * b));
  const tuch = g.createRadialGradient(px(0.5), px(0.8), 0, px(0.5), px(1), S * 1.25);
  tuch.addColorStop(0, '#1b9a94'); tuch.addColorStop(1, '#0f6f6d');
  g.fillStyle = tuch; g.fillRect(px(0), px(0), S, 2 * S);
  g.save(); g.beginPath(); g.rect(px(0), px(0), S, 2 * S); g.clip();
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = S * 0.02; g.filter = 'blur(3px)'; g.strokeRect(px(0), px(0), S, 2 * S); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(px(0), px(KOPF_Y)); g.lineTo(px(1), px(KOPF_Y)); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(px(0.5), px(0.5), 2, 0, 7); g.fill();
  const N = NASEN.map(([x, y]) => [px(x), px(y)]);
  const maul = (a, e, T) => {      // Taschenöffnung mit Tuch auslegen, dann das Loch
    g.fillStyle = '#0f6f6d'; g.beginPath(); g.moveTo(...N[a]); g.lineTo(...N[e]); g.lineTo(px(T.x), px(T.y)); g.fill();
    const d = g.createRadialGradient(px(T.x), px(T.y), 0, px(T.x), px(T.y), T.r * S * 1.08);
    d.addColorStop(0, '#000'); d.addColorStop(0.85, '#050505'); d.addColorStop(1, '#241a12');
    g.fillStyle = d; g.beginPath(); g.arc(px(T.x), px(T.y), T.r * S * 1.08, 0, 7); g.fill();
    g.strokeStyle = '#c9974a'; g.lineWidth = 1.5; g.stroke();
  };
  [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11]].forEach(([a, e], i) => maul(a, e, TASCHEN[i]));
  g.fillStyle = '#f0dcae';
  for (const t of [0.25, 0.5, 0.75]) for (const y of [-0.06, 2.06]) { g.beginPath(); g.arc(px(t), px(y), 2, 0, 7); g.fill(); }
  for (const t of [0.25, 0.5, 0.75, 1.25, 1.5, 1.75]) for (const x of [-0.06, 1.06]) { g.beginPath(); g.arc(px(x), px(t), 2, 0, 7); g.fill(); }
}

// ---------- Kugeln: echte kleine 3D-Kugeln, die beim Laufen rollen ----------
const ZN = 48, ziffern = [];
for (let n = 1; n < 16; n++) {
  const t = document.createElement('canvas'); t.width = t.height = ZN;
  const g = t.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.fillRect(0, 0, ZN, ZN); g.fillStyle = '#000';
  g.font = `700 ${n > 9 ? 27 : 34}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, ZN / 2, ZN / 2 + 2);
  const d = g.getImageData(0, 0, ZN, ZN).data; ziffern[n] = Uint8Array.from({ length: ZN * ZN }, (_, i) => d[i * 4]);
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const bilder = [];
function neueBilder() {
  for (let n = 0; n < 16; n++) {
    const a = (n * 2.4) % 6.28, k = 0.35 + (n % 4) * 0.12, ca = Math.cos(a), sa = Math.sin(a), ck = Math.cos(k), sk = Math.sin(k);
    bilder[n] = { m: [ca, sa, 0, -sa * ck, ca * ck, sk, sa * sk, -ca * sk, ck], neu: true, cv: document.createElement('canvas'), x: null, y: null };
  }
}
function drehe(m, dx, dy) {        // Kugel rollt um (dx,dy): Drehung um die Achse quer dazu
  const d = Math.hypot(dx, dy); if (d < 1e-6) return m;
  const w = d / R, ax = -dy / d, ay = dx / d, co = Math.cos(w), si = Math.sin(w), t = 1 - co;
  const q = [t * ax * ax + co, t * ax * ay, si * ay, t * ax * ay, t * ay * ay + co, -si * ax, -si * ay, si * ax, co], o = [];
  for (let s = 0; s < 3; s++) { // Achsen der Kugel (Zeilen von m) mitdrehen
    const x = m[s * 3], y = m[s * 3 + 1], e = m[s * 3 + 2];
    o.push(q[0] * x + q[1] * y + q[2] * e, q[3] * x + q[4] * y + q[5] * e, q[6] * x + q[7] * y + q[8] * e);
  }
  return o;
}
function malKugel(n) {
  const b = bilder[n], r = R * S * dpr, D = Math.ceil(r * 2) + 2, m = b.m;
  b.cv.width = b.cv.height = D;
  const g = b.cv.getContext('2d'), im = g.createImageData(D, D), d = im.data;
  const F = rgb(farbe(n)), W = [248, 243, 232], zi = ziffern[n], mitte = D / 2;
  for (let j = 0, p = 0; j < D; j++) for (let i = 0; i < D; i++, p += 4) {
    const x = (i + 0.5 - mitte) / r, y = (j + 0.5 - mitte) / r, q = x * x + y * y;
    const kante = (1 - Math.sqrt(q)) * r + 0.5;
    if (kante <= 0) continue;
    const h = Math.sqrt(Math.max(0, 1 - q));
    const u = m[0] * x + m[1] * y + m[2] * h, v = m[3] * x + m[4] * y + m[5] * h, w = m[6] * x + m[7] * y + m[8] * h;
    let f = n === 0 ? W : n > 8 && Math.abs(v) > 0.56 ? W : F, s = 1;
    if (n && Math.abs(w) > 0.87) {
      f = W; const uu = w > 0 ? u : -u;
      s = zi[Math.min(ZN - 1, Math.max(0, ((v / 0.5 + 1) / 2 * ZN) | 0)) * ZN + Math.min(ZN - 1, Math.max(0, ((uu / 0.5 + 1) / 2 * ZN) | 0))] / 255;
    }
    if (n === 0 && w > 0.975) f = [210, 60, 50];
    const l = Math.max(0, -0.42 * x - 0.52 * y + 0.74 * h), glanz = 200 * Math.pow(Math.max(0, -0.34 * x - 0.42 * y + 0.84 * h), 42);
    const e = (0.42 + 0.68 * l) * s;
    d[p] = f[0] * e + glanz; d[p + 1] = f[1] * e + glanz; d[p + 2] = f[2] * e + glanz; d[p + 3] = 255 * Math.min(1, kante);
  }
  g.putImageData(im, 0, 0); b.neu = false;
}
function setzKugel(n, k, gr = 1) {
  const b = bilder[n];
  if (b.x !== null && (b.x !== k.x || b.y !== k.y)) {
    const dx = k.x - b.x, dy = k.y - b.y;
    if (Math.hypot(dx, dy) < 0.3) { b.m = quer ? drehe(b.m, -dy, dx) : drehe(b.m, dx, dy); b.neu = true; }
  }
  b.x = k.x; b.y = k.y;
  if (b.neu) malKugel(n);
  const D = b.cv.width / dpr * gr;
  c.save(); c.translate(px(k.x), px(k.y)); if (quer) c.rotate(-Math.PI / 2); // Licht und Ziffern bleiben aufrecht
  c.drawImage(b.cv, -D / 2, -D / 2, D, D); c.restore();
}

// ---------- Bild ----------
const binDran = () => modus && !lauf && !denkt && !gesendet && z.sieger === null &&
  (modus === 'zwei' || z.dran === ich);

function vorschau(k, d) {          // erste Berührung auf der Ziellinie
  let t = 9, treffer = -1;
  for (let i = 1; i < 16; i++) {
    const q = z.kugeln[i]; if (!q.an) continue;
    const x = q.x - k.x, y = q.y - k.y, l = x * d.dx + y * d.dy, a = x * x + y * y - l * l;
    if (l > 0 && a < 4 * R * R) { const s = l - Math.sqrt(4 * R * R - a); if (s < t) { t = s; treffer = i; } }
  }
  for (const [p, v, max] of [[k.x, d.dx, 1], [k.y, d.dy, 2]]) {
    if (Math.abs(v) > 1e-9) { const s = ((v > 0 ? max - R : R) - p) / v; if (s >= 0 && s < t) { t = s; treffer = -1; } }
  }
  return { x: k.x + d.dx * t, y: k.y + d.dy * t, treffer };
}
const linie = (x1, y1, x2, y2) => { c.beginPath(); c.moveTo(px(x1), px(y1)); c.lineTo(px(x2), px(y2)); c.stroke(); };

function male(zeit) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
  if (quer) c.setTransform(0, dpr, -dpr, 0, S * (2 + 2 * RAND) * dpr, 0); else c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.drawImage(brett, 0, 0, S * (1 + 2 * RAND), S * (2 + 2 * RAND));
  const ks = lauf ? lauf.b : z.kugeln, W = lauf ? ks[0] : fremd && !binDran() && z.hand ? { ...fremd, an: true } : { ...weisse, an: true };
  fallend = fallend.filter((f) => zeit - f.t < 220);
  for (const f of fallend) { const a = (zeit - f.t) / 220; c.globalAlpha = 1 - a; setzKugel(f.nr, { x: f.x + (f.T.x - f.x) * a, y: f.y + (f.T.y - f.y) * a }, 1 - a * 0.4); c.globalAlpha = 1; }
  c.fillStyle = 'rgba(0,0,0,.3)';
  ks.forEach((k, i) => { const q = i ? k : W; if (q.an) { c.beginPath(); c.arc(px(q.x) + R * S * (quer ? 0.3 : 0.22), px(q.y) + R * S * (quer ? -0.22 : 0.3), R * S * 1.02, 0, 7); c.fill(); } });
  if (tipp && binDran()) {         // Lösung gestrichelt zeigen
    const v = vorschau(W, tipp); c.strokeStyle = '#ffd76a'; c.lineWidth = 3; c.setLineDash([7, 6]); linie(W.x, W.y, v.x, v.y); c.setLineDash([]);
  }
  const d = binDran() ? ziel : fremd && !lauf ? fremd : null;
  if (!lauf && d && z.sieger === null && modus) {
    const v = vorschau(W, d);
    c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,.75)'; linie(W.x + d.dx * R, W.y + d.dy * R, v.x, v.y);
    c.beginPath(); c.arc(px(v.x), px(v.y), R * S, 0, 7); c.stroke();
    if (v.treffer > 0) {
      const k = z.kugeln[v.treffer], nx = (k.x - v.x) / (2 * R), ny = (k.y - v.y) / (2 * R), sc = nx * d.dx + ny * d.dy;
      c.strokeStyle = farbe(v.treffer) === '#17171a' ? '#fff' : farbe(v.treffer); c.lineWidth = 2.4;
      linie(k.x, k.y, k.x + nx * (0.05 + 0.2 * sc), k.y + ny * (0.05 + 0.2 * sc));
      const tx = d.dx - nx * sc, ty = d.dy - ny * sc;
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.4; linie(v.x, v.y, v.x + tx * 0.16, v.y + ty * 0.16);
    }
  }
  ks.forEach((k, i) => { const q = i ? k : W; if (q.an) setzKugel(i, q); });
  if (binDran() && z.hand) {
    c.strokeStyle = `rgba(255,255,255,${0.5 + 0.3 * Math.sin(zeit / 250)})`; c.lineWidth = 2; c.setLineDash([5, 5]);
    c.beginPath(); c.arc(px(W.x), px(W.y), R * S * 1.8, 0, 7); c.stroke(); c.setLineDash([]);
  }
  if (!lauf && d && z.sieger === null && modus) malQueue(W, d, binDran() ? kraft : 0);
}
function malQueue(k, d, zug) {
  const a = R * 1.35 + zug * 0.2;
  c.save(); c.translate(px(k.x - d.dx * a), px(k.y - d.dy * a)); c.rotate(Math.atan2(-d.dy, -d.dx));
  const L = S * 1.05, t = S * 0.009, e = S * 0.019;
  const teil = (von, bis, f) => { const b = (x) => t + (e - t) * x; c.fillStyle = f; c.beginPath(); c.moveTo(L * von, -b(von)); c.lineTo(L * bis, -b(bis)); c.lineTo(L * bis, b(bis)); c.lineTo(L * von, b(von)); c.fill(); };
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 5; c.shadowOffsetY = 3;
  teil(0, 1, '#d9a864'); c.shadowColor = 'transparent';
  teil(0, 0.008, '#3b78c2'); teil(0.008, 0.03, '#f4efe2'); teil(0.62, 1, '#2b1610'); teil(0.62, 0.635, '#e8b455'); teil(0.8, 0.81, '#e8b455');
  c.restore();
}

// ---------- Anzeige ----------
function anzeige() {
  for (const p of [0, 1]) {
    const e = $('sp' + p); e.className = 'sp' + (z.dran === p && z.sieger === null ? ' dran' : '') + (da[p] ? '' : ' weg');
    e.querySelector('b').textContent = namen[p]; const s = e.querySelector('span'); s.textContent = '';
    const g = z.gruppen[p];
    if (!da[p]) s.textContent = t('weg');
    else if (!g) s.textContent = t('offen');
    else {
      const l = []; for (let i = 1; i < 16; i++) if (z.kugeln[i].an && gruppeVon(i) === g) l.push(i);
      for (const n of l.length ? l : [8]) { const i = document.createElement('i'); i.style.background = n > 8 ? `linear-gradient(#f7f2e6 24%,${farbe(n)} 24% 76%,#f7f2e6 76%)` : farbe(n); s.append(i); }
    }
  }
  const frei = binDran();
  $('kraft').classList.toggle('aus', !frei); $('drall').classList.toggle('aus', !frei);
  if (modus === 'raetsel') {
    const e = $('sp1'), s = e.querySelector('span'), n = offen(z); s.textContent = '';
    $('sp0').classList.add('dran');
    $('sp0').querySelector('span').textContent = t('kugeln', { n });
    e.querySelector('b').textContent = t('stoesse', { n: erlaubt(z) - z.stoesse });
    s.textContent = `★★★ ${z.par}`;
    $('hinweis').className = '';
    $('hinweis').textContent = lauf ? '' : z.sieger !== null ? t(z.grund) : tipp ? t('tippkraft', { n: Math.round(tipp.kraft * 100) }) : t(z.kugeln[8].an ? 'g_schwarz' : 'allesweg');
    $('tipp').classList.toggle('aus', !frei || z.stoesse > 0); return;
  }
  const h = $('hinweis'); h.className = z.foul && !lauf ? 'foul' : '';
  if (!modus || lauf) h.textContent = '';
  else if (z.sieger !== null) h.textContent = grund();
  else {
    const wer = modus !== 'zwei' && z.dran === ich ? t('duDran') : t('dran', { name: namen[z.dran] });
    const g = z.gruppen[z.dran], was = z.hand && frei ? t('verschieben') : g ? t(rest(z, g) ? g : 'acht') : '';
    h.textContent = [z.foul ? `${t('foul')}: ${t(z.foul)}` : '', z.foul && was && frei ? was : z.foul ? '' : wer, z.foul ? '' : was].filter(Boolean).join(' · ');
  }
}
const grund = () => (z.grund ? t(z.grund, { name: namen[1 - z.sieger] }) : '');
function zeig(id) {
  for (const s of ['start', 'level', 'netz', 'warten']) $(s).hidden = s !== id;
  document.querySelector('#menue .karte').classList.toggle('breit', id === 'level');
  $('menue').hidden = !id; $('extras').hidden = id !== 'start'; menueSichtbar(!!id); if (id) $('meldung').textContent = '';
}

// ---------- Ablauf ----------
function setzeStand(neu) {
  z = neu; lauf = null; danach = null; gesendet = false; fremd = null; kraft = 0; drall = { x: 0, y: 0 }; zeigDrall(); zeigKraft();
  weisse = { x: z.kugeln[0].x, y: z.kugeln[0].y };
  tipp = null;
  if (z.anstoss) ziel = { dx: 0, dy: -1 };
  anzeige();
  if (z.sieger !== null) return ende();
  $('ende').hidden = true;
  if (modus === 'ki' && z.dran === 1) {
    denkt = true; anzeige(); const nr = partie;
    setTimeout(() => {
      if (nr !== partie) return;
      const s = kiStoss(z, stufe); fremd = { dx: ziel.dx, dy: ziel.dy, x: s.x ?? weisse.x, y: s.y ?? weisse.y };
      const von = Math.atan2(ziel.dy, ziel.dx); let w = Math.atan2(s.dy, s.dx) - von; w = Math.atan2(Math.sin(w), Math.cos(w)); const t0 = performance.now();
      (function dreh(t) {          // Queue sichtbar ausrichten, dann stoßen
        if (nr !== partie) return;
        const a = Math.min(1, Math.max(0, (t - t0) / 700)), e = a * a * (3 - 2 * a);
        fremd.dx = Math.cos(von + w * e); fremd.dy = Math.sin(von + w * e);
        if (a < 1) requestAnimationFrame(dreh); else { denkt = false; ziel = { dx: s.dx, dy: s.dy }; stosse(s); }
      })(t0);
    }, 450);
  }
}
function neu(m, n) {
  partie++; modus = m; denkt = false; namen = n; da = [true, true]; neueBilder(); fallend = []; zeig(null);
  $('ende').hidden = true;
  for (const id of ['neustart', 'tipp']) $(id).hidden = m !== 'raetsel';
  groesse();
}
function starteLevel(n) {
  level = n; ich = 0; neu('raetsel', [t('level', { n: n + 1 }), '']);
  const s = raetselStart(LEVEL[n]), k = s.kugeln.find((q, i) => i && i !== 8 && q.an), l = Math.hypot(k.x - s.kugeln[0].x, k.y - s.kugeln[0].y);
  ziel = { dx: (k.x - s.kugeln[0].x) / l, dy: (k.y - s.kugeln[0].y) / l }; setzeStand(s);
}
function zeigLevel() {
  zumMenue(); zeig('level'); const liste = $('levelliste'); liste.textContent = '';
  let auf = 0; while (auf < LEVEL.length && punkte[auf]) auf++;
  LEVEL.forEach((_, n) => {        // immer drei ungelöste Level offen, damit niemand festhängt
    const b = document.createElement('button'), s = document.createElement('small'), p = Math.min(3, punkte[n] | 0);
    s.textContent = p ? '★'.repeat(p) + '☆'.repeat(3 - p) : '\u00a0'; b.append(String(n + 1), s);
    b.setAttribute('aria-label', `${t('level', { n: n + 1 })}${p ? ` ${p}/3` : ''}`);
    b.disabled = !p && n > auf + 2; b.onclick = () => { tonAn(); starteLevel(n); }; liste.append(b);
  });
}
function lokal(m, s) {
  stufe = s || stufe; ich = 0; neu(m, m === 'ki' ? [t('du'), `${t('pc')} · ${t(stufe)}`] : [t('spieler', { n: 1 }), t('spieler', { n: 2 })]);
  setzeStand(neuesSpiel((Math.random() * 2 ** 32) >>> 0, 0));
}
function stosse(s, stand) {
  lauf = starte(z, s); danach = stand || null; rest_t = 0; fremd = null; gesendet = false;
  klick(300, 0.12 + s.kraft * 0.3, 0.07); anzeige();
}
function losgestossen() {
  if (!binDran() || kraft < 0.03) { kraft = 0; return zeigKraft(); }
  const s = pruefeStoss(z, { ...ziel, kraft, lauf: drall.y, seite: drall.x, ...(z.hand ? weisse : {}) });
  kraft = 0; zeigKraft(); if (!s) return;
  if (navigator.vibrate) navigator.vibrate(12);
  if (modus === 'online') { gesendet = true; schicke({ t: 'stoss', nr: z.nr, ...s }); anzeige(); } else stosse(s);
}
function ende() {
  $('zummenue').textContent = t(modus === 'raetsel' ? 'allelevel' : 'menue');
  $('ende').querySelector('p').className = '';
  if (modus === 'raetsel') {
    const gut = z.sieger === 0, s = gut ? sterne(z) : 0, letztes = level === LEVEL.length - 1;
    if (s > (punkte[level] | 0)) { for (let i = 0; i < level; i++) punkte[i] |= 0; punkte[level] = s; lager.schreib('raetsel', JSON.stringify(punkte)); }
    $('ende').querySelector('h1').textContent = t(gut ? 'geschafft' : 'daneben');
    const p = $('ende').querySelector('p'); p.textContent = gut ? '★'.repeat(s) + '☆'.repeat(3 - s) : t(z.grund); if (gut) p.className = 'stern';
    $('nochmal').textContent = t(!gut ? 'nochmal' : letztes ? 'allelevel' : 'naechstes'); $('zummenue').hidden = gut && letztes;
    $('nochmal').disabled = false; $('ende').hidden = false; return;
  }
  $('zummenue').hidden = false;
  const gew = modus === 'zwei' ? t('gewinnt', { name: namen[z.sieger] }) : t(z.sieger === ich ? 'gewonnen' : 'verloren');
  $('ende').querySelector('h1').textContent = gew; $('ende').querySelector('p').textContent = grund();
  $('nochmal').textContent = t(modus === 'online' ? 'revanche' : 'nochmal'); $('nochmal').disabled = false; $('ende').hidden = false; $('frage').hidden = true;
}
function zumMenue() {
  partie++; modus = null; lauf = null; denkt = false; trenne(); $('ende').hidden = true; $('frage').hidden = true;
  if (location.search) history.replaceState(null, '', location.pathname);
  setzeStandLeer(); zeig('start');
}
function setzeStandLeer() { z = neuesSpiel(1); weisse = { ...z.kugeln[0] }; namen = ['', '']; neueBilder(); anzeige(); }

let vorher = 0;
function bild(t) {
  const dt = Math.min(0.05, (t - vorher) / 1000); vorher = t;
  if (lauf) {
    rest_t += dt * 240;
    let fertig = false;
    while (rest_t >= 1 && !fertig) { schritt(lauf); rest_t--; fertig = lauf.fertig; }
    let laut = 0;
    for (const e of lauf.ereignisse) {
      if (e.art === 'tasche') {
        const k = lauf.b[e.nr]; fallend.push({ nr: e.nr, x: k.x, y: k.y, T: TASCHEN[e.tasche], t }); klick(150, 0.4, 0.2, 'sine');
      } else if (e.art === 'kugel') laut = Math.max(laut, e.v); else klick(110, e.v * 0.05, 0.08, 'sine');
    }
    if (laut) klick(1500 + laut * 250, laut * 0.12, 0.045);
    lauf.ereignisse.length = 0;
    if (fertig) setzeStand(danach || (modus === 'raetsel' ? raetselAuswerten : auswerten)(z, lauf));
  }
  male(t); requestAnimationFrame(bild);
}

// ---------- Bedienung ----------
let zug = null;
const punkt = (e) => { const r = cv.getBoundingClientRect(); const a = (e.clientX - r.left) / S - RAND, b = (e.clientY - r.top) / S - RAND; return quer ? { x: b, y: 2 - a } : { x: a, y: b }; };
cv.addEventListener('pointerdown', (e) => {
  tonAn(); if (!binDran() || zug) return;
  const p = punkt(e); cv.setPointerCapture(e.pointerId);
  const nah = Math.hypot(p.x - weisse.x, p.y - weisse.y);
  zug = { id: e.pointerId, art: z.hand && nah < 0.1 ? 'weisse' : 'ziel', p, weit: 0 };
});
cv.addEventListener('pointermove', (e) => {
  if (!zug || zug.id !== e.pointerId || !binDran()) return;
  const p = punkt(e); zug.weit += Math.hypot(p.x - zug.p.x, p.y - zug.p.y);
  if (zug.art === 'weisse') {
    const x = Math.min(1 - R, Math.max(R, weisse.x + p.x - zug.p.x)), y = Math.min(2 - R, Math.max(z.hand === 2 ? KOPF_Y : R, weisse.y + p.y - zug.p.y));
    if (darfLiegen(z, x, y)) { weisse = { x, y }; zug.p = p; }
    else if (darfLiegen(z, p.x, p.y)) { weisse = { x: p.x, y: p.y }; zug.p = p; }
  } else {
    const a = Math.atan2(zug.p.y - weisse.y, zug.p.x - weisse.x), b = Math.atan2(p.y - weisse.y, p.x - weisse.x);
    if (Math.hypot(p.x - weisse.x, p.y - weisse.y) > 0.05) { const w = Math.atan2(ziel.dy, ziel.dx) + Math.atan2(Math.sin(b - a), Math.cos(b - a)); ziel = { dx: Math.cos(w), dy: Math.sin(w) }; }
    zug.p = p;
  }
  zeigZiel();
});
const los = (e) => {
  if (!zug || zug.id !== e.pointerId) return;
  if (zug.art === 'ziel' && zug.weit < 0.02 && binDran()) {   // antippen = dorthin zielen
    const dx = zug.p.x - weisse.x, dy = zug.p.y - weisse.y, l = Math.hypot(dx, dy);
    if (l > R) ziel = { dx: dx / l, dy: dy / l };
  }
  zug = null; zeigZiel(true);
};
cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);

const kr = $('kraft'); let kz = null;
const zeigKraft = () => { kr.firstElementChild.style.clipPath = `inset(0 0 ${100 - kraft * 100}% 0)`; };
kr.addEventListener('pointerdown', (e) => { tonAn(); if (binDran()) { kr.setPointerCapture(e.pointerId); kz = { id: e.pointerId, y: e.clientY }; } });
kr.addEventListener('pointermove', (e) => { if (kz?.id === e.pointerId) { kraft = Math.min(1, Math.max(0, (e.clientY - kz.y) / Math.min(260, kr.clientHeight * 0.6))); zeigKraft(); } });
kr.addEventListener('pointerup', (e) => { if (kz?.id === e.pointerId) { kz = null; losgestossen(); } });
kr.addEventListener('pointercancel', () => { kz = null; kraft = 0; zeigKraft(); });

const gk = $('grossekugel');
function zeigDrall() {
  Object.assign($('drall').firstElementChild.style, { left: 50 + drall.x * 32 + '%', top: 50 - drall.y * 32 + '%' });
  Object.assign(gk.firstElementChild.style, { left: 50 + drall.x * 36 + '%', top: 50 - drall.y * 36 + '%' });
}
const drallSetz = (e) => {
  const r = gk.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width * 0.36), y = -(e.clientY - r.top - r.height / 2) / (r.height * 0.36);
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } drall = { x, y }; zeigDrall();
};
gk.addEventListener('pointerdown', (e) => { gk.setPointerCapture(e.pointerId); drallSetz(e); });
gk.addEventListener('pointermove', (e) => { if (gk.hasPointerCapture(e.pointerId)) drallSetz(e); });
$('drall').onclick = () => { if (binDran()) $('drallfeld').hidden = false; };
$('drallweg').onclick = () => { drall = { x: 0, y: 0 }; zeigDrall(); };
$('drallok').onclick = () => { $('drallfeld').hidden = true; };

// ---------- Online ----------
let ws = null, raum = null, versuch = 0, ping = 0, zuletzt = 0, neuTimer = 0;
const schicke = (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
function meineId() {
  let id = lager.lies('id');
  if (!id) { id = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); lager.schreib('id', id); }
  return id;
}
const kennung = meineId();
function zeigZiel(sofort) {
  if (modus !== 'online') return; const t = performance.now();
  if (!sofort && t - zuletzt < 80) return; zuletzt = t; schicke({ t: 'ziel', ...ziel, ...weisse });
}
function trenne() { raum = null; clearInterval(ping); clearTimeout(neuTimer); const a = ws; ws = null; a?.close(); }
function meinName() { const n = $('name').value.trim(); if (n) lager.schreib('name', n); return n || t('gast'); }

function verbinde(code) {
  raum = code; const s = ws = new WebSocket(SERVER.replace(/^http/, 'ws') + '/api/raum/' + code);
  s.onopen = () => { versuch = 0; schicke({ t: 'hallo', id: kennung, name: meinName() }); clearInterval(ping); ping = setInterval(() => schicke({ t: 'ping' }), 25000); };
  s.onmessage = (e) => { if (ws === s) empfange(JSON.parse(e.data)); };
  s.onclose = (e) => {
    if (ws !== s) return; clearInterval(ping); ws = null;
    if (e.code >= 4000 && e.code < 4100) {
      const text = t(e.code === 4000 ? 'fenster' : e.code === 4003 ? 'raumvoll' : 'keinRaum');
      zumMenue(); zeig('netz'); $('meldung').textContent = text; return;
    }
    if (modus === 'online') { da[ich] = false; anzeige(); } else $('meldung').textContent = t('keineVerb');
    neuTimer = setTimeout(() => raum && verbinde(raum), Math.min(8000, 500 * 2 ** versuch++));
  };
}
function empfange(m) {
  if (m.t === 'da') { da[m.platz] = m.da; anzeige(); }
  else if (m.t === 'ziel') { if (!lauf && z.dran !== ich) fremd = m; }
  else if (m.t === 'stoss') {
    if (lauf) setzeStand(danach || auswerten(z, lauf)); // war noch am Zeigen: sofort aufholen
    ziel = { dx: m.s.dx, dy: m.s.dy }; stosse(m.s, m.z);
  } else if (m.t === 'stand') {
    ich = m.du;
    if (!m.z) { $('raumcode').textContent = raum; zeig('warten'); return; }
    if (modus !== 'online' || m.z.nr < z.nr) neu('online', m.namen);
    namen = m.namen; da = m.da;
    if (lauf && danach && danach.nr === m.z.nr) return anzeige();
    setzeStand(m.z);
    if (m.revanche[ich]) { $('nochmal').disabled = true; $('nochmal').textContent = t('antwort'); }
    else if (m.revanche[1 - ich]) $('ende').querySelector('p').textContent = t('willRevanche', { name: namen[1 - ich] });
  }
}
$('erstellen').onclick = async () => {
  $('erstellen').disabled = true; $('meldung').textContent = '';
  try {
    if (!SERVER) throw 0;
    const a = await fetch(SERVER + '/api/neu', { method: 'POST' }); if (!a.ok) throw 0; verbinde((await a.json()).code);
  } catch { $('meldung').textContent = t('keinServer'); }
  $('erstellen').disabled = false;
};
$('beitreten').onclick = () => {
  const code = $('code').value.trim().toUpperCase();
  if (!/^[A-Z2-9]{6}$/.test(code)) { $('meldung').textContent = t('codeFalsch'); return; }
  if (!SERVER) { $('meldung').textContent = t('keinServer'); return; }
  $('meldung').textContent = ''; verbinde(code);
};
$('teilen').onclick = async () => {
  const url = `${SERVER}/?raum=${raum}`, text = t('einladung', { code: raum });
  try {
    if (navigator.share) await navigator.share({ title: t('titel'), text, url });
    else { await navigator.clipboard.writeText(`${text} ${url}`); $('teilen').textContent = t('kopiert'); setTimeout(() => { $('teilen').textContent = t('teilen'); }, 2000); }
  } catch { /* abgebrochen */ }
};

// ---------- Knöpfe ----------
document.querySelectorAll('[data-ki]').forEach((b) => { b.onclick = () => { tonAn(); lokal('ki', b.dataset.ki); }; });
$('zuzweit').onclick = () => { tonAn(); lokal('zwei'); };
$('online').onclick = () => { tonAn(); zeig('netz'); };
$('netzzurueck').onclick = zumMenue; $('wartenweg').onclick = zumMenue; $('zummenue').onclick = () => (modus === 'raetsel' ? zeigLevel() : zumMenue());
$('raetsel').onclick = () => { tonAn(); zeigLevel(); }; $('levelzurueck').onclick = zumMenue;
$('neustart').onclick = () => starteLevel(level);
const zeigTipp = () => { if (!binDran() || z.stoesse) return; const [dx, dy, k] = LEVEL[level].l[0]; tipp = { dx, dy, kraft: k }; ziel = { dx, dy }; anzeige(); };
$('tipp').onclick = () => { if (!nativ) return zeigTipp(); if (!tipp) $('videofrage').hidden = false; };
$('videonein').onclick = () => { $('videofrage').hidden = true; };
$('videoja').onclick = async () => { $('videofrage').hidden = true; const p = partie; if (await video() && p === partie) zeigTipp(); };
$('nochmal').onclick = async () => {
  if (modus !== 'online') { $('nochmal').disabled = true; const p = partie; await rundeZuEnde(); $('nochmal').disabled = false; if (p !== partie) return; }
  if (modus === 'raetsel') return z.sieger !== 0 ? starteLevel(level) : level === LEVEL.length - 1 ? zeigLevel() : starteLevel(level + 1);
  if (modus === 'online') schicke({ t: 'revanche' }); else lokal(modus); };
$('zurueck').onclick = () => {
  if (modus === 'raetsel') return zeigLevel();
  if (z.sieger !== null) return zumMenue();
  $('frage').querySelector('p').textContent = t(modus === 'online' ? 'freundgewinnt' : 'partieweg'); $('frage').hidden = false;
};
$('bleiben').onclick = () => { $('frage').hidden = true; };
$('gehen').onclick = () => { if (modus === 'online') schicke({ t: 'aufgeben' }); zumMenue(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && raum && !ws) { clearTimeout(neuTimer); verbinde(raum); } });
addEventListener('resize', groesse);

for (const [s, n] of Object.entries(NAMEN)) $('sprachwahl').append(new Option(n, s));
$('sprachwahl').onchange = (e) => { lager.schreib('sprache', e.target.value); setzeSprache(e.target.value); anzeige(); };
setzeSprache(sprache);
$('name').value = lager.lies('name') || '';
neueBilder(); groesse(); setzeStandLeer(); zeigDrall();
const ein = new URLSearchParams(location.search).get('raum');
if (ein) { zeig('netz'); $('code').value = ein.toUpperCase().slice(0, 6); if ($('name').value) $('beitreten').click(); }
requestAnimationFrame(bild);

// ---------- Store-App ----------
const kauf = async (f) => { for (const id of ['ohnewerbung', 'herstellen']) $(id).disabled = true; const ok = await f(); for (const id of ['ohnewerbung', 'herstellen']) $(id).disabled = false; $('meldung').textContent = t(ok ? 'danke' : 'kaufFehler'); };
$('ohnewerbung').onclick = () => kauf(kaufe); $('herstellen').onclick = () => kauf(stelleHer); $('datenschutz').onclick = datenschutz;
startApp(lager, {
  melde(m) {
    if ('frei' in m) for (const id of ['ohnewerbung', 'herstellen']) $(id).hidden = !nativ || m.frei;
    if (m.preis) $('preis').textContent = m.preis;
    if ('datenschutz' in m) $('datenschutz').hidden = !m.datenschutz;
  },
  zurueck() {                      // Zurück-Taste auf Android: oberstes Fenster schließen
    const offen = ['videofrage', 'drallfeld', 'frage'].find((id) => !$(id).hidden);
    if (offen) $(offen).hidden = true; else if (!$('ende').hidden) $('zummenue').click(); else if (modus) $('zurueck').click(); else if ($('start').hidden) zumMenue();
  },
});
window.__billard = { get z() { return z; }, get lauf() { return lauf; }, get frei() { return binDran(); }, get weisse() { return weisse; }, ziele(d) { ziel = d; }, setze: setzeStand };

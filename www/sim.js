// Spielkern: Kugelphysik und 8-Ball-Regeln. Läuft unverändert im Handy UND auf dem Server.
// WICHTIG: nur + - * / und Math.sqrt verwenden (kein sin/cos/random/Date). Nur so rechnen
// alle Geräte bis auf das letzte Bit gleich, und beide Spieler sehen denselben Stoß.

// foul und grund sind Schlüssel aus texte.js, damit jedes Handy seine eigene Sprache zeigt.
export const R = 0.028;            // Kugelradius; der Tisch ist 1 breit und 2 lang
export const DT = 1 / 240;
export const KOPF_Y = 1.5;         // Anstoßlinie
const ECKE = 0.085, MITTE = 0.066; // Öffnung der Taschen entlang der Bande
const V_MIN = 0.2, V_MAX = 5;
const ROLL = 0.3, LUFT = 0.28;     // Bremsen: fester und tempoabhängiger Anteil
const E_KUGEL = 0.95, E_BANDE = 0.78;

export const TASCHEN = [
  { x: -0.01, y: -0.01, r: 0.055 }, { x: 1.01, y: -0.01, r: 0.055 },
  { x: -0.022, y: 1, r: 0.046 }, { x: 1.022, y: 1, r: 0.046 },
  { x: -0.01, y: 2.01, r: 0.055 }, { x: 1.01, y: 2.01, r: 0.055 },
];
export const NASEN = [
  [0, ECKE], [ECKE, 0], [1 - ECKE, 0], [1, ECKE],
  [0, 1 - MITTE], [0, 1 + MITTE], [1, 1 - MITTE], [1, 1 + MITTE],
  [0, 2 - ECKE], [ECKE, 2], [1 - ECKE, 2], [1, 2 - ECKE],
];

export function zufall(seed) {     // mulberry32
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const gruppeVon = (nr) => (nr === 8 || nr === 0 ? null : nr < 8 ? 'voll' : 'halb');
export const kopie = (z) => JSON.parse(JSON.stringify(z));

export function neuesSpiel(seed, beginnt = 0) {
  const rnd = zufall(seed);
  const mische = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const voll = mische([1, 2, 3, 4, 5, 6, 7]), halb = mische([9, 10, 11, 12, 13, 14, 15]);
  const platz = new Array(15);
  platz[4] = 8;                    // Mitte der dritten Reihe
  platz[10] = voll.pop();          // hintere Ecken: eine Volle, eine Halbe
  platz[14] = halb.pop();
  const rest = mische([...voll, ...halb]);
  for (let i = 0; i < 15; i++) if (!platz[i]) platz[i] = rest.pop();
  const kugeln = [];
  kugeln[0] = { x: 0.5, y: KOPF_Y, an: true };
  let i = 0;
  const ab = 2 * R + 0.0008, tief = ab * 0.8660254037844386;
  for (let reihe = 0; reihe < 5; reihe++) {
    for (let k = 0; k <= reihe; k++, i++) {
      kugeln[platz[i]] = {
        x: 0.5 + (k - reihe / 2) * ab + (rnd() - 0.5) * 0.0006,
        y: 0.5 - reihe * tief + (rnd() - 0.5) * 0.0006,
        an: true,
      };
    }
  }
  // hand: 0 = Weiße liegt fest, 1 = frei legen, 2 = nur hinter der Anstoßlinie
  return { kugeln, dran: beginnt, gruppen: [null, null], anstoss: true, hand: 2, sieger: null, grund: '', nr: 0 };
}

export function darfLiegen(z, x, y) {
  if (!(x >= R && x <= 1 - R && y >= R && y <= 2 - R)) return false;
  if (z.hand === 2 && y < KOPF_Y) return false;
  for (let i = 1; i < 16; i++) {
    const k = z.kugeln[i];
    if (!k.an) continue;
    const dx = k.x - x, dy = k.y - y;
    if (dx * dx + dy * dy < 4 * R * R) return false;
  }
  return true;
}

// Prüft einen Stoß (auch vom Netz) und bringt ihn in Normalform. Ungültig => null.
export function pruefeStoss(z, s) {
  if (!s || z.sieger !== null) return null;
  const ok = (v) => typeof v === 'number' && Number.isFinite(v);
  if (![s.dx, s.dy, s.kraft, s.lauf, s.seite].every(ok)) return null;
  const n = Math.sqrt(s.dx * s.dx + s.dy * s.dy);
  if (!(n > 1e-6 && n < 1e6)) return null;
  const eng = (v, a, b) => (v < a ? a : v > b ? b : v);
  const aus = { dx: s.dx / n, dy: s.dy / n, kraft: eng(s.kraft, 0.02, 1), lauf: eng(s.lauf, -1, 1), seite: eng(s.seite, -1, 1) };
  if (z.hand) {
    const x = s.x ?? z.kugeln[0].x, y = s.y ?? z.kugeln[0].y;
    if (!ok(x) || !ok(y) || !darfLiegen(z, x, y)) return null;
    aus.x = x; aus.y = y;
  }
  return aus;
}

// Startet einen (bereits geprüften) Stoß. Danach schritt() aufrufen, bis lauf.fertig.
export function starte(z, s) {
  const b = z.kugeln.map((k) => ({ x: k.x, y: k.y, vx: 0, vy: 0, an: k.an }));
  if (z.hand && s.x !== undefined) { b[0].x = s.x; b[0].y = s.y; }
  const v = V_MIN + s.kraft * (V_MAX - V_MIN);
  b[0].vx = s.dx * v; b[0].vy = s.dy * v;
  return {
    b, lauf: s.lauf, seite: s.seite, schritte: 0, fertig: false,
    erste: null, bande: false, gefallen: [], ereignisse: [],
  };
}

function kugelstoss(L, i, j) {
  const a = L.b[i], b = L.b[j];
  let dx = b.x - a.x, dy = b.y - a.y;
  const q = dx * dx + dy * dy;
  if (q >= 4 * R * R) return;
  const wx = b.vx - a.vx, wy = b.vy - a.vy;
  const dw = dx * wx + dy * wy, ww = wx * wx + wy * wy;
  let t = 0;
  if (dw < 0 && ww > 1e-12) {      // zurück bis zum genauen Berührpunkt
    const D = dw * dw - ww * (q - 4 * R * R);
    t = (dw + Math.sqrt(D)) / ww;
    if (!(t >= 0)) t = 0;
    if (t > DT) t = DT;
  }
  a.x -= a.vx * t; a.y -= a.vy * t; b.x -= b.vx * t; b.y -= b.vy * t;
  dx = b.x - a.x; dy = b.y - a.y;
  const d = Math.sqrt(dx * dx + dy * dy) || 1e-9;
  const nx = dx / d, ny = dy / d;
  const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (vn > 0) {
    const px = a.vx, py = a.vy;
    const p = vn * (1 + E_KUGEL) / 2;
    a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny;
    if (i === 0 && L.erste === null) {
      L.erste = j;                 // Nachläufer/Rückläufer wirkt beim ersten Treffer
      const n = Math.sqrt(px * px + py * py) || 1;
      const f = (0.08 + 0.45 * L.lauf) * vn;
      a.vx += px / n * f; a.vy += py / n * f;
    }
    if (vn > 0.03) L.ereignisse.push({ art: 'kugel', v: vn });
  }
  a.x += a.vx * t; a.y += a.vy * t; b.x += b.vx * t; b.y += b.vy * t;
  dx = b.x - a.x; dy = b.y - a.y;
  const e = Math.sqrt(dx * dx + dy * dy) || 1e-9, zu = 2 * R - e;
  if (zu > 0) {
    const s = zu / 2 / e;
    a.x -= dx * s; a.y -= dy * s; b.x += dx * s; b.y += dy * s;
  }
}

function abprall(L, i, nx, ny) {   // Normale zeigt ins Spielfeld
  const k = L.b[i];
  const vn = k.vx * nx + k.vy * ny;
  if (vn >= 0) return;
  const tx = -ny, ty = nx;
  let vt = (k.vx * tx + k.vy * ty) * 0.98;
  if (i === 0 && L.seite !== 0) { vt += L.seite * 0.35 * -vn; L.seite *= 0.5; }
  const vneu = -vn * E_BANDE;
  k.vx = nx * vneu + tx * vt; k.vy = ny * vneu + ty * vt;
  if (L.erste !== null) L.bande = true;
  if (-vn > 0.05) L.ereignisse.push({ art: 'bande', v: -vn });
}

export function schritt(L) {
  const b = L.b;
  let ruhig = true;
  for (let i = 0; i < 16; i++) {
    const k = b[i];
    if (!k.an) continue;
    const v = Math.sqrt(k.vx * k.vx + k.vy * k.vy);
    if (v === 0) continue;
    const neu = v - (ROLL + LUFT * v) * DT;
    if (neu <= 0.002) { k.vx = 0; k.vy = 0; continue; }
    ruhig = false;
    k.vx *= neu / v; k.vy *= neu / v;
    k.x += k.vx * DT; k.y += k.vy * DT;
  }
  for (let i = 0; i < 15; i++) {
    if (!b[i].an) continue;
    for (let j = i + 1; j < 16; j++) {
      if (!b[j].an) continue;
      const dx = b[i].x - b[j].x;
      if (dx < 2 * R && dx > -2 * R) kugelstoss(L, i, j);
    }
  }
  for (let i = 0; i < 16; i++) {
    const k = b[i];
    if (!k.an) continue;
    let tasche = -1;
    for (let t = 0; t < 6; t++) {
      const T = TASCHEN[t], dx = k.x - T.x, dy = k.y - T.y;
      if (dx * dx + dy * dy < T.r * T.r) tasche = t;
    }
    const seiteFrei = (k.y > ECKE && k.y < 1 - MITTE) || (k.y > 1 + MITTE && k.y < 2 - ECKE);
    const kopfFrei = k.x > ECKE && k.x < 1 - ECKE;
    if (tasche < 0) {
      if (seiteFrei && k.x < R) { k.x = R; abprall(L, i, 1, 0); }
      else if (seiteFrei && k.x > 1 - R) { k.x = 1 - R; abprall(L, i, -1, 0); }
      if (kopfFrei && k.y < R) { k.y = R; abprall(L, i, 0, 1); }
      else if (kopfFrei && k.y > 2 - R) { k.y = 2 - R; abprall(L, i, 0, -1); }
      for (const [nx, ny] of NASEN) {
        const dx = k.x - nx, dy = k.y - ny, q = dx * dx + dy * dy;
        if (q < R * R && q > 0) {
          const d = Math.sqrt(q);
          k.x = nx + dx / d * R; k.y = ny + dy / d * R;
          abprall(L, i, dx / d, dy / d);
        }
      }
      if (k.x < 0 || k.x > 1 || k.y < 0 || k.y > 2) {
        let best = 9;
        for (let t = 0; t < 6; t++) {
          const dx = k.x - TASCHEN[t].x, dy = k.y - TASCHEN[t].y, q = dx * dx + dy * dy;
          if (q < best) { best = q; tasche = t; }
        }
      }
    }
    if (tasche >= 0) {
      k.an = false; k.vx = 0; k.vy = 0;
      L.gefallen.push(i);
      L.ereignisse.push({ art: 'tasche', nr: i, tasche });
      ruhig = false;
    }
  }
  L.schritte++;
  if (ruhig || L.schritte > 240 * 40) L.fertig = true;
}

export function rest(z, gruppe) {
  let n = 0;
  for (let i = 1; i < 16; i++) if (z.kugeln[i].an && gruppeVon(i) === gruppe) n++;
  return n;
}

function freierPlatz(b, x, y0, richtung) {
  for (let y = y0; y > R && y < 2 - R; y += richtung * 0.01) {
    let frei = true;
    for (const k of b) {
      if (k.an && (k.x - x) * (k.x - x) + (k.y - y) * (k.y - y) < 4 * R * R) { frei = false; break; }
    }
    if (frei) return y;
  }
  return y0;
}

// Wertet einen fertigen Stoß nach den Regeln aus und liefert den neuen Zustand.
export function auswerten(z, L) {
  const ich = z.dran, er = 1 - ich, meine = z.gruppen[ich];
  const weg = L.gefallen.filter((n) => n !== 0);
  const weisse = L.gefallen.includes(0), acht = weg.includes(8);
  const aufAcht = meine !== null && rest(z, meine) === 0;
  let foul = '';
  if (weisse) foul = 'f_weisse';
  else if (L.erste === null) foul = 'f_nichts';
  else if (!z.anstoss) {
    const g = gruppeVon(L.erste);
    if (meine === null ? L.erste === 8 : aufAcht ? L.erste !== 8 : g !== meine) foul = 'f_falsch';
    else if (!L.bande && weg.length === 0) foul = 'f_bande';
  }
  const n = {
    kugeln: L.b.map((k) => ({ x: k.x, y: k.y, an: k.an })),
    dran: ich, gruppen: [...z.gruppen], anstoss: false, hand: 0, sieger: null, grund: '', nr: z.nr + 1,
  };
  if (acht && z.anstoss) {         // Acht beim Anstoß: wieder aufsetzen
    n.kugeln[8] = { x: 0.5, y: freierPlatz(n.kugeln, 0.5, 0.5, -1), an: true };
  } else if (acht) {
    const gut = aufAcht && !foul;
    n.sieger = gut ? ich : er;
    n.grund = gut ? 'g_achtGut' : foul ? 'g_achtFoul' : 'g_achtFrueh';
  }
  let weiter = false;
  if (!foul && n.sieger === null) {
    const zaehlt = weg.filter((k) => k !== 8);
    if (z.anstoss) weiter = weg.length > 0;
    else if (meine === null) {
      if (zaehlt.length) {
        n.gruppen[ich] = gruppeVon(zaehlt[0]);
        n.gruppen[er] = n.gruppen[ich] === 'voll' ? 'halb' : 'voll';
        weiter = true;
      }
    } else weiter = zaehlt.some((k) => gruppeVon(k) === meine);
  }
  if (weisse) n.kugeln[0] = { x: 0.5, y: freierPlatz(n.kugeln.slice(1), 0.5, KOPF_Y, 1), an: true };
  if (n.sieger === null) {
    if (!weiter) n.dran = er;
    if (foul) { n.hand = 1; n.grund = foul; }
  }
  n.foul = foul;
  return n;
}

export function spieleStoss(z, s) {
  const L = starte(z, s);
  while (!L.fertig) { schritt(L); L.ereignisse.length = 0; }
  return { nach: auswerten(z, L), L };
}

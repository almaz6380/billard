// Zeichnet App-Symbole und Startbild für iOS und Android (braucht Playwright): node werkzeug/baue-icons.mjs
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const W = fileURLToPath(new URL('../', import.meta.url));
// Motiv: die schwarze Acht fällt in die Tasche, auf türkisem Tuch
const motiv = `<defs><radialGradient id="k" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".22" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-opacity=".05"/><stop offset="1" stop-opacity=".6"/></radialGradient><clipPath id="c"><circle cx="540" cy="530" r="250"/></clipPath></defs>
<path d="M170 800 L330 670" stroke="#ffe9b8" stroke-width="26" stroke-linecap="round" stroke-dasharray="4 58" opacity=".9"/>
<ellipse cx="580" cy="590" rx="255" ry="245" fill="#000" opacity=".35"/>
<g clip-path="url(#c)"><rect x="280" y="270" width="520" height="520" fill="#1c1b20"/><circle cx="540" cy="530" r="112" fill="#fffaf0"/><text x="540" y="590" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="168" text-anchor="middle" fill="#1b1612">8</text><circle cx="540" cy="530" r="250" fill="url(#k)"/></g>`;
const grund = `<radialGradient id="t" cx=".45" cy=".45" r=".8"><stop offset="0" stop-color="#21aaa3"/><stop offset="1" stop-color="#0b5553"/></radialGradient><rect width="1024" height="1024" fill="url(#t)"/><circle cx="905" cy="120" r="290" fill="#c9974a"/><circle cx="905" cy="120" r="268" fill="#060505"/>`;
const svg = (g, inhalt, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${g}" height="${g}" viewBox="0 0 1024 1024">${extra}${inhalt}</svg>`;
const br = await chromium.launch(), s = await br.newPage();
async function bild(datei, b, h, html, klar = false) {
  await s.setViewportSize({ width: b, height: h }); await s.setContent(`<body style="margin:0;overflow:hidden">${html}</body>`);
  await s.screenshot({ path: W + datei, omitBackground: klar });
}
await bild('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', 1024, 1024, svg(1024, grund + motiv));
for (const [d, n] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  const p = `android/app/src/main/res/mipmap-${d}/`, k = 48 * n, v = 108 * n;
  await bild(p + 'ic_launcher.png', k, k, `<div style="border-radius:22%;overflow:hidden;width:${k}px;height:${k}px">${svg(k, grund + motiv)}</div>`, true);
  await bild(p + 'ic_launcher_round.png', k, k, `<div style="border-radius:50%;overflow:hidden;width:${k}px;height:${k}px">${svg(k, grund + motiv)}</div>`, true);
  await bild(p + 'ic_launcher_foreground.png', v, v, svg(v, `<g transform="translate(166 178) scale(.64)">${motiv}</g>`), true);
}
const start = (b, h) => `<div style="width:${b}px;height:${h}px;background:#12100e;display:grid;place-items:center">${svg(Math.min(b, h) * 0.34, motiv)}</div>`;
for (const x of ['', '-1', '-2']) await bild(`ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732${x}.png`, 2732, 2732, start(2732, 2732));
for (const [d, b, h] of [['mdpi', 480, 320], ['hdpi', 800, 480], ['xhdpi', 1280, 720], ['xxhdpi', 1600, 960], ['xxxhdpi', 1920, 1280]]) {
  await bild(`android/app/src/main/res/drawable-land-${d}/splash.png`, b, h, start(b, h)); await bild(`android/app/src/main/res/drawable-port-${d}/splash.png`, h, b, start(h, b));
}
await bild('android/app/src/main/res/drawable/splash.png', 480, 320, start(480, 320));
mkdirSync(W + 'store', { recursive: true }); await bild('store/icon-512.png', 512, 512, svg(512, grund + motiv));
await br.close();

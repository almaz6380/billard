// Nur für die Store-Version: schreibt die echten Werbeblöcke aus der Umgebungsvariable ADMOB_IDS nach www/werbe-ids.js.
// Form: {"ios":{"app":"…~…","start":"…/…","banner":"…","zwischen":"…","video":"…"},"android":{…}}
import { writeFileSync } from 'node:fs';
const ids = JSON.parse(process.env.ADMOB_IDS || '{}'), aus = {};
for (const p of ['ios', 'android']) {
  aus[p] = {};
  for (const k of ['start', 'banner', 'zwischen', 'video']) {
    const v = ids[p]?.[k];
    if (!/^ca-app-pub-\d{16}\/\d{10}$/.test(v || '') || v.includes('3940256099942544')) throw new Error(`ADMOB_IDS: ${p}.${k} fehlt oder ist eine Test-ID`);
    aus[p][k] = v;
  }
}
writeFileSync(new URL('../www/werbe-ids.js', import.meta.url), `export const TEST = false;\nexport const IDS = ${JSON.stringify(aus)};\n`);
console.log('Echte Werbeblöcke eingesetzt');

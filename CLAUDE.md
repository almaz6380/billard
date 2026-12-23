# CLAUDE.md – Billard

Antworten, Texte im Spiel, Kommentare und Commits auf Deutsch, ohne Fachbegriffe erklären.
Handy zuerst, **Querformat** (Wunsch des Users; Store-App fest auf quer stellen). Hochformat funktioniert im Browser weiter. Dieses Repo ist **öffentlich**: nie Schlüssel, Passwörter oder persönliche Daten hineinschreiben.

## Aufbau
| Datei | Inhalt |
| --- | --- |
| `www/sim.js` | Physik und Regeln, gemeinsam für Handy und Server |
| `www/ki.js` | Computergegner |
| `www/spiel.js`, `stil.css`, `index.html` | Oberfläche, Zeichnen, Ton, Online-Verbindung |
| `www/raetsel.js`, `www/level.js` | Rätsel-Regeln und 40 Level; Level erzeugt `werkzeug/baue-level.mjs` samt geprüfter Lösung |
| `server/worker.js` | Cloudflare Worker, ein Durable Object je Raum |
| `tests/` | Siehe README |

## Feste Regeln
- **`sim.js` rechnet überall gleich:** nur `+ - * /` und `Math.sqrt`, kein sin/cos, kein Zufall ohne Seed, kein Date. Der Test prüft das.
- **Der Server entscheidet:** Das Handy schickt nur den Stoß, der Server prüft und rechnet ihn nach.
- Wird `sim.js` geändert, müssen App und Server zusammen aktualisiert werden, sonst laufen Stöße auseinander
  (der Endstand kommt immer vom Server).
- Nach Änderungen an der Physik Level neu erzeugen, sonst stimmen die Lösungen nicht mehr (`tests/raetsel.test.js` merkt es).
- Räume löschen sich 24 Stunden nach der letzten Aktion.

## Sprachen
Alle Texte in `www/texte.js` (18 Sprachen, Standard Englisch), nie Text direkt in den Code schreiben. Regeln und Server melden nur Schlüssel.

## Store-App
- Capacitor 9 (braucht Node 24, baut mit Xcode 26). `www/` ist die App; nach Änderungen `npx cap sync`. Nur iPhone, fest quer.
- `www/app.js`: Werbung und Kauf. Reihenfolge immer **Apple-Abfrage → Einwilligung → AdMob**; nach Ablehnung nur nicht-personalisiert.
- App-Start-Werbung erst ab dem 4. Start, Interstitial nach jeder 3. Runde (Abstand 2 Minuten), Banner nur im Menü, Video freiwillig für Tipps.
- Im Repo stehen nur Googles Test-IDs. Echte IDs kommen erst beim Store-Build über `ADMOB_IDS` / `ADMOB_APP_ID` (`werkzeug/store-ids.mjs`).
- Kauf „Werbung entfernen“: `at.gallab.billard.removeads`, einmalig, 3,99 €. Bei Apple angelegt (bereit zum Einreichen). Bei Google angelegt und aktiv (`werkzeug/kauf-google.py`, Preise dort brutto prüfen).
- `.github/workflows/test-builds.yml` baut Test-Versionen und lädt nichts hoch. `iphone-geraet` liefert die unsignierte iPhone-App; signiert wird außerhalb des Repos.
- Ab April 2027 verlangt Apple Xcode 27 für Uploads.
- **Nie ohne ausdrückliche Freigabe des Users in die Stores hochladen oder einreichen.**

## Offen
Einladungslinks (Associated Domains), Push „Du bist dran“, Store-Build mit echten Werbe-IDs, Store-Texte und Bilder.

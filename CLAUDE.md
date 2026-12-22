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

## Geplant
Store-Apps für iOS und Android (`at.gallab.billard`), Werbung (App-Start, Banner nur im Menü,
Interstitial, Rewarded) mit Einwilligungsabfrage, Kauf „Werbung entfernen“, Einladungslinks und Push.
Für die Store-App muss `SERVER` in `spiel.js` die feste Serveradresse bekommen.

# CLAUDE.md – Billard

Antworten, Texte im Spiel, Kommentare und Commits auf Deutsch, ohne Fachbegriffe erklären.
Handy zuerst, **Querformat** (Wunsch des Users; Store-App fest auf quer stellen). Hochformat funktioniert im Browser weiter. Dieses Repo ist **öffentlich**: nie Schlüssel, Passwörter oder persönliche Daten hineinschreiben.

## Aufbau
| Datei | Inhalt |
| --- | --- |
| `www/sim.js` | Physik und Regeln, gemeinsam für Handy und Server |
| `www/ki.js` | Computergegner |
| `www/spiel.js`, `stil.css`, `index.html` | Oberfläche, Zeichnen, Ton, Online-Verbindung |
| `server/worker.js` | Cloudflare Worker, ein Durable Object je Raum |
| `tests/` | Siehe README |

## Feste Regeln
- **`sim.js` rechnet überall gleich:** nur `+ - * /` und `Math.sqrt`, kein sin/cos, kein Zufall ohne Seed, kein Date. Der Test prüft das.
- **Der Server entscheidet:** Das Handy schickt nur den Stoß, der Server prüft und rechnet ihn nach.
- Wird `sim.js` geändert, müssen App und Server zusammen aktualisiert werden, sonst laufen Stöße auseinander
  (der Endstand kommt immer vom Server).
- Räume löschen sich 24 Stunden nach der letzten Aktion.

## Geplant
Billard-Rätsel mit Levels, Store-Apps für iOS und Android (`at.gallab.billard`), Werbung (App-Start, Banner nur im Menü,
Interstitial, Rewarded) mit Einwilligungsabfrage, Kauf „Werbung entfernen“, Einladungslinks und Push.
Für die Store-App muss `SERVER` in `spiel.js` die feste Serveradresse bekommen.

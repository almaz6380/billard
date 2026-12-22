# Billard

Billard-Rätsel mit 40 Levels und 8-Ball fürs Handy: gegen den Computer (drei Stufen), zu zweit an einem Gerät oder online gegen Freunde per Code oder Link.

## So wird gespielt
- **Zielen:** auf dem Tisch ziehen oder antippen. **Stoßen:** Regler rechts nach unten ziehen und loslassen.
- **Drall:** weiße Kugel oben rechts antippen.
- Nach einem Foul darf der andere die Weiße frei verschieben.

## Entwickeln
`wrangler` muss installiert sein, für den Handy-Test zusätzlich Playwright.

    npm test              # Physik, Regeln, Computergegner
    npm start             # Spiel und Server auf http://localhost:8787
    npm run test:online   # zwei Spieler gegen den laufenden Server
    npm run test:ui       # simulierte Handys gegen den laufenden Server

Der Code ist einsehbar, aber nicht zur Weiterverwendung freigegeben.

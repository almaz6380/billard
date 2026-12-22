// Online-Spiel gegen Freunde. Jeder Raum ist ein Durable Object, das selbst rechnet:
// Die Handys schicken nur den Stoß, der Server prüft ihn und kennt den echten Spielstand.
import { DurableObject } from 'cloudflare:workers';
import { neuesSpiel, pruefeStoss, spieleStoss } from '../www/sim.js';

const ZEICHEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ohne 0/O und 1/I
const TAG = 24 * 60 * 60 * 1000;
const zufallszahl = () => crypto.getRandomValues(new Uint32Array(1))[0];

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = { 'Access-Control-Allow-Origin': '*' };
    if (url.pathname === '/api/neu') {
      if (req.method !== 'POST') return new Response('nur POST', { status: 405, headers: cors });
      for (let v = 0; v < 5; v++) {
        const code = [...crypto.getRandomValues(new Uint8Array(6))].map((b) => ZEICHEN[b % 32]).join('');
        if (await env.RAUM.get(env.RAUM.idFromName(code)).anlegen()) return Response.json({ code }, { headers: cors });
      }
      return new Response('kein Raum frei', { status: 503, headers: cors });
    }
    const m = url.pathname.match(/^\/api\/raum\/([A-Z2-9]{6})$/);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket nötig', { status: 426 });
      return env.RAUM.get(env.RAUM.idFromName(m[1])).fetch(req);
    }
    return env.ASSETS.fetch(req);
  },
};

export class Raum extends DurableObject {
  async anlegen() {
    if (await this.ctx.storage.get('raum')) return false;
    await this.sichern({ spieler: [], z: null, beginnt: 0, revanche: [false, false] });
    return true;
  }

  async sichern(r) {
    await this.ctx.storage.put('raum', r);
    await this.ctx.storage.setAlarm(Date.now() + TAG);
  }

  async alarm() {                  // 24 Stunden unbenutzt: Raum samt Daten löschen
    for (const ws of this.ctx.getWebSockets()) ws.close(4001, 'abgelaufen');
    await this.ctx.storage.deleteAll();
  }

  async fetch() {
    if (this.ctx.getWebSockets().length >= 6) return new Response('voll', { status: 429 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ platz: -1 });
    return new Response(null, { status: 101, webSocket: client });
  }

  anPlatz(p) { return this.ctx.getWebSockets().filter((w) => w.readyState === 1 && w.deserializeAttachment()?.platz === p); }
  sende(p, m) { for (const w of this.anPlatz(p)) try { w.send(JSON.stringify(m)); } catch { /* gerade getrennt */ } }

  stand(r, mehr = {}) {
    const da = [0, 1].map((p) => this.anPlatz(p).length > 0);
    for (const p of [0, 1]) {
      this.sende(p, { t: 'stand', du: p, namen: r.spieler.map((s) => s.name), da, z: r.z, revanche: r.revanche, ...mehr });
    }
  }

  async webSocketMessage(ws, text) {
    if (typeof text !== 'string' || text.length > 2000) return ws.close(1009, 'zu groß');
    let m;
    try { m = JSON.parse(text); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') return ws.send('{"t":"pong"}');
    const p = ws.deserializeAttachment()?.platz ?? -1;
    if (m.t === 'ziel') {          // Zielen live zeigen, wird nicht gespeichert
      if (p >= 0) this.sende(1 - p, { t: 'ziel', dx: +m.dx || 0, dy: +m.dy || 0, x: +m.x || 0, y: +m.y || 0 });
      return;
    }
    const r = await this.ctx.storage.get('raum');
    if (!r) { ws.send('{"t":"fehler","text":"Diesen Raum gibt es nicht (mehr)."}'); return ws.close(4004, 'kein Raum'); }

    if (m.t === 'hallo') {
      if (p >= 0 || typeof m.id !== 'string' || m.id.length < 16 || m.id.length > 64) return;
      const name = String(m.name ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14) || 'Gast';
      let platz = r.spieler.findIndex((s) => s.id === m.id);
      if (platz < 0) {
        if (r.spieler.length >= 2) { ws.send('{"t":"fehler","text":"Hier spielen schon zwei."}'); return ws.close(4003, 'voll'); }
        platz = r.spieler.push({ id: m.id, name }) - 1;
        if (r.spieler.length === 2) { r.beginnt = zufallszahl() % 2; r.z = neuesSpiel(zufallszahl(), r.beginnt); }
      } else r.spieler[platz].name = name;
      for (const alt of this.anPlatz(platz)) alt.close(4000, 'woanders geöffnet');
      ws.serializeAttachment({ platz });
      await this.sichern(r);
      this.stand(r);
    } else if (p < 0 || !r.z) {
      return;
    } else if (m.t === 'stoss') {
      const s = r.z.dran === p && m.nr === r.z.nr ? pruefeStoss(r.z, m) : null;
      if (!s) return this.sende(p, { t: 'stand', du: p, namen: r.spieler.map((x) => x.name), da: [0, 1].map((q) => this.anPlatz(q).length > 0), z: r.z, revanche: r.revanche });
      r.z = spieleStoss(r.z, s).nach;
      await this.sichern(r);
      for (const q of [0, 1]) this.sende(q, { t: 'stoss', s, z: r.z });
    } else if (m.t === 'aufgeben' && r.z.sieger === null) {
      r.z = { ...r.z, sieger: 1 - p, grund: `${r.spieler[p].name} gibt auf`, nr: r.z.nr + 1 };
      await this.sichern(r);
      this.stand(r);
    } else if (m.t === 'revanche' && r.z.sieger !== null) {
      r.revanche[p] = true;
      if (r.revanche[0] && r.revanche[1]) {
        r.beginnt = 1 - r.beginnt;
        r.z = neuesSpiel(zufallszahl(), r.beginnt);
        r.revanche = [false, false];
      }
      await this.sichern(r);
      this.stand(r);
    }
  }

  async webSocketClose(ws) {
    const p = ws.deserializeAttachment()?.platz ?? -1;
    ws.serializeAttachment({ platz: -1 });
    if (p >= 0) this.sende(1 - p, { t: 'da', platz: p, da: this.anPlatz(p).length > 0 });
  }

  async webSocketError(ws) { return this.webSocketClose(ws); }
}

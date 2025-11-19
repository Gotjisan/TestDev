import { WebSocketServer, WebSocket, RawData } from "ws";
import http from "http";
import { getAllSymbols, randomWalkUpdate } from "./quoteStore";
import type { Quote } from "./types";

interface ClientMeta {
  ws: WebSocket;
  symbols: Set<string>;
  isAlive: boolean;
}

export class QuoteHub {
  private clients = new Set<ClientMeta>();
  private wss: WebSocketServer;
  private publishIntervalId?: NodeJS.Timeout;
  private heartbeatIntervalId?: NodeJS.Timeout;

  constructor(server: http.Server, path = "/ws/quotes") {
    this.wss = new WebSocketServer({ server, path });
    this.wss.on("connection", (ws: WebSocket) => this.handleConnection(ws));
    this.startPublishing();
    this.startHeartbeat();
  }

  private handleConnection(ws: WebSocket) {
    const meta: ClientMeta = {
      ws,
      symbols: new Set(),
      isAlive: true
    };
    this.clients.add(meta);

    ws.on("message", (data: RawData) => {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.type === "subscribe" && Array.isArray(msg.symbols)) {
          meta.symbols = new Set(
            msg.symbols.map((s: string) => s.toUpperCase())
          );
        } else if (msg.type === "pong") {
          meta.isAlive = true;
        }
      } catch {
        // ignore malformed
      }
    });

    ws.on("close", () => {
      this.clients.delete(meta);
    });

    ws.on("error", () => {
      this.clients.delete(meta);
    });
  }

  private startPublishing() {
    const symbols = getAllSymbols();
    const targetRatePerSec = 20; // total updates/sec
    const tickMs = 50; // 20 updates per second
    const avgUpdatesPerTick =
      (targetRatePerSec * tickMs) / 1000; // ~1 per tick

    this.publishIntervalId = setInterval(() => {
      const updates: Quote[] = [];

      const updatesCount =
        Math.max(1, Math.round(avgUpdatesPerTick + Math.random()));
      for (let i = 0; i < updatesCount; i++) {
        const sym = symbols[Math.floor(Math.random() * symbols.length)];
        const q = randomWalkUpdate(sym);
        updates.push(q);
      }

      if (!updates.length || !this.clients.size) return;

      const payload = JSON.stringify({
        type: "quotes",
        updates
      });

      // fan-out
      for (const client of this.clients) {
        if (client.ws.readyState !== WebSocket.OPEN) continue;

        const filtered = updates.filter(u =>
          client.symbols.size ? client.symbols.has(u.symbol) : true
        );
        if (!filtered.length) continue;

        const msg =
          filtered.length === updates.length
            ? payload
            : JSON.stringify({ type: "quotes", updates: filtered });

        client.ws.send(msg);
      }
    }, tickMs);
  }

  private startHeartbeat() {
    const intervalMs = 15000; // 15s

    this.heartbeatIntervalId = setInterval(() => {
      for (const client of this.clients) {
        if (!client.isAlive) {
          client.ws.terminate();
          this.clients.delete(client);
          continue;
        }
        client.isAlive = true;
        if (client.ws.readyState === WebSocket.OPEN) {
          client.ws.send(
            JSON.stringify({ type: "ping", ts: new Date().toISOString() })
          );
        }
      }
    }, intervalMs);
  }

  public stop() {
    if (this.publishIntervalId) clearInterval(this.publishIntervalId);
    if (this.heartbeatIntervalId) clearInterval(this.heartbeatIntervalId);
    this.wss.close();
  }
}

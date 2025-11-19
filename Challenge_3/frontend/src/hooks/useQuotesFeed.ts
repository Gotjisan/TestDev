import { useEffect, useRef, useState, useMemo } from "react";
import { fetchSnapshot } from "../api";
import type { Quote } from "../api";

const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:3002/ws/quotes";

export interface QuotesState {
  quotesBySymbol: Record<string, Quote>;
  connected: boolean;
  connecting: boolean;
  error: string | null;
}

export function useQuotesFeed(symbols: string[]): QuotesState {
  const [state, setState] = useState<QuotesState>({
    quotesBySymbol: {},
    connected: false,
    connecting: false,
    error: null
  });

  // cache ล่าสุดจาก REST/WS
  const latestRef = useRef<Record<string, Quote>>({});
  const reconnectAttemptRef = useRef(0);
  const wsRef = useRef<WebSocket | null>(null);

  // ใช้ key เดียวสำหรับ deps
  const symbolsKey = useMemo(() => symbols.join(","), [symbols]);
  const symbolsKeyRef = useRef<string>("");

  // sync key ให้ rAF loop รู้ว่ามี symbols ไหม
  useEffect(() => {
    symbolsKeyRef.current = symbolsKey;
  }, [symbolsKey]);

  /* ----------------------------------------
   * 1) initial snapshot (REST)
   * --------------------------------------*/
  useEffect(() => {
    let cancelled = false;

    // ไม่มี symbols → เคลียร์ ref แล้วปล่อยให้ rAF เคลียร์ state ให้
    if (!symbolsKey) {
      latestRef.current = {};
      return;
    }

    const currentSymbols = symbolsKey
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    (async () => {
      try {
        const snap = await fetchSnapshot(currentSymbols);
        if (cancelled) return;

        const map: Record<string, Quote> = {};
        for (const q of snap) {
          map[q.symbol] = q;
        }

        // ref กับ state ต้องเป็นคนละ object
        latestRef.current = map;

        setState(prev => ({
          ...prev,
          quotesBySymbol: { ...map }
        }));
      } catch (e: unknown) {
        if (cancelled) return;
        const msg = e instanceof Error ? e.message : "Snapshot failed";
        setState(prev => ({ ...prev, error: msg }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [symbolsKey]);

  /* ----------------------------------------
   * 2) WebSocket connection + backoff
   * --------------------------------------*/
  useEffect(() => {
    if (!symbolsKey) return;

    let cancelled = false;

    const currentSymbols = symbolsKey
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    const connect = () => {
      if (cancelled) return;

      setState(prev => ({ ...prev, connecting: true, error: null }));

      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        if (cancelled) return;
        reconnectAttemptRef.current = 0;
        setState(prev => ({ ...prev, connected: true, connecting: false }));
        ws.send(
          JSON.stringify({
            type: "subscribe",
            symbols: currentSymbols
          })
        );
      };

      ws.onmessage = event => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === "quotes" && Array.isArray(msg.updates)) {
            // สร้าง object ใหม่แทนการ mutate ตัวเดิม
            const current = latestRef.current;
            const updated: Record<string, Quote> = { ...current };
            for (const u of msg.updates as Quote[]) {
              updated[u.symbol] = u;
            }
            latestRef.current = updated;
          } else if (msg.type === "ping") {
            ws.send(JSON.stringify({ type: "pong" }));
          }
        } catch {
          // ignore malformed
        }
      };

      const scheduleReconnect = (reason: string) => {
        if (cancelled) return;
        setState(prev => ({
          ...prev,
          connected: false,
          connecting: false,
          error: reason
        }));

        const attempt = reconnectAttemptRef.current + 1;
        reconnectAttemptRef.current = attempt;
        const delay = Math.min(30000, 1000 * 2 ** (attempt - 1)); // exponential backoff

        setTimeout(() => {
          connect();
        }, delay);
      };

      ws.onerror = () => {
        scheduleReconnect("WebSocket error");
      };

      ws.onclose = () => {
        scheduleReconnect("WebSocket closed");
      };
    };

    connect();

    return () => {
      cancelled = true;
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [symbolsKey]);

  /* ----------------------------------------
   * 3) rAF loop: commit state ≤ 10 FPS
   * --------------------------------------*/
  useEffect(() => {
    let frameId: number;
    let lastCommit = 0;

    const loop = (t: number) => {
      frameId = requestAnimationFrame(loop);
      const elapsed = t - lastCommit;
      if (elapsed < 100) return; // ≤10 FPS

      lastCommit = t;

      setState(prev => {
        const latest = latestRef.current;
        const prevMap = prev.quotesBySymbol;

        // ไม่มี symbols → เคลียร์ตารางแบบ batch ใน rAF
        if (!symbolsKeyRef.current) {
          if (Object.keys(prevMap).length === 0) return prev;
          return { ...prev, quotesBySymbol: {} };
        }

        const nextMap: Record<string, Quote> = { ...prevMap };
        let changed = false;

        for (const sym of Object.keys(latest)) {
          const incoming = latest[sym];
          const existing = prevMap[sym];
          if (!existing || existing.ts !== incoming.ts) {
            nextMap[sym] = incoming;
            changed = true;
          }
        }

        if (!changed) return prev;
        return { ...prev, quotesBySymbol: nextMap };
      });
    };

    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return state;
}

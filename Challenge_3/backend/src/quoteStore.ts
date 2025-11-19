import type { Quote } from "./types";

const latestQuotes = new Map<string, Quote>();

// init base prices
const BASE_PRICES: Record<string, number> = {
  AAPL: 180,
  MSFT: 420,
  GOOG: 145,
  AMZN: 190,
  META: 500,
  TSLA: 180,
  NVDA: 900,
  ORCL: 140,
  IBM: 170,
  NFLX: 600,
  INTC: 100,
  ADBE: 100,
  CRM: 100,
  CSCO: 100,
  QCOM: 100,
  AVGO: 100,
  AMD: 100,
  SHOP: 100,
  UBER: 100,
  SQ: 100
};

export function getAllSymbols(): string[] {
  return Object.keys(BASE_PRICES);
}

export function ensureSymbol(symbol: string): Quote {
  const existing = latestQuotes.get(symbol);
  if (existing) return existing;

  const base = BASE_PRICES[symbol] ?? 100;
  const q: Quote = {
    symbol,
    price: base,
    ts: new Date().toISOString()
  };
  latestQuotes.set(symbol, q);
  return q;
}

export function randomWalkUpdate(symbol: string): Quote {
  const current = ensureSymbol(symbol);
  const drift = (Math.random() - 0.5) * 2; // -1..+1
  const volatility = current.price * 0.002; // 0.2%
  const delta = drift * volatility;

  const price = Math.max(1, current.price + delta);
  const quote: Quote = {
    symbol,
    price: Number(price.toFixed(2)),
    ts: new Date().toISOString()
  };
  latestQuotes.set(symbol, quote);
  return quote;
}

export function getSnapshot(symbols: string[]): Quote[] {
  return symbols.map(s => ensureSymbol(s));
}

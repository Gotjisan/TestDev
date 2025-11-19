const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

export interface Quote {
  symbol: string;
  price: number;
  ts: string;
}

export async function fetchSnapshot(symbols: string[]): Promise<Quote[]> {
  const params = new URLSearchParams();
  params.set("symbols", symbols.join(","));
  const res = await fetch(`${API_BASE}/api/quotes/snapshot?${params.toString()}`);
  if (!res.ok) throw new Error(`Snapshot failed: ${res.status}`);
  const data = await res.json();
  return data.quotes as Quote[];
}

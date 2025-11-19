import React, { useState, useMemo } from "react";
import { useQuotesFeed } from "./hooks/useQuotesFeed";
import { QuoteTable } from "./components/QuoteTable";
import { MiniChart } from "./components/MiniChart";
import "./App.css";

const DEFAULT_SYMBOLS = [
  "AAPL",
  "MSFT",
  "GOOG",
  "AMZN",
  "META",
  "TSLA",
  "NVDA",
  "ORCL",
  "IBM",
  "NFLX",
  "INTC",
  "ADBE",
  "CRM",
  "CSCO",
  "QCOM",
  "AVGO",
  "AMD",
  "SHOP",
  "UBER",
  "SQ",
];

const App: React.FC = () => {
  const [symbolsInput, setSymbolsInput] = useState(DEFAULT_SYMBOLS.join(","));
  const symbols = symbolsInput
    .split(",")
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);

  const { quotesBySymbol, connected, connecting, error } = useQuotesFeed(
    symbols
  );

  const primarySymbol = symbols[0] ?? "AAPL";

  const connectionLabel = useMemo(() => {
    if (connecting) return "Connecting…";
    if (connected) return "Live";
    return "Disconnected";
  }, [connected, connecting]);

  const connectionClass = useMemo(() => {
    if (connecting) return "quotes-status-pill quotes-status-pill-yellow";
    if (connected) return "quotes-status-pill quotes-status-pill-green";
    return "quotes-status-pill quotes-status-pill-red";
  }, [connected, connecting]);

  return (
    <div className="app-root">
      <div className="app-shell">
        <section className="quotes-section">
          {/* Header */}
          <header className="quotes-header">
            <div>
              <h1>Challenge 3 – Realtime Quotes Dashboard</h1>
              <p>
                Stream live market quotes over WebSocket and monitor favorite
                symbols at a glance.
              </p>
            </div>
            <div className="quotes-header-badge">
              <span className="quotes-badge-label">Primary</span>
              <span className="quotes-badge-value">{primarySymbol}</span>
            </div>
          </header>

          {/* Toolbar: input + status */}
          <div className="quotes-toolbar">
            <div className="quotes-input-wrapper">
              <label className="quotes-input-label">
                Symbols (comma separated)
              </label>
              <input
                type="text"
                value={symbolsInput}
                onChange={(e) => setSymbolsInput(e.target.value)}
                className="quotes-input"
                placeholder="AAPL, MSFT, TSLA, NVDA, …"
              />
            </div>
            <div className="quotes-connection-wrapper">
              <span className={connectionClass}>{connectionLabel}</span>
              {error && <span className="quotes-error-text">({error})</span>}
            </div>
          </div>

          {/* Main layout: table + chart */}
          <div className="quotes-layout">
            <div className="quotes-card quotes-card-table">
              <div className="quotes-card-header">
                <h2>Quotes</h2>
                <span className="quotes-count">
                  {symbols.length} symbol{symbols.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="quotes-card-body quotes-table-body">
                <QuoteTable quotesBySymbol={quotesBySymbol} />
              </div>
            </div>

            <div className="quotes-card quotes-card-chart">
              <div className="quotes-card-header">
                <h2>Mini Chart</h2>
                <span className="quotes-card-subtitle">
                  {primarySymbol} intraday ticks
                </span>
              </div>
              <div className="quotes-card-body">
                <MiniChart
                  symbol={primarySymbol}
                  quotesBySymbol={quotesBySymbol}
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default App;

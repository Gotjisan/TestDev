import React from "react";
import type { Quote } from "../api";

interface RowProps {
  quote: Quote;
}

const QuoteRow: React.FC<RowProps> = React.memo(({ quote }) => {
  return (
    <tr>
      <td>{quote.symbol}</td>
      <td>{quote.price.toFixed(2)}</td>
      <td>{new Date(quote.ts).toLocaleTimeString()}</td>
    </tr>
  );
});

interface TableProps {
  quotesBySymbol: Record<string, Quote>;
}

export const QuoteTable: React.FC<TableProps> = ({ quotesBySymbol }) => {
  const rows = Object.values(quotesBySymbol).sort((a, b) =>
    a.symbol.localeCompare(b.symbol)
  );

  return (
    <table
      style={{
        width: "100%",
        borderCollapse: "collapse",
        fontSize: 14
      }}
    >
      <thead>
        <tr>
          <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
            Symbol
          </th>
          <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>
            Price
          </th>
          <th style={{ borderBottom: "1px solid #ccc", textAlign: "right" }}>
            Time
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(q => (
          <QuoteRow key={q.symbol} quote={q} />
        ))}
      </tbody>
    </table>
  );
};

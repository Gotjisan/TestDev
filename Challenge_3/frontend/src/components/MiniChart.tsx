import React, { useEffect, useRef } from "react";
import type { Quote } from "../api";

interface Props {
  symbol: string;
  quotesBySymbol: Record<string, Quote>;
}

export const MiniChart: React.FC<Props> = ({ symbol, quotesBySymbol }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Keep local price history inside ref
  const historyRef = useRef<{ ts: number; price: number }[]>([]);

  useEffect(() => {
    const q = quotesBySymbol[symbol];
    if (!q) return;

    const ts = new Date(q.ts).getTime();
    const history = historyRef.current;

    history.push({ ts, price: q.price });
    if (history.length > 200) history.shift();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Background
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, w, h);

    // Border
    ctx.strokeStyle = "rgba(75,85,99,0.9)";
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

    if (history.length < 2) return;

    const prices = history.map((p) => p.price);
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    const span = maxP - minP || 1;

    const padX = 4;
    const padY = 4;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;

    ctx.beginPath();
    ctx.strokeStyle = "#22c55e"; // green line
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    history.forEach((p, i) => {
      const x =
        (history.length === 1
          ? 0.5
          : i / (history.length - 1)) * innerW + padX;

      // Inverted y axis
      const y = h - ((p.price - minP) / span) * innerH - padY;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.stroke();
  }, [quotesBySymbol, symbol]);

  return (
    <div className="mini-chart-root">
      <div className="mini-chart-title">
        <span>{symbol}</span>
      </div>

      <canvas
        ref={canvasRef}
        width={300}
        height={140}
        className="mini-chart-canvas"
      />
    </div>
  );
};

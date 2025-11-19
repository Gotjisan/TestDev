import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import { getSnapshot } from "./quoteStore";

const app = express();

app.use(cors());
app.use(helmet());
app.use(compression());
app.use(express.json());

app.get("/api/quotes/snapshot", (req, res) => {
  const symbolsParam = (req.query.symbols as string) || "";
  const symbols = symbolsParam
    .split(",")
    .map(s => s.trim().toUpperCase())
    .filter(Boolean);

  if (!symbols.length) {
    return res.status(400).json({ error: "symbols query is required" });
  }

  const quotes = getSnapshot(symbols);
  res.json({ quotes });
});

export default app;

/**
 * Script นี้ไม่ได้ใช้ใน production โดยตรง
 * แต่เอาไว้เป็นตัวอย่าง "load script"
 * ที่ publish random quotes จาก CLI (ใช้ randomWalkUpdate)
 */

import { getAllSymbols, randomWalkUpdate } from "./quoteStore";

const symbols = getAllSymbols();
const ratePerSec = 50;
const tickMs = 1000 / ratePerSec;

console.log(`Starting load generator at ~${ratePerSec} updates/sec`);
console.log(`Symbols: ${symbols.join(", ")}`);

setInterval(() => {
  const sym = symbols[Math.floor(Math.random() * symbols.length)];
  const q = randomWalkUpdate(sym);
  console.log(`${q.ts} ${q.symbol} ${q.price}`);
}, tickMs);

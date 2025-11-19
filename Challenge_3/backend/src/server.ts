import http from "http";
import app from "./app";
import { QuoteHub } from "./quotePublisher";

const PORT = 3001;

const server = http.createServer(app);

// attach WebSocket hub on /ws/quotes
new QuoteHub(server);

server.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
  console.log(`WebSocket ws://localhost:${PORT}/ws/quotes`);
});

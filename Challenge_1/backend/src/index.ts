import dotenv from "dotenv";
dotenv.config();

import http from "http";
import app from "./app";

const port = Number(process.env.PORT || 3001);

const server = http.createServer(app);
server.setTimeout(30000);

server.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});

import express from "express";
import cors from "cors";
import compression from "compression";
import helmet from "helmet";
import treeRoutes from "./routes/treeRoutes";
import { seedTree } from "./treeStore";

const app = express();

app.use(cors());
app.use(helmet());
app.use(compression());
app.use(express.json());

// seed tree
app.post("/dev/seed", (req, res) => {
  const breadth = Number(req.query.breadth || 20);
  const depth = Number(req.query.depth || 5);

  seedTree(breadth, depth);

  res.json({ message: "OK", breadth, depth });
});

app.use("/api", treeRoutes);

export default app;

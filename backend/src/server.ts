import express from "express";
import cors from "cors";
import { config } from "./config/env";
import { logger } from "./config/logger";
import { traceRoutes } from "./features/traces/trace.routes";
import { pipelineRoutes } from "./features/pipeline/pipeline.routes";

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" })); // Large payload support for big traces

// Routes
app.use("/traces", traceRoutes);
app.use("/pipeline", pipelineRoutes);

// Health Check
app.get("/health", (req, res) => {
  res.json({ status: "ok", version: "1.0.0" });
});

// Start Server
app.listen(config.port, () => {
  logger.info(`Server running on http://localhost:${config.port}`);
});

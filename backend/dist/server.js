"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const env_1 = require("./config/env");
const logger_1 = require("./config/logger");
const trace_routes_1 = require("./features/traces/trace.routes");
const app = (0, express_1.default)();
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: "50mb" })); // Large payload support for big traces
// Routes
app.use("/traces", trace_routes_1.traceRoutes);
// Health Check
app.get("/health", (req, res) => {
    res.json({ status: "ok", version: "1.0.0" });
});
// Start Server
app.listen(env_1.config.port, () => {
    logger_1.logger.info(`Server running on http://localhost:${env_1.config.port}`);
});

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.traceRoutes = void 0;
const express_1 = require("express");
const TraceController_1 = require("./controllers/TraceController");
const TraceService_1 = require("./services/TraceService");
const TraceRepository_1 = require("./repositories/TraceRepository");
// Composition Root for Traces Feature
// Dependency Injection happening here (or could be in a DI container)
const repository = new TraceRepository_1.InMemoryTraceRepository();
const service = new TraceService_1.TraceService(repository);
const controller = new TraceController_1.TraceController(service);
const router = (0, express_1.Router)();
router.post("/", controller.create);
router.get("/", controller.getAll);
router.get("/:id", controller.getOne);
exports.traceRoutes = router;

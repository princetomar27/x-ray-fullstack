import { Router } from "express";
import { TraceController } from "./controllers/TraceController";
import { TraceService } from "./services/TraceService";
import { InMemoryTraceRepository } from "./repositories/TraceRepository";

// Composition Root for Traces Feature
// Dependency Injection happening here (or could be in a DI container)
const repository = new InMemoryTraceRepository();
const service = new TraceService(repository);
const controller = new TraceController(service);

const router = Router();

router.post("/", controller.create);
router.get("/", controller.getAll);
router.get("/:id", controller.getOne);

export const traceRoutes = router;

import { Router } from "express";
import { PipelineController } from "./controllers/PipelineController";

const router = Router();
const controller = new PipelineController();

router.post("/run", controller.run);

export const pipelineRoutes = router;

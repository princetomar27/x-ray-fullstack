import { Request, Response } from "express";
import { TraceService } from "../services/TraceService";
import { Trace } from "../models/Trace";

export class TraceController {
  constructor(private traceService: TraceService) {}

  create = async (req: Request, res: Response) => {
    const trace: Trace = req.body; // In real app, DTO validation happens in middleware
    const result = await this.traceService.createTrace(trace);

    if (result.success) {
      res.status(201).json({ success: true, id: trace.id });
    } else {
      const error = result.error as any;
      // Safe casting for simplified demo, in real app ErrorHandler middleware handles this
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  };

  getOne = async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await this.traceService.getTrace(id);

    if (result.success) {
      res.json(result.value);
    } else {
      const error = result.error as any;
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  };

  getAll = async (req: Request, res: Response) => {
    const result = await this.traceService.getAllTraces();
    if (result.success) {
      res.json(result.value);
    } else {
      res.status(500).json({ error: "Internal Server Error" });
    }
  };
}

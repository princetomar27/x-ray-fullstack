"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TraceController = void 0;
class TraceController {
    constructor(traceService) {
        this.traceService = traceService;
        this.create = async (req, res) => {
            const trace = req.body; // In real app, DTO validation happens in middleware
            const result = await this.traceService.createTrace(trace);
            if (result.success) {
                res.status(201).json({ success: true, id: trace.id });
            }
            else {
                const error = result.error;
                // Safe casting for simplified demo, in real app ErrorHandler middleware handles this
                res.status(error.statusCode || 500).json({ error: error.message });
            }
        };
        this.getOne = async (req, res) => {
            const { id } = req.params;
            const result = await this.traceService.getTrace(id);
            if (result.success) {
                res.json(result.value);
            }
            else {
                const error = result.error;
                res.status(error.statusCode || 500).json({ error: error.message });
            }
        };
        this.getAll = async (req, res) => {
            const result = await this.traceService.getAllTraces();
            if (result.success) {
                res.json(result.value);
            }
            else {
                res.status(500).json({ error: "Internal Server Error" });
            }
        };
    }
}
exports.TraceController = TraceController;

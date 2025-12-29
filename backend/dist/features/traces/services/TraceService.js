"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TraceService = void 0;
const Result_1 = require("../../../core/Result");
const AppError_1 = require("../../../core/AppError");
class TraceService {
    constructor(traceRepository) {
        this.traceRepository = traceRepository;
    }
    async createTrace(trace) {
        try {
            // Logic: Validate structure if needed (DTO should catch most), check ID collision?
            await this.traceRepository.save(trace);
            return Result_1.Result.ok(undefined);
        }
        catch (err) {
            return Result_1.Result.fail(new AppError_1.AppError("Failed to save trace", 500));
        }
    }
    async getTrace(id) {
        const trace = await this.traceRepository.findById(id);
        if (!trace) {
            return Result_1.Result.fail(new AppError_1.AppError("Trace not found", 404));
        }
        return Result_1.Result.ok(trace);
    }
    async getAllTraces() {
        const traces = await this.traceRepository.findAll();
        return Result_1.Result.ok(traces);
    }
}
exports.TraceService = TraceService;

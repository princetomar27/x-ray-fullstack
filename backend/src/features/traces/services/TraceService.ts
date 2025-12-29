import { ITraceRepository } from "../repositories/TraceRepository";
import { Trace } from "../models/Trace";
import { Result } from "../../../core/Result";
import { AppError } from "../../../core/AppError";

export class TraceService {
  constructor(private traceRepository: ITraceRepository) {}

  async createTrace(trace: Trace): Promise<Result<void>> {
    try {
      // Logic: Validate structure if needed (DTO should catch most), check ID collision?
      await this.traceRepository.save(trace);
      return Result.ok(undefined);
    } catch (err) {
      return Result.fail(new AppError("Failed to save trace", 500));
    }
  }

  async getTrace(id: string): Promise<Result<Trace>> {
    const trace = await this.traceRepository.findById(id);
    if (!trace) {
      return Result.fail(new AppError("Trace not found", 404));
    }
    return Result.ok(trace);
  }

  async getAllTraces(): Promise<Result<Trace[]>> {
    const traces = await this.traceRepository.findAll();
    return Result.ok(traces);
  }
}

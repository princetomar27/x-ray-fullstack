import { Trace } from "../models/Trace";

export interface ITraceRepository {
  save(trace: Trace): Promise<void>;
  findById(id: string): Promise<Trace | null>;
  findAll(): Promise<Trace[]>;
}

// In-Memory Implementation for V1
export class InMemoryTraceRepository implements ITraceRepository {
  private traces: Map<string, Trace> = new Map();

  async save(trace: Trace): Promise<void> {
    this.traces.set(trace.id, trace);
  }

  async findById(id: string): Promise<Trace | null> {
    return this.traces.get(id) || null;
  }

  async findAll(): Promise<Trace[]> {
    return Array.from(this.traces.values()).sort(
      (a, b) => b.startTime - a.startTime
    );
  }
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InMemoryTraceRepository = void 0;
// In-Memory Implementation for V1
class InMemoryTraceRepository {
    constructor() {
        this.traces = new Map();
    }
    async save(trace) {
        this.traces.set(trace.id, trace);
    }
    async findById(id) {
        return this.traces.get(id) || null;
    }
    async findAll() {
        return Array.from(this.traces.values()).sort((a, b) => b.startTime - a.startTime);
    }
}
exports.InMemoryTraceRepository = InMemoryTraceRepository;

import axios from "axios";

interface StepResult<T> {
  output: T;
  reasoning?: string;
  metadata?: Record<string, any>;
}

export interface XRayStep {
  id: string;
  name: string;
  step: string;
  input: any;
  output: any;
  reasoning?: string;
  metadata?: Record<string, any>;
  startTime: number;
  endTime: number;
  status: "success" | "failure";
  children: XRayStep[];
}

export interface XRayTrace {
  id: string;
  name: string;
  startTime: number;
  endTime?: number;
  steps: XRayStep[];
  metadata?: Record<string, any>;
}

class XRayClient {
  private currentTrace: XRayTrace | null = null;
  private backendUrl: string;

  constructor(backendUrl: string = "http://localhost:4000") {
    this.backendUrl = backendUrl;
  }

  startTrace(name: string): string {
    const traceId = `trace-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    this.currentTrace = {
      id: traceId,
      name,
      startTime: Date.now(),
      steps: [],
    };
    return traceId;
  }

  async recordStep<T>(
    name: string,
    fn: () => Promise<StepResult<T>>,
    input: any
  ): Promise<T> {
    if (!this.currentTrace) {
      throw new Error("No active trace. Call startTrace() first.");
    }

    const stepId = `step-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    const startTime = Date.now();

    try {
      const { output, reasoning, metadata } = await fn();
      const endTime = Date.now();

      const step: XRayStep = {
        id: stepId,
        name,
        step: name.toLowerCase().replace(/\s+/g, "_"),
        input,
        output,
        reasoning,
        metadata,
        startTime,
        endTime,
        status: "success",
        children: [],
      };

      this.currentTrace.steps.push(step);
      return output;
    } catch (error: any) {
      const endTime = Date.now();
      const step: XRayStep = {
        id: stepId,
        name,
        step: name.toLowerCase().replace(/\s+/g, "_"),
        input,
        output: { error: error.message },
        reasoning: "Step failed with error",
        startTime,
        endTime,
        status: "failure",
        children: [],
      };

      this.currentTrace.steps.push(step);
      throw error;
    }
  }

  async endTrace(): Promise<void> {
    if (!this.currentTrace) {
      throw new Error("No active trace found");
    }

    this.currentTrace.endTime = Date.now();

    try {
      await axios.post(`${this.backendUrl}/traces`, this.currentTrace);
      console.log(`✅ Trace sent to backend: ${this.currentTrace.id}`);
    } catch (error: any) {
      console.error("❌ Failed to send trace:", error.message);
    }

    this.currentTrace = null;
  }
}

export default XRayClient;

export interface Trace {
  id: string;
  name: string;
  startTime: number;
  endTime?: number;
  steps: TraceStep[];
  metadata?: Record<string, any>;
}

export interface TraceStep {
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
  children: TraceStep[];
  parentId?: string;
}

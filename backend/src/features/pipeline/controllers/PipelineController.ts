import { Request, Response } from "express";
import { CompetitorPipelineService } from "../services/CompetitorPipelineService";

export class PipelineController {
  private service: CompetitorPipelineService;

  constructor() {
    this.service = new CompetitorPipelineService();
  }

  run = async (req: Request, res: Response) => {
    try {
      const { productTitle, minPrice, maxPrice, minRating } = req.body;

      if (!productTitle) {
        return res.status(400).json({ error: "productTitle is required" });
      }

      const traceId = await this.service.runPipeline({
        productTitle,
        minPrice: Number(minPrice),
        maxPrice: Number(maxPrice),
        minRating: Number(minRating),
      });

      res.status(200).json({ success: true, traceId });
    } catch (error: any) {
      console.error("Pipeline run failed:", error);
      res.status(500).json({ error: error.message || "Pipeline execution failed" });
    }
  };
}

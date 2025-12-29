import XRayClient from "../../../sdk/XRayClient";

export interface PipelineInput {
  productTitle: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
}

// Mock product data (moved from demo.ts)
const MOCK_PRODUCTS = [
  {
    asin: "B0COMP01",
    title: "HydroFlask 32oz Wide Mouth",
    price: 44.99,
    rating: 4.5,
    reviews: 8932,
  },
  {
    asin: "B0COMP02",
    title: "Yeti Rambler 26oz",
    price: 34.99,
    rating: 4.4,
    reviews: 5621,
  },
  {
    asin: "B0COMP03",
    title: "Generic Water Bottle",
    price: 8.99,
    rating: 3.2,
    reviews: 45,
  },
  {
    asin: "B0COMP04",
    title: "Bottle Cleaning Brush Set",
    price: 12.99,
    rating: 4.6,
    reviews: 3421,
  },
  {
    asin: "B0COMP05",
    title: "Replacement Lid for HydroFlask",
    price: 5.99,
    rating: 4.3,
    reviews: 120,
  },
  {
    asin: "B0COMP07",
    title: "Stanley Adventure Quencher",
    price: 35.0,
    rating: 4.3,
    reviews: 4102,
  },
];

export class CompetitorPipelineService {
  private xray: XRayClient;

  constructor() {
    // In a real app, URL might come from config
    this.xray = new XRayClient("http://localhost:4000");
  }

  async runPipeline(input: PipelineInput): Promise<string> {
    const referenceProduct = {
      title: input.productTitle,
      price: 29.99, // Assumption for demo
    };

    const traceId = this.xray.startTrace("Competitor Selection Pipeline");

    try {
      const keywords = await this.generateKeywords(referenceProduct);
      const candidates = await this.searchCandidates(keywords);
      const filtered = await this.applyFilters(candidates, referenceProduct, input);
      const verified = await this.llmRelevance(filtered);
      const result = await this.rankAndSelect(verified);

      await this.xray.endTrace();
      return traceId;
    } catch (error: any) {
      console.error("❌ Pipeline failed:", error.message);
      await this.xray.endTrace();
      throw error;
    }
  }

  private async generateKeywords(product: any) {
    return this.xray.recordStep(
      "Keyword Generation",
      async () => {
        await this.sleep(300);

        const keywords = [
          product.title.split(" ").slice(0, 3).join(" "),
          "vacuum insulated bottle 32oz",
        ];

        return {
          output: keywords,
          reasoning: `Extracted key product attributes from "${product.title}"`,
          metadata: { model: "gpt-4-mock" },
        };
      },
      { product }
    );
  }

  private async searchCandidates(keywords: string[]) {
    return this.xray.recordStep(
      "Candidate Search",
      async () => {
        await this.sleep(500);

        return {
          output: MOCK_PRODUCTS,
          reasoning: `Found ${
            MOCK_PRODUCTS.length
          } candidates for keywords: ${keywords.join(", ")}`,
          metadata: { total_results: MOCK_PRODUCTS.length },
        };
      },
      { keywords }
    );
  }

  private async applyFilters(candidates: any[], referenceProduct: any, input: PipelineInput) {
    const minPrice = input.minPrice ?? 10;
    const maxPrice = input.maxPrice ?? 60;
    const minRating = input.minRating ?? 3.8;

    return this.xray.recordStep(
      "Apply Filters",
      async () => {
        const results: any[] = [];
        const passed: any[] = [];

        for (const c of candidates) {
          const checks = {
            price: c.price >= minPrice && c.price <= maxPrice,
            rating: c.rating >= minRating,
          };

          const qualified = checks.price && checks.rating;
          if (qualified) passed.push(c);

          results.push({
            asin: c.asin,
            title: c.title,
            checks,
            qualified,
          });
        }

        return {
          output: passed,
          reasoning: `Filtered ${candidates.length} down to ${passed.length}. Criteria: Price $${minPrice}-$${maxPrice}, Rating >= ${minRating}`,
          metadata: { evaluations: results },
        };
      },
      { candidate_count: candidates.length, referenceProduct, filters: { minPrice, maxPrice, minRating } }
    );
  }

  private async llmRelevance(candidates: any[]) {
    return this.xray.recordStep(
      "LLM Relevance Evaluation",
      async () => {
        await this.sleep(400);
        const verified = candidates.filter(
          (c: any) => !c.title.includes("Brush") && !c.title.includes("Lid")
        );

        return {
          output: verified,
          reasoning: `LLM removed ${
            candidates.length - verified.length
          } false positives (accessories)`,
          metadata: { removed_count: candidates.length - verified.length },
        };
      },
      { candidates_count: candidates.length }
    );
  }

  private async rankAndSelect(candidates: any[]) {
    return this.xray.recordStep(
      "Rank and Select",
      async () => {
        if (candidates.length === 0) {
          return { output: null, reasoning: "No candidates to rank" };
        }

        const scored = candidates
          .map((c: any) => ({ ...c, score: c.reviews * c.rating }))
          .sort((a: any, b: any) => b.score - a.score);

        const winner = scored[0];

        return {
          output: winner,
          reasoning: `Selected ${winner.title} with score ${winner.score.toFixed(
            0
          )}`,
          metadata: {
            ranking: scored.map((s: any) => ({ asin: s.asin, score: s.score })),
          },
        };
      },
      { candidates_count: candidates.length }
    );
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

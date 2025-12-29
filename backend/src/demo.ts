import XRayClient from "./sdk/XRayClient";

// Mock product data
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

const xray = new XRayClient("http://localhost:4000");

async function generateKeywords(product: any) {
  return xray.recordStep(
    "Keyword Generation",
    async () => {
      await sleep(500); // Simulate LLM latency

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

async function searchCandidates(keywords: string[]) {
  return xray.recordStep(
    "Candidate Search",
    async () => {
      await sleep(800);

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

async function applyFilters(candidates: any[], referenceProduct: any) {
  return xray.recordStep(
    "Apply Filters",
    async () => {
      const results: any[] = [];
      const passed: any[] = [];

      for (const c of candidates) {
        const checks = {
          price: c.price >= 10 && c.price <= 60,
          rating: c.rating >= 3.8,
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
        reasoning: `Filtered ${candidates.length} down to ${passed.length}. Criteria: Price $10-$60, Rating >= 3.8`,
        metadata: { evaluations: results },
      };
    },
    { candidate_count: candidates.length, referenceProduct }
  );
}

async function llmRelevance(candidates: any[]) {
  return xray.recordStep(
    "LLM Relevance Evaluation",
    async () => {
      await sleep(600);
      const verified = candidates.filter(
        (c) => !c.title.includes("Brush") && !c.title.includes("Lid")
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

async function rankAndSelect(candidates: any[]) {
  return xray.recordStep(
    "Rank and Select",
    async () => {
      if (candidates.length === 0) {
        return { output: null, reasoning: "No candidates to rank" };
      }

      const scored = candidates
        .map((c) => ({ ...c, score: c.reviews * c.rating }))
        .sort((a, b) => b.score - a.score);

      const winner = scored[0];

      return {
        output: winner,
        reasoning: `Selected ${winner.title} with score ${winner.score.toFixed(
          0
        )}`,
        metadata: {
          ranking: scored.map((s) => ({ asin: s.asin, score: s.score })),
        },
      };
    },
    { candidates_count: candidates.length }
  );
}

async function runPipeline() {
  console.log("🚀 Starting Competitor Selection Pipeline...\n");

  const referenceProduct = {
    title: "Stainless Steel Water Bottle 32oz Insulated",
    price: 29.99,
  };

  xray.startTrace("Competitor Selection Pipeline");

  try {
    const keywords = await generateKeywords(referenceProduct);
    const candidates = await searchCandidates(keywords);
    const filtered = await applyFilters(candidates, referenceProduct);
    const verified = await llmRelevance(filtered);
    const result = await rankAndSelect(verified);

    console.log(`\n✅ Pipeline Complete!`);
    console.log(`Selected: ${result?.title || "No result"}`);

    await xray.endTrace();
    console.log("\n📊 View the trace at: http://localhost:3000\n");
  } catch (error: any) {
    console.error("❌ Pipeline failed:", error.message);
    await xray.endTrace();
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Run the demo
runPipeline();

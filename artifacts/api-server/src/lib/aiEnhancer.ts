import { openai } from "@workspace/integrations-openai-ai-server";
import type { AnalysisResult, ProductType } from "./nlpAnalyzer.js";

interface AIEnhancement {
  productScore: number;
  summary: string;
  pros: string[];
  cons: string[];
}

export async function enhanceWithAI(
  productName: string | undefined,
  reviews: string[],
  baseResult: AnalysisResult
): Promise<AIEnhancement> {
  const productType: ProductType = baseResult.productType;
  const product = productName || (productType === "app" ? "this app" : "this product");
  const reviewSample = reviews.slice(0, 60).join("\n---\n");

  const featureSummary = baseResult.featureInsights
    .slice(0, 8)
    .map(f => `${f.feature}: ${f.sentiment} (${f.mentions} mentions)`)
    .join(", ");

  const posPercent = Math.round(baseResult.overallSentiment.positive * 100);
  const negPercent = Math.round(baseResult.overallSentiment.negative * 100);
  const neutralPercent = Math.round(baseResult.overallSentiment.neutral * 100);

  const typeContext = productType === "app"
    ? `This is a SOFTWARE APP / DIGITAL SERVICE. Focus on app-specific aspects: UI/UX, performance, ads, subscription model, features, content library, bugs, updates, account management, notifications, and customer support. Do NOT mention physical attributes like battery life, heating, or build quality.`
    : `This is a PHYSICAL PRODUCT. Focus on product-specific aspects: build quality, materials, performance, battery life, display, camera, sound, design, price/value, shipping, and warranty. Do NOT mention app-specific concepts like subscriptions, ads, or software updates.`;

  const prompt = `You are an expert analyst. Analyze the following customer reviews for "${product}" and return a JSON object.

PRODUCT TYPE: ${productType === "app" ? "Software App / Digital Service" : "Physical Product"}
${typeContext}

SENTIMENT STATS (pre-computed):
- Positive: ${posPercent}%
- Negative: ${negPercent}%  
- Neutral: ${neutralPercent}%
- Total reviews: ${reviews.length}

DETECTED FEATURES: ${featureSummary}

CUSTOMER REVIEWS (sample of up to 60):
${reviewSample}

Return ONLY valid JSON with this exact structure:
{
  "productScore": <number 0.0-10.0, one decimal place, based on overall quality and sentiment>,
  "summary": "<2-3 sentence executive summary, professional tone, specific and insightful>",
  "pros": ["<specific pro 1>", "<specific pro 2>", ...],
  "cons": ["<specific con 1>", "<specific con 2>", ...]
}

Rules:
- productScore: 0=terrible, 5=average, 10=perfect. Be honest and nuanced.
- pros: 3-6 specific, concrete positives customers mention most. Start each with a strong verb or noun.
- cons: 3-6 specific, concrete negatives. Only include real issues from reviews.
- summary: Mention the top highlight and main concern. Be concise and professional.
- Return ONLY the JSON, no markdown, no explanation.`;

  const response = await openai.chat.completions.create({
    model: "gpt-5-mini",
    max_completion_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const content = response.choices[0]?.message?.content ?? "";

  try {
    const jsonStr = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const parsed = JSON.parse(jsonStr);

    return {
      productScore: Math.min(10, Math.max(0, Number(parsed.productScore) || 5)),
      summary: String(parsed.summary || baseResult.summary),
      pros: Array.isArray(parsed.pros) ? parsed.pros.map(String).slice(0, 8) : baseResult.pros,
      cons: Array.isArray(parsed.cons) ? parsed.cons.map(String).slice(0, 8) : baseResult.cons,
    };
  } catch {
    const posScore = baseResult.overallSentiment.positive;
    const negScore = baseResult.overallSentiment.negative;
    const fallbackScore = Math.round((posScore * 10 - negScore * 3 + 5) * 10) / 10;
    return {
      productScore: Math.min(10, Math.max(0, fallbackScore)),
      summary: baseResult.summary,
      pros: baseResult.pros,
      cons: baseResult.cons,
    };
  }
}

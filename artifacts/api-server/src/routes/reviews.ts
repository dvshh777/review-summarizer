import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { reviewSessionsTable } from "@workspace/db/schema";
import { eq, desc, count } from "drizzle-orm";
import { analyzeReviews } from "../lib/nlpAnalyzer.js";
import { enhanceWithAI } from "../lib/aiEnhancer.js";
import { fetchStoreReviews } from "../lib/storeFetcher.js";
import { z } from "zod/v4";

const router: IRouter = Router();

const analyzeRequestSchema = z.object({
  productName: z.string().optional(),
  reviews: z.array(z.string().min(1)).min(1),
  productType: z.enum(["app", "product"]).optional(),
});

const historyQuerySchema = z.object({
  limit: z.coerce.number().int().positive().default(10),
  offset: z.coerce.number().int().min(0).default(0),
});

router.post("/analyze", async (req, res) => {
  const parsed = analyzeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { productName, reviews, productType } = parsed.data;

  const baseResult = analyzeReviews(productName, reviews, productType);

  let productScore = Math.round(
    Math.min(10, Math.max(0, baseResult.overallSentiment.positive * 10 - baseResult.overallSentiment.negative * 3 + 5)) * 10
  ) / 10;
  let finalSummary = baseResult.summary;
  let finalPros = baseResult.pros;
  let finalCons = baseResult.cons;

  try {
    const aiEnhancement = await enhanceWithAI(productName, reviews, baseResult);
    productScore = aiEnhancement.productScore;
    finalSummary = aiEnhancement.summary;
    finalPros = aiEnhancement.pros;
    finalCons = aiEnhancement.cons;
  } catch (err) {
    req.log.warn({ err }, "AI enhancement failed, falling back to rule-based results");
  }

  const [session] = await db
    .insert(reviewSessionsTable)
    .values({
      productName: productName ?? null,
      totalReviews: baseResult.totalReviews,
      productScore,
      overallSentiment: baseResult.overallSentiment,
      pros: finalPros,
      cons: finalCons,
      featureInsights: baseResult.featureInsights,
      reviewSentiments: baseResult.reviewSentiments,
      summary: finalSummary,
    })
    .returning();

  res.json({
    sessionId: session.id,
    productName: session.productName,
    totalReviews: baseResult.totalReviews,
    productScore,
    overallSentiment: baseResult.overallSentiment,
    pros: finalPros,
    cons: finalCons,
    featureInsights: baseResult.featureInsights,
    reviewSentiments: baseResult.reviewSentiments,
    summary: finalSummary,
    analyzedAt: session.createdAt,
  });
});

router.get("/history", async (req, res) => {
  const parsed = historyQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { limit, offset } = parsed.data;

  const [sessions, [{ value: total }]] = await Promise.all([
    db
      .select()
      .from(reviewSessionsTable)
      .orderBy(desc(reviewSessionsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ value: count() }).from(reviewSessionsTable),
  ]);

  res.json({
    sessions: sessions.map(s => ({
      id: s.id,
      productName: s.productName,
      totalReviews: s.totalReviews,
      productScore: s.productScore,
      overallSentiment: s.overallSentiment,
      pros: s.pros,
      cons: s.cons,
      featureInsights: s.featureInsights,
      reviewSentiments: s.reviewSentiments,
      summary: s.summary,
      createdAt: s.createdAt,
    })),
    total: Number(total),
    limit,
    offset,
  });
});

router.get("/history/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [session] = await db
    .select()
    .from(reviewSessionsTable)
    .where(eq(reviewSessionsTable.id, id));

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.json({
    id: session.id,
    productName: session.productName,
    totalReviews: session.totalReviews,
    productScore: session.productScore,
    overallSentiment: session.overallSentiment,
    pros: session.pros,
    cons: session.cons,
    featureInsights: session.featureInsights,
    reviewSentiments: session.reviewSentiments,
    summary: session.summary,
    createdAt: session.createdAt,
  });
});

const fetchStoreSchema = z.object({
  url: z.string().min(1),
  maxReviews: z.coerce.number().int().min(10).max(200).default(100),
});

router.post("/fetch-from-store", async (req, res) => {
  const parsed = fetchStoreSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please provide a valid store URL." });
    return;
  }

  try {
    const result = await fetchStoreReviews(parsed.data.url, parsed.data.maxReviews);
    res.json(result);
  } catch (err: any) {
    res.status(422).json({ error: err.message ?? "Failed to fetch reviews from store." });
  }
});

router.delete("/history/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [deleted] = await db
    .delete(reviewSessionsTable)
    .where(eq(reviewSessionsTable.id, id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.json({ success: true, message: "Session deleted" });
});

export default router;

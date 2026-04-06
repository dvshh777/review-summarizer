import { pgTable, text, serial, integer, real, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reviewSessionsTable = pgTable("review_sessions", {
  id: serial("id").primaryKey(),
  productName: text("product_name"),
  totalReviews: integer("total_reviews").notNull(),
  productScore: real("product_score").notNull().default(5),
  overallSentiment: jsonb("overall_sentiment").notNull(),
  pros: jsonb("pros").notNull(),
  cons: jsonb("cons").notNull(),
  featureInsights: jsonb("feature_insights").notNull(),
  reviewSentiments: jsonb("review_sentiments").notNull(),
  summary: text("summary").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertReviewSessionSchema = createInsertSchema(reviewSessionsTable).omit({ id: true, createdAt: true });
export type InsertReviewSession = z.infer<typeof insertReviewSessionSchema>;
export type ReviewSession = typeof reviewSessionsTable.$inferSelect;

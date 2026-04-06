const POSITIVE_WORDS = new Set([
  "excellent", "amazing", "great", "good", "fantastic", "wonderful", "outstanding",
  "superb", "perfect", "love", "loved", "awesome", "best", "brilliant", "exceptional",
  "impressive", "incredible", "magnificent", "marvelous", "phenomenal", "remarkable",
  "terrific", "top", "superior", "fast", "quick", "smooth", "easy", "nice", "solid",
  "reliable", "durable", "comfortable", "beautiful", "gorgeous", "stunning", "crisp",
  "clear", "sharp", "bright", "vibrant", "efficient", "powerful", "responsive", "long",
  "extended", "value", "worth", "recommend", "recommended", "happy", "satisfied", "pleased",
  "delighted", "enjoy", "enjoyed", "works", "worked", "performs", "performing",
  "handy", "convenient", "affordable", "sleek", "lightweight", "premium",
  "accurate", "precise", "robust", "sturdy", "elegant", "slim", "thin", "innovative",
]);

const NEGATIVE_WORDS = new Set([
  "bad", "terrible", "awful", "horrible", "poor", "worst", "disappointing", "disappointed",
  "useless", "broken", "defective", "faulty", "slow", "laggy", "sluggish", "heavy",
  "bulky", "ugly", "cheap", "flimsy", "fragile", "unreliable", "inconsistent", "noisy",
  "loud", "dim", "dark", "blurry", "fuzzy", "grainy", "pixelated", "washed", "weak",
  "short", "drains", "drain", "overheats", "overheating", "hot", "burning", "crashes",
  "crash", "freezes", "freeze", "glitches", "glitch", "bugs", "buggy", "issue", "issues",
  "problem", "problems", "trouble", "difficult", "hard", "confusing", "complicated",
  "frustrating", "annoying", "waste", "expensive", "overpriced", "not", "no", "never",
  "cannot", "can't", "won't", "doesn't", "don't", "isn't", "aren't", "wasn't", "weren't",
  "average", "mediocre", "subpar", "lacking", "missing", "absence", "without",
  "disappoints", "regret", "return", "returned", "refund", "broken", "stops", "stopped",
]);

const APP_FEATURES = [
  { name: "user interface", keywords: ["ui", "ux", "interface", "layout", "navigation", "menu", "dashboard", "intuitive", "easy to use", "user friendly", "design", "look", "looks"] },
  { name: "performance & speed", keywords: ["performance", "speed", "fast", "slow", "lag", "laggy", "smooth", "responsive", "loading", "load", "buffer", "buffering", "crash", "crashes", "freeze", "freezes", "stable", "stability", "runs"] },
  { name: "ads & subscription", keywords: ["ads", "ad", "advertisement", "advertisements", "subscription", "premium", "free", "paid", "paywall", "upgrade", "plan", "pricing", "price", "cost", "expensive", "worth", "value", "money"] },
  { name: "features & content", keywords: ["feature", "features", "content", "playlist", "library", "catalog", "collection", "offline", "download", "downloads", "recommendations", "discover", "search", "algorithm", "shuffle", "queue", "explore"] },
  { name: "audio & video quality", keywords: ["quality", "sound", "audio", "music", "video", "streaming", "resolution", "bitrate", "bass", "treble", "volume", "clear", "crisp", "hd", "4k", "stream"] },
  { name: "account & login", keywords: ["account", "login", "sign in", "sign up", "register", "password", "email", "profile", "sync", "backup", "restore", "data", "log in"] },
  { name: "notifications", keywords: ["notification", "notifications", "alert", "alerts", "push", "spam", "reminder", "reminders", "ping", "pop up"] },
  { name: "updates & bugs", keywords: ["update", "updates", "bug", "bugs", "buggy", "glitch", "glitches", "fix", "fixed", "patch", "issue", "issues", "error", "errors", "broken", "version"] },
  { name: "customer support", keywords: ["support", "customer service", "help", "helpline", "response", "refund", "contact", "feedback", "complaint", "service"] },
];

const PRODUCT_FEATURES = [
  { name: "battery life", keywords: ["battery", "battery life", "charge", "charging", "drain", "lasts", "hours", "battery drain", "power"] },
  { name: "camera", keywords: ["camera", "photo", "photos", "picture", "pictures", "image", "images", "shot", "shots", "lens", "zoom", "selfie", "video recording"] },
  { name: "display & screen", keywords: ["display", "screen", "brightness", "color", "colors", "panel", "refresh rate", "amoled", "oled", "resolution", "monitor"] },
  { name: "performance", keywords: ["performance", "speed", "fast", "slow", "processing", "processor", "cpu", "chip", "runs", "smooth", "lag", "laggy", "responsive"] },
  { name: "build & design", keywords: ["design", "build", "look", "looks", "feel", "feels", "quality", "material", "premium", "sleek", "slim", "thin", "light", "lightweight", "heavy", "bulky", "compact", "durable", "sturdy"] },
  { name: "price & value", keywords: ["price", "value", "worth", "cost", "expensive", "cheap", "affordable", "overpriced", "budget", "money"] },
  { name: "sound quality", keywords: ["sound", "speaker", "speakers", "audio", "music", "bass", "treble", "headphone", "noise", "volume", "acoustic"] },
  { name: "storage & memory", keywords: ["storage", "memory", "ram", "space", "internal", "microsd", "expandable", "gb", "tb"] },
  { name: "connectivity", keywords: ["wifi", "bluetooth", "5g", "4g", "network", "signal", "connection", "connectivity", "internet", "wireless"] },
  { name: "heating", keywords: ["heat", "heating", "hot", "warm", "temperature", "overheat", "overheating"] },
  { name: "shipping & service", keywords: ["shipping", "delivery", "arrived", "packaging", "package", "box", "warranty", "return", "refund", "customer service", "support"] },
];

// Keywords that strongly indicate a software app
const APP_NAME_SIGNALS = new Set([
  "app", "application", "software", "platform", "service", "tool", "bot", "plugin",
  "extension", "saas", "web app", "webapp", "api", "suite", "system", "portal",
  "spotify", "netflix", "instagram", "twitter", "facebook", "whatsapp", "snapchat",
  "tiktok", "youtube", "discord", "slack", "zoom", "notion", "trello", "figma",
  "gmail", "outlook", "dropbox", "uber", "airbnb", "amazon", "flipkart", "swiggy",
  "zomato", "duolingo", "canva", "shopify", "wordpress", "linkedin", "reddit", "twitch",
]);

// Keywords that strongly indicate a physical product
const PRODUCT_NAME_SIGNALS = new Set([
  "headphones", "earbuds", "earphones", "speaker", "speakers", "laptop", "phone",
  "smartphone", "tablet", "watch", "camera", "tv", "television", "monitor", "keyboard",
  "mouse", "charger", "cable", "router", "printer", "vacuum", "blender", "mixer",
  "refrigerator", "washing machine", "microwave", "oven", "heater", "fan", "purifier",
  "mattress", "pillow", "chair", "bag", "backpack", "shoes", "jacket", "shirt",
  "book", "pen", "bottle", "case", "cover", "stand", "holder", "mount",
]);

export type ProductType = "app" | "product";

export function detectProductType(
  productName: string | undefined,
  reviews: string[]
): ProductType {
  const nameLower = (productName ?? "").toLowerCase();

  // Check product name for strong app signals
  for (const signal of APP_NAME_SIGNALS) {
    if (nameLower.includes(signal)) return "app";
  }

  // Check product name for strong product signals
  for (const signal of PRODUCT_NAME_SIGNALS) {
    if (nameLower.includes(signal)) return "product";
  }

  // Analyse review content for signals
  const allText = reviews.slice(0, 30).join(" ").toLowerCase();

  const appSignalCount = [
    "download", "install", "uninstall", "app store", "google play", "update", "version",
    "subscription", "ads", "login", "sign in", "account", "notification", "crash",
    "offline mode", "streaming", "playlist", "interface", "algorithm",
  ].filter(kw => allText.includes(kw)).length;

  const productSignalCount = [
    "unbox", "unboxing", "shipping", "delivery", "build quality", "weight", "charging port",
    "battery life", "camera", "screen", "display", "headphone", "earphone", "speaker",
    "material", "warranty", "durability", "noise cancellation", "wireless",
  ].filter(kw => allText.includes(kw)).length;

  return appSignalCount >= productSignalCount ? "app" : "product";
}

function tokenize(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(w => w.length > 1);
}

function scoreReviewSentiment(text: string): { score: number; label: "positive" | "negative" | "neutral" } {
  const words = tokenize(text);
  let posCount = 0;
  let negCount = 0;
  let negationActive = false;
  const negationWords = new Set(["not", "no", "never", "cannot", "can't", "won't", "doesn't", "don't", "isn't", "aren't", "wasn't", "weren't"]);

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (negationWords.has(word)) {
      negationActive = true;
      continue;
    }
    if (POSITIVE_WORDS.has(word)) {
      negationActive ? negCount++ : posCount++;
      negationActive = false;
    } else if (NEGATIVE_WORDS.has(word)) {
      negationActive ? posCount++ : negCount++;
      negationActive = false;
    } else {
      if (i > 0 && !negationWords.has(words[i - 1])) negationActive = false;
    }
  }

  const total = posCount + negCount;
  if (total === 0) return { score: 0, label: "neutral" };
  const score = (posCount - negCount) / total;
  if (score > 0.1) return { score, label: "positive" };
  if (score < -0.1) return { score, label: "negative" };
  return { score, label: "neutral" };
}

function extractFeatures(reviews: string[], productType: ProductType): Array<{
  feature: string;
  mentions: number;
  sentiment: "positive" | "negative" | "neutral";
  examples: string[];
}> {
  const featureSet = productType === "app" ? APP_FEATURES : PRODUCT_FEATURES;
  const featureMap = new Map<string, { posCount: number; negCount: number; examples: string[] }>();

  for (const review of reviews) {
    const lower = review.toLowerCase();
    for (const feat of featureSet) {
      const mentioned = feat.keywords.some(kw => lower.includes(kw));
      if (mentioned) {
        const entry = featureMap.get(feat.name) ?? { posCount: 0, negCount: 0, examples: [] };
        const { score } = scoreReviewSentiment(review);
        if (score > 0.1) entry.posCount++;
        else if (score < -0.1) entry.negCount++;
        if (entry.examples.length < 3) {
          entry.examples.push(review.length > 120 ? review.slice(0, 120) + "..." : review);
        }
        featureMap.set(feat.name, entry);
      }
    }
  }

  return Array.from(featureMap.entries())
    .map(([feature, { posCount, negCount, examples }]) => {
      const total = posCount + negCount;
      let sentiment: "positive" | "negative" | "neutral" = "neutral";
      if (total > 0) {
        const ratio = (posCount - negCount) / total;
        if (ratio > 0.1) sentiment = "positive";
        else if (ratio < -0.1) sentiment = "negative";
      }
      return { feature, mentions: total || 1, sentiment, examples };
    })
    .filter(f => f.mentions > 0)
    .sort((a, b) => b.mentions - a.mentions);
}

function extractProsAndCons(
  reviews: string[],
  featureInsights: Array<{ feature: string; sentiment: "positive" | "negative" | "neutral"; mentions: number }>
): { pros: string[]; cons: string[] } {
  const pros: string[] = [];
  const cons: string[] = [];

  for (const fi of featureInsights) {
    if (fi.sentiment === "positive") pros.push(capitalize(fi.feature));
    else if (fi.sentiment === "negative") cons.push(capitalize(fi.feature) + " issues");
  }

  const posReviews = reviews.filter(r => scoreReviewSentiment(r).label === "positive");
  const negReviews = reviews.filter(r => scoreReviewSentiment(r).label === "negative");

  if (posReviews.length > 0 && pros.length < 5) pros.push(`${posReviews.length} reviewers had a positive experience`);
  if (negReviews.length > 0 && cons.length < 5) cons.push(`${negReviews.length} reviewers reported issues`);

  return { pros: pros.slice(0, 6), cons: cons.slice(0, 6) };
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function generateSummary(
  productName: string | undefined,
  productType: ProductType,
  totalReviews: number,
  overallSentiment: { overall: string; positive: number; negative: number; neutral: number },
  featureInsights: Array<{ feature: string; sentiment: string; mentions: number }>,
  pros: string[],
  cons: string[]
): string {
  const product = productName || (productType === "app" ? "this app" : "this product");
  const sentLabel = overallSentiment.overall;
  const posPercent = Math.round(overallSentiment.positive * 100);
  const negPercent = Math.round(overallSentiment.negative * 100);
  const topFeatures = featureInsights.slice(0, 3).map(f => f.feature).join(", ");
  const topPros = pros.slice(0, 3).join(", ");
  const topCons = cons.slice(0, 3).join(", ");

  let summary = `Based on ${totalReviews} customer review${totalReviews !== 1 ? "s" : ""}, `;
  summary += `overall sentiment for ${product} is ${sentLabel} (${posPercent}% positive, ${negPercent}% negative). `;
  if (topFeatures) summary += `The most discussed aspects include: ${topFeatures}. `;
  if (topPros) summary += `Key strengths: ${topPros}. `;
  if (topCons) summary += `Main concerns: ${topCons}. `;

  return summary.trim();
}

export interface AnalysisResult {
  totalReviews: number;
  productType: ProductType;
  overallSentiment: {
    positive: number;
    negative: number;
    neutral: number;
    overall: "positive" | "negative" | "neutral";
  };
  pros: string[];
  cons: string[];
  featureInsights: Array<{
    feature: string;
    mentions: number;
    sentiment: "positive" | "negative" | "neutral";
    examples: string[];
  }>;
  reviewSentiments: Array<{
    text: string;
    sentiment: "positive" | "negative" | "neutral";
    score: number;
  }>;
  summary: string;
}

export function analyzeReviews(
  productName: string | undefined,
  reviews: string[],
  forceProductType?: ProductType
): AnalysisResult {
  const cleaned = reviews.map(r => r.trim()).filter(r => r.length > 0);

  const productType = forceProductType ?? detectProductType(productName, cleaned);

  const reviewSentiments = cleaned.map(text => {
    const { score, label } = scoreReviewSentiment(text);
    return { text, sentiment: label, score };
  });

  const posCount = reviewSentiments.filter(r => r.sentiment === "positive").length;
  const negCount = reviewSentiments.filter(r => r.sentiment === "negative").length;
  const neutralCount = reviewSentiments.filter(r => r.sentiment === "neutral").length;
  const total = cleaned.length;

  const positive = total > 0 ? posCount / total : 0;
  const negative = total > 0 ? negCount / total : 0;
  const neutral = total > 0 ? neutralCount / total : 0;

  let overall: "positive" | "negative" | "neutral" = "neutral";
  if (positive > negative && positive > neutral) overall = "positive";
  else if (negative > positive && negative > neutral) overall = "negative";

  const overallSentiment = { positive, negative, neutral, overall };

  const featureInsights = extractFeatures(cleaned, productType);
  const { pros, cons } = extractProsAndCons(cleaned, featureInsights);
  const summary = generateSummary(productName, productType, total, overallSentiment, featureInsights, pros, cons);

  return {
    totalReviews: total,
    productType,
    overallSentiment,
    pros,
    cons,
    featureInsights,
    reviewSentiments,
    summary,
  };
}

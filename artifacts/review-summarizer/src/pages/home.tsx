import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useAnalyzeReviews } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { Button, Card } from "@/components/ui-elements";
import {
  Sparkles, MessageSquare, AlertCircle, Loader2,
  UploadCloud, FileText, Store, CheckCircle2
} from "lucide-react";
import { getApiUrl } from "@/lib/api";

type InputMode = "paste" | "csv" | "store";

export default function Home() {
  const [productName, setProductName] = useState("");
  const [reviewsText, setReviewsText] = useState("");
  const [inputMode, setInputMode] = useState<InputMode>("paste");

  const [parsedReviews, setParsedReviews] = useState<string[]>([]);
  const [parsedColumn, setParsedColumn] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);

  const [storeUrl, setStoreUrl] = useState("");
  const [maxReviews, setMaxReviews] = useState(100);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchedReviews, setFetchedReviews] = useState<string[]>([]);
  const [fetchedAppName, setFetchedAppName] = useState<string>("");
  const [fetchedPlatform, setFetchedPlatform] = useState<string>("");
  const [fetchError, setFetchError] = useState<string>("");

  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { mutate: analyze, isPending, error } = useAnalyzeReviews({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: ["/api/reviews/history"] });
        setLocation(`/history/${data.sessionId}`);
      },
    },
  });

  const parseCSV = (text: string) => {
    const lines = text.split(/\r?\n/);
    if (lines.length < 2) return;
    const parseLine = (line: string) => {
      const result: string[] = [];
      let current = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '"') {
          if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
          else { inQuotes = !inQuotes; }
        } else if (line[i] === "," && !inQuotes) {
          result.push(current); current = "";
        } else {
          current += line[i];
        }
      }
      result.push(current);
      return result;
    };
    const headers = parseLine(lines[0]).map(h => h.trim().toLowerCase().replace(/^"|"$/g, ""));
    const targetCols = ["review", "review_text", "text", "comment", "feedback", "description", "body"];
    let targetIndex = 0;
    for (let i = 0; i < headers.length; i++) {
      if (targetCols.includes(headers[i])) { targetIndex = i; break; }
    }
    const columnName = headers[targetIndex] || `Column ${targetIndex + 1}`;
    const reviews: string[] = [];
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      const row = parseLine(lines[i]);
      if (row[targetIndex]?.trim()) reviews.push(row[targetIndex].trim());
    }
    setParsedReviews(reviews);
    setParsedColumn(columnName);
  };

  const handleFileUpload = (file: File) => {
    if (!file || !file.name.endsWith(".csv")) { alert("Please upload a .csv file"); return; }
    const reader = new FileReader();
    reader.onload = (e) => parseCSV(e.target?.result as string);
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) handleFileUpload(e.dataTransfer.files[0]);
  };

  const handleFetchFromStore = async () => {
    if (!storeUrl.trim()) return;
    setIsFetching(true);
    setFetchError("");
    setFetchedReviews([]);
    try {
      const res = await fetch(getApiUrl("/api/reviews/fetch-from-store"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: storeUrl.trim(), maxReviews }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch reviews");
      setFetchedReviews(data.reviews);
      setFetchedAppName(data.appName);
      setFetchedPlatform(data.platform);
      if (!productName.trim()) setProductName(data.appName);
    } catch (err: any) {
      setFetchError(err.message || "Could not fetch reviews. Please check the URL and try again.");
    } finally {
      setIsFetching(false);
    }
  };

  const handleAnalyze = () => {
    let finalReviews: string[] = [];
    if (inputMode === "paste") {
      if (!reviewsText.trim()) return;
      finalReviews = reviewsText.split("\n").map(r => r.trim()).filter(r => r.length > 0);
    } else if (inputMode === "csv") {
      finalReviews = parsedReviews;
    } else {
      finalReviews = fetchedReviews;
    }
    if (finalReviews.length === 0) return;
    analyze({
      data: {
        productName: productName.trim() || undefined,
        reviews: finalReviews,
        productType: inputMode === "store" ? "app" : undefined,
      }
    });
  };

  const reviewsCount =
    inputMode === "paste"
      ? reviewsText.split("\n").filter(r => r.trim()).length
      : inputMode === "csv"
      ? parsedReviews.length
      : fetchedReviews.length;

  const isAnalyzeDisabled =
    inputMode === "paste" ? !reviewsText.trim() :
    inputMode === "csv" ? parsedReviews.length === 0 :
    fetchedReviews.length === 0;

  const tabs: { id: InputMode; label: string }[] = [
    { id: "paste", label: "Paste Reviews" },
    { id: "csv", label: "Upload CSV" },
    { id: "store", label: "Fetch from Store" },
  ];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-8 lg:p-12 animate-slide-up">
        <div className="mb-10 text-center relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-6 text-primary"
          >
            <Sparkles className="w-8 h-8" />
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-display font-extrabold text-foreground mb-4">
            Understand your customers{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">
              instantly
            </span>
            .
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Paste reviews, upload a CSV, or fetch directly from Google Play & App Store. Our AI engine extracts insights in seconds.
          </p>
        </div>

        <Card className="glass-panel border-0 shadow-2xl shadow-black/5 p-1">
          <div className="bg-card rounded-xl p-6 md:p-8">
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-destructive/10 text-destructive flex items-start gap-3 text-sm">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{(error as any)?.message || "An error occurred during analysis. Please try again."}</p>
              </div>
            )}

            <div className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="product" className="block text-sm font-semibold text-foreground">
                  Product or Service Name <span className="text-muted-foreground font-normal">(Optional)</span>
                </label>
                <input
                  id="product"
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="e.g. Sony WH-1000XM5 Headphones"
                  className="w-full px-4 py-3 rounded-xl bg-secondary/50 border-2 border-transparent text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <label className="block text-sm font-semibold text-foreground">Customer Reviews</label>
                  <div className="flex bg-secondary p-1 rounded-lg">
                    {tabs.map(tab => (
                      <button
                        key={tab.id}
                        className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                          inputMode === tab.id
                            ? "bg-white shadow-sm text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                        onClick={() => setInputMode(tab.id)}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {inputMode === "paste" && (
                  <textarea
                    value={reviewsText}
                    onChange={(e) => setReviewsText(e.target.value)}
                    placeholder={"Love the app but the ads are too frequent, please add a cheaper plan...\nBest music streaming app, offline mode works perfectly!\nKeeps crashing after the latest update, very frustrating..."}
                    className="w-full h-64 px-4 py-3 rounded-xl bg-secondary/50 border-2 border-transparent text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200"
                  />
                )}

                {inputMode === "csv" && (
                  <div
                    className={`w-full h-64 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 transition-all duration-200 cursor-pointer ${
                      isDragging ? "border-primary bg-primary/5" : "border-border bg-secondary/20 hover:bg-secondary/40"
                    }`}
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <input
                      type="file"
                      accept=".csv"
                      className="hidden"
                      ref={fileInputRef}
                      onChange={(e) => { if (e.target.files?.[0]) handleFileUpload(e.target.files[0]); }}
                    />
                    {parsedReviews.length > 0 ? (
                      <div className="flex flex-col items-center text-center">
                        <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                          <FileText className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-1">CSV Parsed Successfully</h3>
                        <p className="text-muted-foreground text-sm">
                          Found {parsedReviews.length} reviews from "{parsedColumn}" column
                        </p>
                        <Button variant="outline" size="sm" className="mt-4" onClick={(e) => { e.stopPropagation(); setParsedReviews([]); }}>
                          Upload different file
                        </Button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center text-center">
                        <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                          <UploadCloud className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-1">Click or drag CSV file</h3>
                        <p className="text-muted-foreground text-sm max-w-xs">
                          Upload a CSV with your reviews. We'll automatically find the review text column.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {inputMode === "store" && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 text-sm text-blue-700">
                      <p className="font-semibold mb-1">Supported platforms:</p>
                      <ul className="list-disc list-inside space-y-0.5 text-blue-600">
                        <li>Google Play — paste the app page URL</li>
                        <li>Apple App Store — paste the app page URL</li>
                      </ul>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={storeUrl}
                        onChange={(e) => { setStoreUrl(e.target.value); setFetchedReviews([]); setFetchError(""); }}
                        placeholder="https://play.google.com/store/apps/details?id=com.whatsapp"
                        className="flex-1 px-4 py-3 rounded-xl bg-secondary/50 border-2 border-transparent text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-background focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200 text-sm"
                      />
                      <select
                        value={maxReviews}
                        onChange={(e) => setMaxReviews(Number(e.target.value))}
                        className="px-3 py-3 rounded-xl bg-secondary/50 border-2 border-transparent text-foreground focus:outline-none focus:border-primary transition-all duration-200 text-sm"
                      >
                        <option value={50}>50 reviews</option>
                        <option value={100}>100 reviews</option>
                        <option value={150}>150 reviews</option>
                        <option value={200}>200 reviews</option>
                      </select>
                    </div>

                    {fetchError && (
                      <div className="p-3 rounded-xl bg-destructive/10 text-destructive flex items-start gap-2 text-sm">
                        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <p>{fetchError}</p>
                      </div>
                    )}

                    {fetchedReviews.length > 0 ? (
                      <div className="p-4 rounded-xl bg-green-50 border border-green-100 flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-green-800">
                            Fetched {fetchedReviews.length} reviews from {fetchedAppName}
                          </p>
                          <p className="text-xs text-green-600 mt-0.5 capitalize">
                            Platform: {fetchedPlatform === "google-play" ? "Google Play Store" : "Apple App Store"}
                          </p>
                          <button
                            className="text-xs text-green-700 underline mt-1"
                            onClick={() => { setFetchedReviews([]); setFetchedAppName(""); }}
                          >
                            Fetch different app
                          </button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        onClick={handleFetchFromStore}
                        disabled={!storeUrl.trim() || isFetching}
                        variant="outline"
                        className="w-full"
                      >
                        {isFetching ? (
                          <><Loader2 className="w-4 h-4 animate-spin" /> Fetching reviews...</>
                        ) : (
                          <><Store className="w-4 h-4" /> Fetch Reviews from Store</>
                        )}
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-4 flex items-center justify-between border-t border-border">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  {reviewsCount} reviews ready
                </p>
                <Button
                  onClick={handleAnalyze}
                  disabled={isAnalyzeDisabled || isPending}
                  className="w-full sm:w-auto px-8"
                >
                  {isPending ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing...</>
                  ) : (
                    <><Sparkles className="w-5 h-5" /> Generate Insights</>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
}

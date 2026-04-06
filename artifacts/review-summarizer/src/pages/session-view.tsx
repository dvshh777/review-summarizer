import { useRoute } from "wouter";
import { motion } from "framer-motion";
import { useGetReviewSessionById, useDeleteReviewSession } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { Card, SentimentBadge, Button } from "@/components/ui-elements";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { 
  CheckCircle2, XCircle, Trash2, ArrowLeft,
  MessageSquare, Calendar, Loader2, Target, Sparkles, Download
} from "lucide-react";
import { format } from "date-fns";

const HighlightedText = ({ text }: { text: string }) => {
  const positiveWords = ["amazing", "excellent", "great", "good", "fantastic", "wonderful", "best", "love", "loved", "fast", "smooth", "easy", "beautiful", "crisp", "clear", "bright", "reliable", "durable", "premium", "efficient", "powerful", "recommend", "satisfied", "impressive", "outstanding", "superb", "perfect"];
  const negativeWords = ["bad", "terrible", "poor", "worst", "disappointing", "slow", "laggy", "overheats", "crashes", "freezes", "broken", "issue", "problems", "difficult", "frustrating", "waste", "expensive", "average", "mediocre", "weak", "noisy", "defective"];
  
  const regex = new RegExp(`\\b(${[...positiveWords, ...negativeWords].join('|')})\\b`, 'gi');
  const parts = text.split(regex);
  
  return (
    <>
      {parts.map((part, i) => {
        const lowerPart = part.toLowerCase();
        if (positiveWords.includes(lowerPart)) {
          return <span key={i} className="bg-green-100 text-green-800 px-1 rounded-sm font-medium">{part}</span>;
        } else if (negativeWords.includes(lowerPart)) {
          return <span key={i} className="bg-rose-100 text-rose-800 px-1 rounded-sm font-medium">{part}</span>;
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
};

export default function SessionView() {
  const [, params] = useRoute("/history/:id");
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const sessionId = parseInt(params?.id || "0", 10);

  const { data: session, isLoading, isError } = useGetReviewSessionById(sessionId);
  
  const { mutate: deleteSession, isPending: isDeleting } = useDeleteReviewSession({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/reviews/history"] });
        setLocation("/");
      }
    }
  });

  const handleExportCSV = () => {
    if (!session) return;
    
    let csv = 'Review,Sentiment,Score\n';
    
    session.reviewSentiments.forEach(r => {
      // Escape quotes and wrap in quotes
      const safeText = `"${r.text.replace(/"/g, '""')}"`;
      csv += `${safeText},${r.sentiment},${r.score || ''}\n`;
    });
    
    csv += '\nSummary Information\n';
    csv += `Product Score,${session.productScore || 0}/10\n`;
    csv += `Positive Sentiment,${Math.round((session.overallSentiment.positive || 0) * 100)}%\n`;
    csv += `Neutral Sentiment,${Math.round((session.overallSentiment.neutral || 0) * 100)}%\n`;
    csv += `Negative Sentiment,${Math.round((session.overallSentiment.negative || 0) * 100)}%\n`;
    
    csv += '\nPros\n';
    session.pros.forEach(pro => {
      csv += `"${pro.replace(/"/g, '""')}"\n`;
    });
    
    csv += '\nCons\n';
    session.cons.forEach(con => {
      csv += `"${con.replace(/"/g, '""')}"\n`;
    });
    
    csv += '\nExecutive Summary\n';
    csv += `"${session.summary.replace(/"/g, '""')}"\n`;
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `review-analysis-${session.id}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex h-full items-center justify-center flex-col gap-4 text-muted-foreground animate-fade-in">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
          <p className="font-medium">Loading insights...</p>
        </div>
      </Layout>
    );
  }

  if (isError || !session) {
    return (
      <Layout>
        <div className="flex h-full items-center justify-center flex-col gap-4 animate-fade-in">
          <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mb-2">
            <XCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold font-display">Session not found</h2>
          <Button variant="outline" onClick={() => setLocation("/")}>Go back home</Button>
        </div>
      </Layout>
    );
  }

  // Data for the sentiment gauge/pie chart
  const sentimentData = [
    { name: 'Positive', value: session.overallSentiment.positive, color: 'hsl(var(--positive))' },
    { name: 'Neutral', value: session.overallSentiment.neutral, color: 'hsl(var(--neutral-sentiment))' },
    { name: 'Negative', value: session.overallSentiment.negative, color: 'hsl(var(--destructive))' },
  ].filter(d => d.value > 0);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  // Product Score Logic
  const score = session.productScore || 0;
  let scoreColor = '';
  let strokeColor = '';
  let scoreLabel = '';

  if (score < 4) {
    scoreColor = 'text-red-500'; strokeColor = '#ef4444'; scoreLabel = 'Poor';
  } else if (score < 6) {
    scoreColor = 'text-amber-500'; strokeColor = '#f59e0b'; scoreLabel = 'Average';
  } else if (score < 7) {
    scoreColor = 'text-amber-500'; strokeColor = '#f59e0b'; scoreLabel = 'Good';
  } else if (score < 8) {
    scoreColor = 'text-green-500'; strokeColor = '#22c55e'; scoreLabel = 'Good';
  } else {
    scoreColor = 'text-green-500'; strokeColor = '#22c55e'; scoreLabel = 'Excellent';
  }
  
  const circumference = 2 * Math.PI * 36;
  const strokeDashoffset = circumference - (score / 10) * circumference;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6 lg:p-10 pb-20">
        
        {/* Header */}
        <motion.div 
          initial="hidden" animate="show" variants={containerVariants}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
        >
          <motion.div variants={itemVariants}>
            <Button variant="ghost" className="pl-0 hover:bg-transparent text-muted-foreground mb-4" onClick={() => setLocation("/")}>
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to input
            </Button>
            <h1 className="text-3xl md:text-4xl font-display font-extrabold text-foreground mb-2">
              {session.productName || "Untitled Analysis"}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-medium">
              <span className="flex items-center gap-1.5 bg-secondary px-3 py-1 rounded-full">
                <Calendar className="w-4 h-4" />
                {format(new Date(session.createdAt), "MMMM d, yyyy 'at' h:mm a")}
              </span>
              <span className="flex items-center gap-1.5 bg-secondary px-3 py-1 rounded-full">
                <MessageSquare className="w-4 h-4" />
                {session.totalReviews} reviews analyzed
              </span>
              <SentimentBadge sentiment={session.overallSentiment.overall} className="px-3 py-1" />
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="flex gap-3">
            <Button 
              variant="outline"
              onClick={handleExportCSV}
            >
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
            <Button 
              variant="destructive" 
              className="bg-destructive/10 text-destructive border-0 shadow-none hover:bg-destructive hover:text-white"
              onClick={() => {
                if (confirm("Are you sure you want to delete this session?")) {
                  deleteSession({ id: session.id });
                }
              }}
              disabled={isDeleting}
            >
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              Delete
            </Button>
          </motion.div>
        </motion.div>

        <motion.div 
          variants={containerVariants} 
          initial="hidden" animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6"
        >
          {/* Executive Summary */}
          <motion.div variants={itemVariants} className="md:col-span-2">
            <Card className="h-full bg-gradient-to-br from-primary/5 to-transparent border-primary/10">
              <h3 className="text-lg font-display font-bold mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Executive Summary
              </h3>
              <p className="text-foreground leading-relaxed">
                {session.summary}
              </p>
            </Card>
          </motion.div>

          {/* Sentiment Gauge */}
          <motion.div variants={itemVariants}>
            <Card className="h-full flex flex-col items-center justify-center text-center">
              <h3 className="text-sm font-semibold text-muted-foreground mb-2 w-full text-left">Overall Sentiment</h3>
              <div className="w-full h-[140px] relative mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sentimentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {sentimentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => [`${Math.round(value * 100)}%`, 'Score']}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center text */}
                <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                  <span className="text-2xl font-display font-bold">
                    {Math.round((session.overallSentiment.positive || 0) * 100)}%
                  </span>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Product Score Display */}
          <motion.div variants={itemVariants}>
            <Card className="h-full flex flex-col items-center justify-center text-center">
              <h3 className="text-sm font-semibold text-muted-foreground mb-4 w-full text-left">Product Score</h3>
              <div className="relative w-28 h-28 mx-auto mb-3">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="36" fill="transparent" stroke="currentColor" strokeWidth="6" className="text-muted/30" />
                  <circle 
                    cx="40" cy="40" r="36" fill="transparent" 
                    stroke={strokeColor} strokeWidth="6" strokeLinecap="round" 
                    strokeDasharray={circumference} 
                    strokeDashoffset={strokeDashoffset} 
                    className="transition-all duration-1000 ease-out" 
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center flex-col">
                  <span className={`text-3xl font-display font-bold ${scoreColor}`}>
                    {score.toFixed(1)}
                  </span>
                  <span className="text-xs text-muted-foreground font-semibold">/ 10</span>
                </div>
              </div>
              <p className={`text-sm font-bold uppercase tracking-wider ${scoreColor}`}>{scoreLabel}</p>
            </Card>
          </motion.div>
        </motion.div>

        <motion.div 
          variants={containerVariants} 
          initial="hidden" animate="show"
          className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10"
        >
          {/* Pros */}
          <motion.div variants={itemVariants}>
            <Card className="h-full border-t-4 border-t-positive">
              <h3 className="text-xl font-display font-bold mb-6 flex items-center gap-2 text-positive">
                <CheckCircle2 className="w-6 h-6" />
                Key Strengths
              </h3>
              <ul className="space-y-4">
                {session.pros.map((pro, idx) => (
                  <li key={idx} className="flex items-start gap-3 bg-positive/5 p-3 rounded-xl">
                    <div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-positive flex-shrink-0" />
                    <span className="text-foreground font-medium">{pro}</span>
                  </li>
                ))}
                {session.pros.length === 0 && <p className="text-muted-foreground italic">No specific pros identified.</p>}
              </ul>
            </Card>
          </motion.div>

          {/* Cons */}
          <motion.div variants={itemVariants}>
            <Card className="h-full border-t-4 border-t-destructive">
              <h3 className="text-xl font-display font-bold mb-6 flex items-center gap-2 text-destructive">
                <XCircle className="w-6 h-6" />
                Areas for Improvement
              </h3>
              <ul className="space-y-4">
                {session.cons.map((con, idx) => (
                  <li key={idx} className="flex items-start gap-3 bg-destructive/5 p-3 rounded-xl">
                    <div className="mt-0.5 w-1.5 h-1.5 rounded-full bg-destructive flex-shrink-0" />
                    <span className="text-foreground font-medium">{con}</span>
                  </li>
                ))}
                {session.cons.length === 0 && <p className="text-muted-foreground italic">No specific cons identified.</p>}
              </ul>
            </Card>
          </motion.div>
        </motion.div>

        {/* Feature Insights */}
        {session.featureInsights && session.featureInsights.length > 0 && (
          <motion.div variants={containerVariants} initial="hidden" whileInView="show" viewport={{ once: true }} className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <Target className="w-6 h-6 text-primary" />
              <h2 className="text-2xl font-display font-bold">Feature Insights</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {session.featureInsights.map((feature, idx) => (
                <motion.div key={idx} variants={itemVariants}>
                  <Card className="h-full hover:-translate-y-1 transition-transform duration-300">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-bold text-lg capitalize">{feature.feature}</h4>
                        <p className="text-xs text-muted-foreground font-medium mt-1">{feature.mentions} mentions</p>
                      </div>
                      <SentimentBadge sentiment={feature.sentiment} />
                    </div>
                    {feature.examples && feature.examples.length > 0 && (
                      <div className="space-y-2 mt-4 pt-4 border-t border-border/50">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Example Quotes</p>
                        {feature.examples.slice(0, 2).map((ex, i) => (
                          <p key={i} className="text-sm text-foreground/80 italic leading-snug">"{ex}"</p>
                        ))}
                      </div>
                    )}
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Raw Reviews List */}
        <motion.div variants={containerVariants} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <h2 className="text-2xl font-display font-bold mb-6">Analyzed Reviews</h2>
          <div className="space-y-3">
            {session.reviewSentiments.map((review, idx) => (
              <motion.div key={idx} variants={itemVariants}>
                <div className="bg-card border border-border/50 rounded-xl p-4 md:p-5 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between hover:shadow-md transition-shadow">
                  <p className="text-foreground leading-relaxed flex-1">
                    "<HighlightedText text={review.text} />"
                  </p>
                  <div className="flex-shrink-0">
                    <SentimentBadge sentiment={review.sentiment} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </Layout>
  );
}

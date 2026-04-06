import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useGetReviewHistory } from "@workspace/api-client-react";
import { format } from "date-fns";
import { BarChart3, PlusCircle, History, FileText, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const { data: historyData, isLoading } = useGetReviewHistory({ limit: 20 });

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="w-72 flex-shrink-0 border-r border-border bg-card/50 backdrop-blur-md flex flex-col z-10">
        <div className="p-6 flex items-center gap-3 border-b border-border/50">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20 text-white">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight">InsightFlow</h1>
            <p className="text-xs text-muted-foreground font-medium">Review Summarizer</p>
          </div>
        </div>

        <div className="p-4">
          <Link 
            href="/"
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200",
              location === "/" 
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <PlusCircle className="w-5 h-5" />
            New Analysis
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <div className="flex items-center gap-2 px-2 mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <History className="w-4 h-4" />
            Recent Analyses
          </div>
          
          <div className="space-y-1">
            {isLoading ? (
              <div className="flex justify-center p-4">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            ) : historyData?.sessions?.length === 0 ? (
              <div className="text-sm text-muted-foreground px-2 py-4 text-center border border-dashed rounded-lg">
                No past sessions
              </div>
            ) : (
              historyData?.sessions?.map((session) => (
                <Link
                  key={session.id}
                  href={`/history/${session.id}`}
                  className={cn(
                    "flex flex-col gap-1 p-3 rounded-xl transition-all duration-200 group border",
                    location === `/history/${session.id}`
                      ? "bg-secondary border-border shadow-sm"
                      : "border-transparent hover:bg-secondary/50 hover:border-border/50"
                  )}
                >
                  <div className="flex items-center gap-2 font-medium text-sm text-foreground">
                    <FileText className="w-4 h-4 text-primary" />
                    <span className="truncate">{session.productName || "Unnamed Product"}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground pl-6">
                    <span>{session.totalReviews} reviews</span>
                    <span>{format(new Date(session.createdAt), "MMM d")}</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-y-auto">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] pointer-events-none mix-blend-overlay"></div>
        {children}
      </main>
    </div>
  );
}

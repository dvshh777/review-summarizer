import { HTMLAttributes, ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

// Reusable polished button
export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' }>(
  ({ className, variant = 'primary', ...props }, ref) => {
    const variants = {
      primary: "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md",
      secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 hover:shadow-sm",
      outline: "border-2 border-border bg-transparent hover:border-primary hover:text-primary active:bg-primary/5",
      ghost: "bg-transparent text-muted-foreground hover:bg-secondary hover:text-foreground",
      destructive: "bg-destructive text-destructive-foreground shadow-lg shadow-destructive/20 hover:shadow-xl hover:shadow-destructive/30 hover:-translate-y-0.5",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 ease-out disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

// Reusable glass card
export function Card({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div 
      className={cn(
        "bg-card rounded-2xl p-6 shadow-sm border border-border/50 transition-shadow duration-300 hover:shadow-md",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

// Sentiment Badge
export function SentimentBadge({ sentiment, className }: { sentiment: 'positive' | 'negative' | 'neutral', className?: string }) {
  const styles = {
    positive: "bg-positive/10 text-positive border-positive/20",
    negative: "bg-destructive/10 text-destructive border-destructive/20",
    neutral: "bg-neutral-sentiment/10 text-neutral-sentiment border-neutral-sentiment/20",
  };

  return (
    <span className={cn(
      "px-2.5 py-0.5 rounded-full text-xs font-semibold border uppercase tracking-wider",
      styles[sentiment],
      className
    )}>
      {sentiment}
    </span>
  );
}

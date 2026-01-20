import { cn } from "@/lib/utils";
import { Calendar, Target } from "lucide-react";

interface DayProgressProps {
  currentDay: number;
  totalDays: number;
  className?: string;
  showLabel?: boolean;
  size?: "sm" | "md" | "lg";
}

export const DayProgress = ({
  currentDay,
  totalDays,
  className,
  showLabel = true,
  size = "md",
}: DayProgressProps) => {
  const progress = (currentDay / totalDays) * 100;
  const isNearEnd = currentDay >= totalDays - 5;
  const isComplete = currentDay >= totalDays;

  const sizeClasses = {
    sm: { text: "text-lg", subtext: "text-xs", icon: "h-4 w-4" },
    md: { text: "text-2xl", subtext: "text-sm", icon: "h-5 w-5" },
    lg: { text: "text-4xl", subtext: "text-base", icon: "h-6 w-6" },
  };

  return (
    <div className={cn("space-y-2", className)}>
      {/* Day Counter */}
      <div className="flex items-baseline gap-2">
        <span 
          className={cn(
            "font-bold tabular-nums tracking-tight",
            sizeClasses[size].text,
            isComplete 
              ? "text-accent" 
              : isNearEnd 
                ? "text-primary animate-pulse" 
                : "text-foreground"
          )}
        >
          Day {currentDay}
        </span>
        <span className={cn("text-muted-foreground", sizeClasses[size].subtext)}>
          / {totalDays}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-muted/50">
        {/* Gradient progress fill */}
        <div
          className={cn(
            "absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out",
            isComplete
              ? "bg-gradient-to-r from-accent to-accent/80"
              : "bg-gradient-to-r from-primary via-primary to-primary/80"
          )}
          style={{ width: `${Math.min(progress, 100)}%` }}
        >
          {/* Shimmer effect */}
          <div 
            className="absolute inset-0 animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
        </div>

        {/* Milestone markers */}
        <div className="absolute inset-0 flex items-center">
          {[25, 50, 75].map((milestone) => (
            <div
              key={milestone}
              className={cn(
                "absolute h-full w-0.5",
                progress >= milestone ? "bg-background/30" : "bg-muted-foreground/20"
              )}
              style={{ left: `${milestone}%` }}
            />
          ))}
        </div>
      </div>

      {/* Label */}
      {showLabel && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className={sizeClasses[size].icon} />
            {totalDays - currentDay > 0 
              ? `${totalDays - currentDay} days left` 
              : "Final day!"
            }
          </span>
          <span className="flex items-center gap-1">
            <Target className={sizeClasses[size].icon} />
            {Math.round(progress)}% complete
          </span>
        </div>
      )}

      <style>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
};

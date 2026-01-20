import { AlertTriangle, Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

interface StreakRiskBannerProps {
  isVisible: boolean;
  streakCount: number;
  hoursRemaining?: number;
  tasksRemaining?: number;
  onDismiss?: () => void;
  onTakeAction?: () => void;
}

export const StreakRiskBanner = ({
  isVisible,
  streakCount,
  hoursRemaining,
  tasksRemaining = 0,
  onDismiss,
  onTakeAction,
}: StreakRiskBannerProps) => {
  const [isPulsing, setIsPulsing] = useState(true);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isVisible) {
      // Small delay for entrance animation
      const timer = setTimeout(() => setShow(true), 100);
      return () => clearTimeout(timer);
    } else {
      setShow(false);
    }
  }, [isVisible]);

  useEffect(() => {
    // Pulse every 5 seconds
    const interval = setInterval(() => {
      setIsPulsing(true);
      setTimeout(() => setIsPulsing(false), 1000);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!isVisible) return null;

  const getUrgencyLevel = () => {
    if (hoursRemaining !== undefined) {
      if (hoursRemaining <= 2) return "critical";
      if (hoursRemaining <= 6) return "high";
    }
    return "medium";
  };

  const urgency = getUrgencyLevel();

  return (
    <div
      className={cn(
        "fixed top-0 left-0 right-0 z-40 transition-all duration-500 ease-out",
        show ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
      )}
    >
      <div
        className={cn(
          "mx-2 mt-2 rounded-xl border backdrop-blur-md shadow-lg overflow-hidden",
          urgency === "critical"
            ? "bg-destructive/20 border-destructive/50"
            : urgency === "high"
              ? "bg-orange-500/20 border-orange-500/50"
              : "bg-amber-500/20 border-amber-500/50",
          isPulsing && "animate-pulse"
        )}
      >
        <div className="relative px-4 py-3">
          {/* Animated gradient overlay */}
          <div
            className={cn(
              "absolute inset-0 opacity-30 animate-[shimmer_2s_infinite]",
              urgency === "critical"
                ? "bg-gradient-to-r from-transparent via-destructive/20 to-transparent"
                : "bg-gradient-to-r from-transparent via-orange-500/20 to-transparent"
            )}
          />

          <div className="relative flex items-center gap-3">
            {/* Icon */}
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                urgency === "critical"
                  ? "bg-destructive/30"
                  : "bg-orange-500/30"
              )}
            >
              <AlertTriangle
                className={cn(
                  "h-5 w-5",
                  urgency === "critical" ? "text-destructive" : "text-orange-500"
                )}
              />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  "font-semibold text-sm",
                  urgency === "critical" ? "text-destructive" : "text-orange-500"
                )}
              >
                🔥 {streakCount} day streak at risk!
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                {hoursRemaining !== undefined && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {hoursRemaining}h left
                  </span>
                )}
                {tasksRemaining > 0 && (
                  <span>• {tasksRemaining} tasks pending</span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {onTakeAction && (
                <Button
                  size="sm"
                  variant={urgency === "critical" ? "destructive" : "default"}
                  onClick={onTakeAction}
                  className="shrink-0 font-semibold"
                >
                  Do it now
                </Button>
              )}
              {onDismiss && (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={onDismiss}
                  className="h-8 w-8 shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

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

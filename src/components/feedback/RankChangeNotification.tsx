import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface RankChangeNotificationProps {
  previousRank: number | null;
  currentRank: number;
  isVisible: boolean;
  aheadOfName?: string;
  onComplete?: () => void;
}

export const RankChangeNotification = ({
  previousRank,
  currentRank,
  isVisible,
  aheadOfName,
  onComplete,
}: RankChangeNotificationProps) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isVisible && previousRank !== null && previousRank !== currentRank) {
      setShow(true);
      const timer = setTimeout(() => {
        setShow(false);
        onComplete?.();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, previousRank, currentRank, onComplete]);

  if (!show || previousRank === null) return null;

  const isRankUp = currentRank < previousRank;
  const rankDiff = Math.abs(previousRank - currentRank);

  return (
    <div
      className={cn(
        "fixed bottom-24 left-1/2 -translate-x-1/2 z-50 transition-all duration-500",
        show ? "translate-y-0 opacity-100 scale-100" : "translate-y-8 opacity-0 scale-90"
      )}
    >
      <div
        className={cn(
          "flex items-center gap-3 rounded-full px-5 py-3 shadow-xl backdrop-blur-md border",
          isRankUp
            ? "bg-accent/20 border-accent/50"
            : "bg-destructive/20 border-destructive/50"
        )}
      >
        {/* Icon with animation */}
        <div
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-full",
            isRankUp ? "bg-accent/30" : "bg-destructive/30"
          )}
        >
          {isRankUp ? (
            <TrendingUp className="h-4 w-4 text-accent animate-bounce" />
          ) : (
            <TrendingDown className="h-4 w-4 text-destructive animate-pulse" />
          )}
        </div>

        {/* Content */}
        <div className="flex flex-col">
          <span
            className={cn(
              "font-bold text-sm",
              isRankUp ? "text-accent" : "text-destructive"
            )}
          >
            {isRankUp ? `🚀 Rank #${currentRank}` : `📉 Dropped to #${currentRank}`}
          </span>
          <span className="text-xs text-muted-foreground">
            {isRankUp
              ? aheadOfName
                ? `You passed ${aheadOfName}!`
                : `Up ${rankDiff} ${rankDiff === 1 ? "spot" : "spots"}`
              : `Down ${rankDiff} ${rankDiff === 1 ? "spot" : "spots"}`}
          </span>
        </div>

        {/* Rank badge */}
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-full font-bold text-lg",
            isRankUp
              ? "bg-gradient-to-br from-accent to-accent/80 text-white"
              : "bg-gradient-to-br from-destructive to-destructive/80 text-white"
          )}
        >
          {currentRank}
        </div>
      </div>
    </div>
  );
};

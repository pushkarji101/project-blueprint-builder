import React, { useState, useCallback, useEffect, useRef, createContext, useContext } from "react";
import type { ReactNode } from "react";
import { useToast } from "@/hooks/use-toast";

export type FeedbackType = 
  | "task_complete" 
  | "task_missed" 
  | "streak_increase" 
  | "streak_at_risk"
  | "rank_up"
  | "rank_down"
  | "all_complete"
  | "inactivity_warning";

export interface FeedbackEvent {
  type: FeedbackType;
  data?: {
    streakCount?: number;
    rankChange?: number;
    newRank?: number;
    taskTitle?: string;
    completedCount?: number;
    totalCount?: number;
  };
  timestamp: number;
}

interface UseFeedbackSystemReturn {
  triggerFeedback: (type: FeedbackType, data?: FeedbackEvent["data"]) => void;
  currentFeedback: FeedbackEvent | null;
  clearFeedback: () => void;
  isAnimating: boolean;
  celebrationIntensity: "low" | "medium" | "high" | null;
  triggerHaptic: (intensity?: "light" | "medium" | "heavy") => void;
  isStreakAtRisk: boolean;
  setStreakAtRisk: (atRisk: boolean) => void;
  recentEvents: FeedbackEvent[];
}

export const useFeedbackSystem = (): UseFeedbackSystemReturn => {
  const { toast } = useToast();
  const [currentFeedback, setCurrentFeedback] = useState<FeedbackEvent | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [celebrationIntensity, setCelebrationIntensity] = useState<"low" | "medium" | "high" | null>(null);
  const [isStreakAtRisk, setIsStreakAtRisk] = useState(false);
  const [recentEvents, setRecentEvents] = useState<FeedbackEvent[]>([]);
  const feedbackTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerHaptic = useCallback((intensity: "light" | "medium" | "heavy" = "medium") => {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      const patterns: Record<string, number | number[]> = {
        light: 10,
        medium: [20, 10, 20],
        heavy: [30, 20, 30, 20, 50],
      };
      try {
        navigator.vibrate(patterns[intensity]);
      } catch {
        // Silently fail
      }
    }
  }, []);

  const triggerFeedback = useCallback((type: FeedbackType, data?: FeedbackEvent["data"]) => {
    const event: FeedbackEvent = { type, data, timestamp: Date.now() };
    setCurrentFeedback(event);
    setRecentEvents(prev => [...prev.slice(-9), event]);
    setIsAnimating(true);

    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);

    switch (type) {
      case "task_complete":
        triggerHaptic("light");
        setCelebrationIntensity("low");
        if (data?.completedCount && data?.totalCount && data.completedCount === data.totalCount) {
          setTimeout(() => triggerFeedback("all_complete", data), 300);
        }
        break;
      case "all_complete":
        triggerHaptic("heavy");
        setCelebrationIntensity("high");
        toast({ title: "🎉 All tasks complete!", description: "Streak secured." });
        break;
      case "streak_increase":
        triggerHaptic("medium");
        setCelebrationIntensity("medium");
        toast({ title: `🔥 ${data?.streakCount || 1} day streak!`, description: "Keep going!" });
        break;
      case "streak_at_risk":
      case "inactivity_warning":
      case "task_missed":
        triggerHaptic("heavy");
        setIsStreakAtRisk(true);
        break;
      case "rank_up":
        triggerHaptic("medium");
        setCelebrationIntensity("medium");
        toast({ title: `📈 Rank #${data?.newRank}!`, description: "Keep pushing!" });
        break;
      case "rank_down":
        triggerHaptic("light");
        toast({ title: `📉 Dropped to #${data?.newRank}`, description: "Fight back!", variant: "destructive" });
        break;
    }

    feedbackTimeoutRef.current = setTimeout(() => {
      setIsAnimating(false);
      setCelebrationIntensity(null);
    }, 2000);
  }, [toast, triggerHaptic]);

  const clearFeedback = useCallback(() => {
    setCurrentFeedback(null);
    setIsAnimating(false);
    setCelebrationIntensity(null);
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    };
  }, []);

  return {
    triggerFeedback, currentFeedback, clearFeedback, isAnimating,
    celebrationIntensity, triggerHaptic, isStreakAtRisk, setStreakAtRisk: setIsStreakAtRisk, recentEvents,
  };
};

const FeedbackContext = createContext<UseFeedbackSystemReturn | null>(null);

interface FeedbackProviderProps {
  children: ReactNode;
}

export function FeedbackProvider({ children }: FeedbackProviderProps) {
  const feedback = useFeedbackSystem();
  return (
    <FeedbackContext.Provider value={feedback}>
      {children}
    </FeedbackContext.Provider>
  );
}

export const useFeedback = () => {
  const context = useContext(FeedbackContext);
  if (!context) throw new Error("useFeedback must be used within FeedbackProvider");
  return context;
};

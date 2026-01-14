import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export type GoalCategory = "career" | "fitness" | "skill" | "money" | "discipline";

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  category: GoalCategory;
  is_active: boolean;
  is_primary: boolean;
  can_edit_after: string;
  start_date: string;
  end_date: string;
  duration_days: number;
  created_at: string;
  updated_at: string;
}

export interface GoalStreak {
  id: string;
  user_id: string;
  goal_id: string;
  current_streak: number;
  longest_streak: number;
  last_completed_date: string | null;
  streak_broken_at: string | null;
}

export const useGoals = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [streaks, setStreaks] = useState<GoalStreak[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const today = new Date().toISOString().split("T")[0];

  const fetchGoals = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("goals")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setGoals((data as Goal[]) || []);
    } catch (error) {
      console.error("Error fetching goals:", error);
    }
  };

  const fetchStreaks = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("goal_streaks")
        .select("*")
        .eq("user_id", user.id);

      if (error) throw error;
      setStreaks((data as GoalStreak[]) || []);
    } catch (error) {
      console.error("Error fetching streaks:", error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([fetchGoals(), fetchStreaks()]);
      setIsLoading(false);
    };

    if (user) {
      loadData();
    }
  }, [user]);

  // Calculate current day for a goal (Day 1 to Day 30)
  const getCurrentDay = (goal: Goal): number => {
    const startDate = new Date(goal.start_date);
    const todayDate = new Date(today);
    
    // Reset time to midnight for accurate day calculation
    startDate.setHours(0, 0, 0, 0);
    todayDate.setHours(0, 0, 0, 0);
    
    const diffTime = todayDate.getTime() - startDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    // Day 1 is the start date, so add 1
    const currentDay = diffDays + 1;
    
    // Clamp between 1 and duration_days
    return Math.max(1, Math.min(currentDay, goal.duration_days));
  };

  // Check if goal is still within its active period
  const isGoalInProgress = (goal: Goal): boolean => {
    const endDate = new Date(goal.end_date);
    const todayDate = new Date(today);
    return todayDate <= endDate && goal.is_active;
  };

  // Check if goal has ended
  const isGoalCompleted = (goal: Goal): boolean => {
    const endDate = new Date(goal.end_date);
    const todayDate = new Date(today);
    return todayDate > endDate;
  };

  // Get days remaining for a goal
  const getDaysRemaining = (goal: Goal): number => {
    const currentDay = getCurrentDay(goal);
    return Math.max(0, goal.duration_days - currentDay);
  };

  const createGoal = async (
    title: string, 
    category: GoalCategory, 
    isPrimary: boolean = false,
    durationDays: number = 30
  ) => {
    if (!user) return null;

    try {
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + durationDays - 1);

      const { data, error } = await supabase
        .from("goals")
        .insert({
          user_id: user.id,
          title,
          category,
          is_primary: isPrimary,
          start_date: startDate.toISOString().split("T")[0],
          end_date: endDate.toISOString().split("T")[0],
          duration_days: durationDays,
        })
        .select()
        .single();

      if (error) throw error;

      await fetchGoals();
      await fetchStreaks();
      
      toast({
        title: "Goal Created! 🎯",
        description: isPrimary 
          ? `Your ${durationDays}-day challenge begins now!` 
          : "Goal added successfully.",
      });

      return data as Goal;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create goal.",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateGoal = async (goalId: string, updates: Partial<Goal>) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from("goals")
        .update(updates)
        .eq("id", goalId)
        .eq("user_id", user.id);

      if (error) throw error;

      await fetchGoals();
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update goal.",
        variant: "destructive",
      });
      return false;
    }
  };

  const archiveGoal = async (goalId: string) => {
    return updateGoal(goalId, { is_active: false });
  };

  const setPrimaryGoal = async (goalId: string) => {
    return updateGoal(goalId, { is_primary: true });
  };

  const getGoalStreak = (goalId: string): GoalStreak | undefined => {
    return streaks.find((s) => s.goal_id === goalId);
  };

  const getPrimaryGoal = (): Goal | undefined => {
    return goals.find((g) => g.is_primary && g.is_active);
  };

  const getActiveGoals = (): Goal[] => {
    return goals.filter((g) => g.is_active);
  };

  const getArchivedGoals = (): Goal[] => {
    return goals.filter((g) => !g.is_active);
  };

  const getTotalStreak = (): number => {
    const primaryGoal = getPrimaryGoal();
    if (!primaryGoal) return 0;
    const streak = getGoalStreak(primaryGoal.id);
    return streak?.current_streak || 0;
  };

  return {
    goals,
    streaks,
    isLoading,
    createGoal,
    updateGoal,
    archiveGoal,
    setPrimaryGoal,
    getGoalStreak,
    getPrimaryGoal,
    getActiveGoals,
    getArchivedGoals,
    getTotalStreak,
    getCurrentDay,
    isGoalInProgress,
    isGoalCompleted,
    getDaysRemaining,
    refetch: async () => {
      await fetchGoals();
      await fetchStreaks();
    },
  };
};

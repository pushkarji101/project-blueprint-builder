import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface DailyTask {
  id: string;
  user_id: string;
  goal_id: string | null;
  title: string;
  completed: boolean;
  completed_at: string | null;
  task_date: string;
  created_at: string;
}

export const useTasks = (goalId?: string) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<DailyTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const today = new Date().toISOString().split("T")[0];

  const fetchTasks = useCallback(async () => {
    if (!user) return;

    try {
      let query = supabase
        .from("daily_tasks")
        .select("*")
        .eq("user_id", user.id)
        .eq("task_date", today)
        .order("created_at", { ascending: true });

      if (goalId) {
        query = query.eq("goal_id", goalId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setTasks((data as DailyTask[]) || []);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user, today, goalId]);

  // Check if today's tasks exist for a goal, if not, create from template (yesterday's tasks)
  const ensureTodaysTasks = useCallback(async (taskGoalId: string) => {
    if (!user) return;

    try {
      // Check if tasks exist for today
      const { data: todayTasks, error: checkError } = await supabase
        .from("daily_tasks")
        .select("id")
        .eq("user_id", user.id)
        .eq("goal_id", taskGoalId)
        .eq("task_date", today);

      if (checkError) throw checkError;

      // If tasks exist for today, don't create new ones
      if (todayTasks && todayTasks.length > 0) {
        return;
      }

      // Get yesterday's tasks as template
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];

      const { data: yesterdayTasks, error: yesterdayError } = await supabase
        .from("daily_tasks")
        .select("title, goal_id")
        .eq("user_id", user.id)
        .eq("goal_id", taskGoalId)
        .eq("task_date", yesterdayStr);

      if (yesterdayError) throw yesterdayError;

      // If there are yesterday's tasks, create today's tasks from template
      if (yesterdayTasks && yesterdayTasks.length > 0) {
        const newTasks = yesterdayTasks.map(t => ({
          user_id: user.id,
          goal_id: t.goal_id,
          title: t.title,
          task_date: today,
          completed: false,
        }));

        const { error: insertError } = await supabase
          .from("daily_tasks")
          .insert(newTasks);

        if (insertError) throw insertError;

        // Refresh tasks after creating
        await fetchTasks();
      }
    } catch (error) {
      console.error("Error ensuring today's tasks:", error);
    }
  }, [user, today, fetchTasks]);

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user, fetchTasks]);

  const createTask = async (title: string, taskGoalId: string) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from("daily_tasks")
        .insert({
          user_id: user.id,
          goal_id: taskGoalId,
          title,
          task_date: today,
        })
        .select()
        .single();

      if (error) throw error;

      await fetchTasks();
      
      toast({
        title: "Task Added! 💪",
        description: "Complete it before midnight.",
      });

      return data as DailyTask;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create task.",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateTask = async (taskId: string, updates: Partial<DailyTask>) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from("daily_tasks")
        .update(updates)
        .eq("id", taskId)
        .eq("user_id", user.id);

      if (error) throw error;

      await fetchTasks();
      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update task.",
        variant: "destructive",
      });
      return false;
    }
  };

  const toggleTask = async (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || !user) return false;

    const newCompleted = !task.completed;

    try {
      const { error } = await supabase
        .from("daily_tasks")
        .update({
          completed: newCompleted,
          completed_at: newCompleted ? new Date().toISOString() : null,
        })
        .eq("id", taskId)
        .eq("user_id", user.id);

      if (error) throw error;

      await fetchTasks();

      // Update streak if all tasks for this goal are completed
      if (newCompleted && task.goal_id) {
        await updateGoalStreak(task.goal_id);
      }

      if (newCompleted) {
        toast({
          title: "Task Completed! 🔥",
          description: "Keep the momentum going!",
        });
      }

      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update task.",
        variant: "destructive",
      });
      return false;
    }
  };

  const updateGoalStreak = async (taskGoalId: string) => {
    if (!user) return;

    try {
      // Check if ALL tasks for this goal today are completed
      const { data: allTasks, error: tasksError } = await supabase
        .from("daily_tasks")
        .select("*")
        .eq("user_id", user.id)
        .eq("goal_id", taskGoalId)
        .eq("task_date", today);

      if (tasksError) throw tasksError;

      const allCompleted = allTasks && allTasks.length > 0 && allTasks.every((t) => t.completed);

      if (allCompleted) {
        // Get current streak
        const { data: streakData, error: streakError } = await supabase
          .from("goal_streaks")
          .select("*")
          .eq("user_id", user.id)
          .eq("goal_id", taskGoalId)
          .maybeSingle();

        if (streakError) throw streakError;

        if (!streakData) {
          console.error("No streak record found for goal");
          return;
        }

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        let newStreak = 1;
        
        // If last completed was yesterday, continue streak
        if (streakData.last_completed_date === yesterdayStr) {
          newStreak = streakData.current_streak + 1;
        } else if (streakData.last_completed_date === today) {
          // Already completed today, don't increment
          return;
        }

        const longestStreak = Math.max(newStreak, streakData.longest_streak);

        await supabase
          .from("goal_streaks")
          .update({
            current_streak: newStreak,
            longest_streak: longestStreak,
            last_completed_date: today,
            streak_broken_at: null,
          })
          .eq("id", streakData.id);
      }
    } catch (error) {
      console.error("Error updating streak:", error);
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from("daily_tasks")
        .delete()
        .eq("id", taskId)
        .eq("user_id", user.id);

      if (error) throw error;

      await fetchTasks();
      
      toast({
        title: "Task Deleted",
        description: "Task has been removed.",
      });

      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to delete task.",
        variant: "destructive",
      });
      return false;
    }
  };

  const getTasksForGoal = (forGoalId: string): DailyTask[] => {
    return tasks.filter((t) => t.goal_id === forGoalId);
  };

  // Get task history for a specific date
  const getTasksForDate = async (date: string, forGoalId?: string) => {
    if (!user) return [];

    try {
      let query = supabase
        .from("daily_tasks")
        .select("*")
        .eq("user_id", user.id)
        .eq("task_date", date)
        .order("created_at", { ascending: true });

      if (forGoalId) {
        query = query.eq("goal_id", forGoalId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return (data as DailyTask[]) || [];
    } catch (error) {
      console.error("Error fetching tasks for date:", error);
      return [];
    }
  };

  return {
    tasks,
    isLoading,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
    getTasksForGoal,
    getTasksForDate,
    ensureTodaysTasks,
    refetch: fetchTasks,
  };
};

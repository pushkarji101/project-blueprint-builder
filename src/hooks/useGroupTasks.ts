import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface GroupTask {
  id: string;
  group_id: string;
  title: string;
  description: string | null;
  order_index: number;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface TaskCompletion {
  id: string;
  task_id: string;
  user_id: string;
  local_day: string;
  timezone: string;
  completed_at: string;
}

export const useGroupTasks = (groupId?: string) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<GroupTask[]>([]);
  const [completions, setCompletions] = useState<TaskCompletion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Get user's timezone
  const getUserTimezone = () => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return "Asia/Kolkata";
    }
  };

  // Get today's date in user's timezone
  const getLocalDay = () => {
    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000;
    const localTime = new Date(now.getTime() - tzOffset);
    return localTime.toISOString().split("T")[0];
  };

  const fetchTasks = useCallback(async () => {
    if (!user || !groupId) return;

    try {
      const { data, error } = await supabase
        .from("group_tasks")
        .select("*")
        .eq("group_id", groupId)
        .eq("is_active", true)
        .order("order_index", { ascending: true });

      if (error) throw error;
      setTasks((data as GroupTask[]) || []);
    } catch (error) {
      console.error("Error fetching group tasks:", error);
    }
  }, [user, groupId]);

  const fetchCompletions = useCallback(async () => {
    if (!user || !groupId) return;

    const localDay = getLocalDay();

    try {
      // Get completions for today for all tasks in this group
      const { data: taskData } = await supabase
        .from("group_tasks")
        .select("id")
        .eq("group_id", groupId)
        .eq("is_active", true);

      if (!taskData || taskData.length === 0) {
        setCompletions([]);
        return;
      }

      const taskIds = taskData.map((t) => t.id);

      const { data, error } = await supabase
        .from("task_completions")
        .select("*")
        .in("task_id", taskIds)
        .eq("local_day", localDay);

      if (error) throw error;
      setCompletions((data as TaskCompletion[]) || []);
    } catch (error) {
      console.error("Error fetching task completions:", error);
    }
  }, [user, groupId]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([fetchTasks(), fetchCompletions()]);
      setIsLoading(false);
    };

    if (user && groupId) {
      loadData();
    }
  }, [user, groupId, fetchTasks, fetchCompletions]);

  // Real-time subscriptions
  useEffect(() => {
    if (!user || !groupId) return;

    const channel = supabase
      .channel(`group-tasks-${groupId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "group_tasks",
          filter: `group_id=eq.${groupId}`,
        },
        () => {
          fetchTasks();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "task_completions",
        },
        () => {
          fetchCompletions();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, groupId, fetchTasks, fetchCompletions]);

  const createTask = async (title: string, description?: string) => {
    if (!user || !groupId) return null;

    try {
      const { data: maxOrder } = await supabase
        .from("group_tasks")
        .select("order_index")
        .eq("group_id", groupId)
        .order("order_index", { ascending: false })
        .limit(1)
        .maybeSingle();

      const nextOrder = (maxOrder?.order_index ?? -1) + 1;

      const { data, error } = await supabase
        .from("group_tasks")
        .insert({
          group_id: groupId,
          title,
          description: description || null,
          order_index: nextOrder,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      await fetchTasks();
      toast({
        title: "Task Added ✅",
        description: "New daily task has been added to the group.",
      });

      return data as GroupTask;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create task.",
        variant: "destructive",
      });
      return null;
    }
  };

  const updateTask = async (taskId: string, updates: Partial<GroupTask>) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from("group_tasks")
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq("id", taskId);

      if (error) throw error;

      await fetchTasks();
      toast({
        title: "Task Updated",
        description: "Task has been updated.",
      });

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

  const deleteTask = async (taskId: string) => {
    if (!user) return false;

    try {
      // Soft delete by setting is_active to false
      const { error } = await supabase
        .from("group_tasks")
        .update({ is_active: false })
        .eq("id", taskId);

      if (error) throw error;

      await fetchTasks();
      toast({
        title: "Task Removed",
        description: "Task has been removed from the group.",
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

  const toggleTaskCompletion = async (taskId: string) => {
    if (!user) return false;

    const localDay = getLocalDay();
    const timezone = getUserTimezone();

    try {
      // Check if already completed
      const existing = completions.find(
        (c) => c.task_id === taskId && c.user_id === user.id
      );

      if (existing) {
        // Uncomplete
        const { error } = await supabase
          .from("task_completions")
          .delete()
          .eq("id", existing.id);

        if (error) throw error;
      } else {
        // Complete
        const { error } = await supabase.from("task_completions").insert({
          task_id: taskId,
          user_id: user.id,
          local_day: localDay,
          timezone,
        });

        if (error) throw error;
      }

      await fetchCompletions();
      return true;
    } catch (error: any) {
      console.error("Error toggling task:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update task.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Check if user has completed a specific task today
  const isTaskCompleted = (taskId: string, userId?: string) => {
    const checkUserId = userId || user?.id;
    return completions.some(
      (c) => c.task_id === taskId && c.user_id === checkUserId
    );
  };

  // Get user's completion count for today
  const getUserCompletionCount = (userId?: string) => {
    const checkUserId = userId || user?.id;
    return completions.filter((c) => c.user_id === checkUserId).length;
  };

  // Check if all tasks are completed for a user
  const areAllTasksCompleted = (userId?: string) => {
    const checkUserId = userId || user?.id;
    if (tasks.length === 0) return false;
    return tasks.every((task) => isTaskCompleted(task.id, checkUserId));
  };

  // Get completion progress (0-100)
  const getCompletionProgress = (userId?: string) => {
    if (tasks.length === 0) return 0;
    const completed = getUserCompletionCount(userId);
    return Math.round((completed / tasks.length) * 100);
  };

  return {
    tasks,
    completions,
    isLoading,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    isTaskCompleted,
    getUserCompletionCount,
    areAllTasksCompleted,
    getCompletionProgress,
    refetch: () => Promise.all([fetchTasks(), fetchCompletions()]),
  };
};

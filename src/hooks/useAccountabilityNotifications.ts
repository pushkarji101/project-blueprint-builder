import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface AccountabilityNotification {
  id: string;
  type: "friend_completed" | "falling_behind" | "streak_alert" | "group_update";
  title: string;
  message: string;
  goalId?: string;
  goalTitle?: string;
  createdAt: string;
  read: boolean;
}

const NOTIFICATIONS_KEY = "jaago_accountability_notifications";
const LAST_CHECK_KEY = "jaago_last_notification_check";

export const useAccountabilityNotifications = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<AccountabilityNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const hasShownTodayNotification = useRef<Record<string, boolean>>({});

  const today = new Date().toISOString().split("T")[0];

  // Load notifications from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(NOTIFICATIONS_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Only keep notifications from the last 7 days
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const filtered = parsed.filter(
          (n: AccountabilityNotification) => new Date(n.createdAt) > weekAgo
        );
        setNotifications(filtered);
        setUnreadCount(filtered.filter((n: AccountabilityNotification) => !n.read).length);
      } catch (e) {
        console.error("Error parsing notifications:", e);
      }
    }
  }, []);

  // Save notifications to localStorage
  useEffect(() => {
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    setUnreadCount(notifications.filter((n) => !n.read).length);
  }, [notifications]);

  const addNotification = useCallback(
    (notification: Omit<AccountabilityNotification, "id" | "createdAt" | "read">) => {
      const newNotification: AccountabilityNotification = {
        ...notification,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        read: false,
      };

      setNotifications((prev) => [newNotification, ...prev.slice(0, 49)]);

      // Show in-app toast
      toast({
        title: notification.title,
        description: notification.message,
      });

      return newNotification;
    },
    [toast]
  );

  const markAsRead = useCallback((notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  // Check for friend completions and trigger notifications
  const checkFriendCompletions = useCallback(
    async (goalId: string, goalTitle: string) => {
      if (!user) return;

      // Prevent duplicate notifications for the same goal today
      const notificationKey = `${goalId}-${today}`;
      if (hasShownTodayNotification.current[notificationKey]) {
        return;
      }

      try {
        // Get today's status for all members
        const { data: allStatus, error: statusError } = await supabase
          .from("mutual_goal_daily_status")
          .select("user_id, status")
          .eq("mutual_goal_id", goalId)
          .eq("status_date", today);

        if (statusError) throw statusError;

        // Check if current user has completed
        const userStatus = allStatus?.find((s) => s.user_id === user.id);
        const userCompleted = userStatus?.status === "completed";

        // Count completed members (excluding current user)
        const completedOthers = allStatus?.filter(
          (s) => s.user_id !== user.id && s.status === "completed"
        ).length || 0;

        // If user hasn't completed but others have, send notification
        if (!userCompleted && completedOthers > 0) {
          hasShownTodayNotification.current[notificationKey] = true;
          
          const messages = [
            "⏰ Hurry up! Your friends have already completed today's tasks.",
            "🔥 Don't break your streak — others are already done!",
            "👀 Accountability alert: You're falling behind today.",
            "💪 No excuses! Your group is waiting for you.",
            "😤 They finished. What about you?",
          ];

          const randomMessage = messages[Math.floor(Math.random() * messages.length)];

          addNotification({
            type: "falling_behind",
            title: `${completedOthers} friend${completedOthers > 1 ? "s" : ""} completed!`,
            message: randomMessage,
            goalId,
            goalTitle,
          });
        }
      } catch (error) {
        console.error("Error checking friend completions:", error);
      }
    },
    [user, today, addNotification]
  );

  // Listen for real-time updates on daily status
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("accountability-notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "mutual_goal_daily_status",
          filter: `status=eq.completed`,
        },
        async (payload) => {
          if (
            payload.new &&
            typeof payload.new === "object" &&
            "user_id" in payload.new &&
            payload.new.user_id !== user.id
          ) {
            const goalId = (payload.new as any).mutual_goal_id;
            
            // Get goal title
            const { data: goal } = await supabase
              .from("mutual_goals")
              .select("title")
              .eq("id", goalId)
              .single();

            if (goal) {
              checkFriendCompletions(goalId, goal.title);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, checkFriendCompletions]);

  return {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearNotifications,
    checkFriendCompletions,
  };
};
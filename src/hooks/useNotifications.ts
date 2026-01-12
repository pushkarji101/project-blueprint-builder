import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface NotificationSettings {
  enabled: boolean;
  dailyTaskReminder: boolean;
  mutualGoalReminder: boolean;
  streakCompleted: boolean;
  streakBroken: boolean;
  friendCompleted: boolean;
  reminderTime: string; // HH:MM format
}

const defaultSettings: NotificationSettings = {
  enabled: true,
  dailyTaskReminder: true,
  mutualGoalReminder: true,
  streakCompleted: true,
  streakBroken: true,
  friendCompleted: false,
  reminderTime: "09:00",
};

const STORAGE_KEY = "jaago_notification_settings";

export const useNotifications = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [settings, setSettings] = useState<NotificationSettings>(defaultSettings);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [isSupported, setIsSupported] = useState(false);

  // Check if notifications are supported
  useEffect(() => {
    const supported = "Notification" in window && "serviceWorker" in navigator;
    setIsSupported(supported);
    
    if (supported) {
      setPermission(Notification.permission);
    }
    
    // Load settings from localStorage
    const savedSettings = localStorage.getItem(STORAGE_KEY);
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (e) {
        console.error("Error parsing notification settings:", e);
      }
    }
  }, []);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isSupported) {
      toast({
        title: "Not Supported",
        description: "Notifications are not supported in this browser.",
        variant: "destructive",
      });
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      
      if (result === "granted") {
        toast({
          title: "Notifications Enabled! 🔔",
          description: "You'll receive reminders to stay on track.",
        });
        return true;
      } else {
        toast({
          title: "Notifications Blocked",
          description: "Enable notifications in your browser settings.",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      console.error("Error requesting notification permission:", error);
      return false;
    }
  }, [isSupported, toast]);

  const updateSettings = useCallback((newSettings: Partial<NotificationSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  }, []);

  const toggleNotifications = useCallback(async (enabled: boolean) => {
    if (enabled && permission !== "granted") {
      const granted = await requestPermission();
      if (!granted) return;
    }
    
    updateSettings({ enabled });
    
    // Update profile
    if (user) {
      await supabase
        .from("profiles")
        .update({ notification_enabled: enabled })
        .eq("id", user.id);
    }
  }, [permission, requestPermission, updateSettings, user]);

  const sendNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (!isSupported || permission !== "granted" || !settings.enabled) {
      return;
    }

    try {
      new Notification(title, {
        icon: "/jaago-icon-192.png",
        badge: "/jaago-icon-192.png",
        ...options,
      });
    } catch (error) {
      console.error("Error sending notification:", error);
    }
  }, [isSupported, permission, settings.enabled]);

  const sendStreakNotification = useCallback((streak: number, broken: boolean = false) => {
    if (broken && settings.streakBroken) {
      sendNotification("Streak Broken! 💔", {
        body: "You missed yesterday. Start fresh today!",
        tag: "streak-broken",
      });
    } else if (!broken && settings.streakCompleted) {
      sendNotification(`${streak} Day Streak! 🔥`, {
        body: "Keep the momentum going!",
        tag: "streak-completed",
      });
    }
  }, [settings.streakBroken, settings.streakCompleted, sendNotification]);

  const sendDailyReminder = useCallback(() => {
    if (settings.dailyTaskReminder) {
      sendNotification("Time to JAAGO! ⏰", {
        body: "Complete your daily tasks to maintain your streak.",
        tag: "daily-reminder",
      });
    }
  }, [settings.dailyTaskReminder, sendNotification]);

  const sendMutualGoalReminder = useCallback((goalTitle: string) => {
    if (settings.mutualGoalReminder) {
      sendNotification("Group Goal Reminder 👥", {
        body: `Mark your progress for "${goalTitle}"`,
        tag: "mutual-goal-reminder",
      });
    }
  }, [settings.mutualGoalReminder, sendNotification]);

  const sendFriendCompletedNotification = useCallback((friendName: string, goalTitle: string) => {
    if (settings.friendCompleted) {
      sendNotification(`${friendName} completed their goal! 🎉`, {
        body: `They finished "${goalTitle}". Don't fall behind!`,
        tag: "friend-completed",
      });
    }
  }, [settings.friendCompleted, sendNotification]);

  // Schedule daily reminder using service worker
  const scheduleDailyReminder = useCallback(async () => {
    if (!isSupported || permission !== "granted" || !settings.enabled) {
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      
      // Parse reminder time
      const [hours, minutes] = settings.reminderTime.split(":").map(Number);
      const now = new Date();
      let scheduledTime = new Date(now);
      scheduledTime.setHours(hours, minutes, 0, 0);
      
      // If time has passed today, schedule for tomorrow
      if (scheduledTime <= now) {
        scheduledTime.setDate(scheduledTime.getDate() + 1);
      }

      // Use the Periodic Background Sync API if available
      if ("periodicSync" in registration) {
        try {
          await (registration as any).periodicSync.register("daily-reminder", {
            minInterval: 24 * 60 * 60 * 1000, // 24 hours
          });
        } catch (e) {
          console.log("Periodic sync not available:", e);
        }
      }

      console.log("Daily reminder scheduled for:", scheduledTime);
    } catch (error) {
      console.error("Error scheduling daily reminder:", error);
    }
  }, [isSupported, permission, settings.enabled, settings.reminderTime]);

  // Setup reminder when settings change
  useEffect(() => {
    if (settings.enabled && settings.dailyTaskReminder) {
      scheduleDailyReminder();
    }
  }, [settings.enabled, settings.dailyTaskReminder, settings.reminderTime, scheduleDailyReminder]);

  return {
    settings,
    permission,
    isSupported,
    requestPermission,
    updateSettings,
    toggleNotifications,
    sendNotification,
    sendStreakNotification,
    sendDailyReminder,
    sendMutualGoalReminder,
    sendFriendCompletedNotification,
  };
};

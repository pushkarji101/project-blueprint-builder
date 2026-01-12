import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface Profile {
  id: string;
  name: string;
  username: string | null;
  avatar_url: string | null;
  notification_enabled: boolean;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export type ConsistencyLevel = "beginner" | "consistent" | "disciplined" | "elite";

export const useProfile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) throw error;
      setProfile(data as Profile);
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user, fetchProfile]);

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", user.id);

      if (error) throw error;

      await fetchProfile();

      toast({
        title: "Profile Updated",
        description: "Your changes have been saved.",
      });

      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update profile.",
        variant: "destructive",
      });
      return false;
    }
  };

  const updateUsername = async (username: string) => {
    return updateProfile({ username });
  };

  const updateName = async (name: string) => {
    return updateProfile({ name });
  };

  const toggleNotifications = async () => {
    if (!profile) return false;
    return updateProfile({ notification_enabled: !profile.notification_enabled });
  };

  const getConsistencyLevel = (longestStreak: number): ConsistencyLevel => {
    if (longestStreak >= 90) return "elite";
    if (longestStreak >= 31) return "disciplined";
    if (longestStreak >= 8) return "consistent";
    return "beginner";
  };

  const getConsistencyLabel = (level: ConsistencyLevel): string => {
    switch (level) {
      case "elite":
        return "Elite 🏆";
      case "disciplined":
        return "Disciplined 💪";
      case "consistent":
        return "Consistent 🔥";
      default:
        return "Beginner 🌱";
    }
  };

  const getConsistencyColor = (level: ConsistencyLevel): string => {
    switch (level) {
      case "elite":
        return "text-yellow-500";
      case "disciplined":
        return "text-purple-500";
      case "consistent":
        return "text-orange-500";
      default:
        return "text-green-500";
    }
  };

  return {
    profile,
    isLoading,
    updateProfile,
    updateUsername,
    updateName,
    toggleNotifications,
    getConsistencyLevel,
    getConsistencyLabel,
    getConsistencyColor,
    refetch: fetchProfile,
  };
};

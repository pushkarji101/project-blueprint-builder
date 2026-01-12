import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface MutualGoal {
  id: string;
  creator_id: string;
  title: string;
  description: string | null;
  duration_days: number;
  start_date: string;
  end_date: string;
  invite_code: string;
  is_active: boolean;
  created_at: string;
}

export interface MutualGoalMember {
  id: string;
  mutual_goal_id: string;
  user_id: string;
  total_completed: number;
  total_failed: number;
  joined_at: string;
  profile?: {
    name: string;
    avatar_url: string | null;
  };
}

export interface MutualGoalDailyStatus {
  id: string;
  mutual_goal_id: string;
  user_id: string;
  status_date: string;
  status: string;
  completed_at: string | null;
}

export const useMutualGoals = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [mutualGoals, setMutualGoals] = useState<MutualGoal[]>([]);
  const [members, setMembers] = useState<Record<string, MutualGoalMember[]>>({});
  const [dailyStatus, setDailyStatus] = useState<Record<string, MutualGoalDailyStatus[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  const today = new Date().toISOString().split("T")[0];

  const fetchMutualGoals = useCallback(async () => {
    if (!user) return;

    try {
      // Get all mutual goals where user is creator or member
      const { data, error } = await supabase
        .from("mutual_goals")
        .select("*")
        .eq("is_active", true);

      if (error) throw error;
      setMutualGoals((data as MutualGoal[]) || []);
    } catch (error) {
      console.error("Error fetching mutual goals:", error);
    }
  }, [user]);

  const fetchMembers = useCallback(async (goalId: string) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("mutual_goal_members")
        .select(`
          *,
          profiles:user_id (
            name,
            avatar_url
          )
        `)
        .eq("mutual_goal_id", goalId);

      if (error) throw error;

      setMembers((prev) => ({
        ...prev,
        [goalId]: (data || []).map((m: any) => ({
          ...m,
          profile: m.profiles,
        })),
      }));
    } catch (error) {
      console.error("Error fetching members:", error);
    }
  }, [user]);

  const fetchDailyStatus = useCallback(async (goalId: string) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("mutual_goal_daily_status")
        .select("*")
        .eq("mutual_goal_id", goalId)
        .eq("status_date", today);

      if (error) throw error;

      setDailyStatus((prev) => ({
        ...prev,
        [goalId]: (data as MutualGoalDailyStatus[]) || [],
      }));
    } catch (error) {
      console.error("Error fetching daily status:", error);
    }
  }, [user, today]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await fetchMutualGoals();
      setIsLoading(false);
    };

    if (user) {
      loadData();
    }
  }, [user, fetchMutualGoals]);

  // Set up real-time subscriptions
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("mutual-goals-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "mutual_goal_daily_status",
        },
        (payload) => {
          // Refetch status for affected goal
          if (payload.new && typeof payload.new === 'object' && 'mutual_goal_id' in payload.new) {
            fetchDailyStatus(payload.new.mutual_goal_id as string);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchDailyStatus]);

  const createMutualGoal = async (title: string, description: string, durationDays: number) => {
    if (!user) return null;

    try {
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + durationDays);

      const { data, error } = await supabase
        .from("mutual_goals")
        .insert({
          creator_id: user.id,
          title,
          description,
          duration_days: durationDays,
          end_date: endDate.toISOString().split("T")[0],
        })
        .select()
        .single();

      if (error) throw error;

      // Auto-join as member
      await supabase.from("mutual_goal_members").insert({
        mutual_goal_id: data.id,
        user_id: user.id,
      });

      await fetchMutualGoals();

      toast({
        title: "Mutual Goal Created! 👥",
        description: `Invite code: ${data.invite_code}`,
      });

      return data as MutualGoal;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create mutual goal.",
        variant: "destructive",
      });
      return null;
    }
  };

  const joinMutualGoal = async (inviteCode: string) => {
    if (!user) return false;

    try {
      const { data, error } = await supabase.rpc("join_mutual_goal_by_invite_code", {
        p_invite_code: inviteCode,
      });

      if (error) throw error;

      const result = data as { success: boolean; error?: string; mutual_goal_id?: string };

      if (!result.success) {
        toast({
          title: "Error",
          description: result.error || "Failed to join group.",
          variant: "destructive",
        });
        return false;
      }

      await fetchMutualGoals();

      toast({
        title: "Joined Goal! 🤝",
        description: "You're now part of the accountability group.",
      });

      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to join group.",
        variant: "destructive",
      });
      return false;
    }
  };

  const leaveMutualGoal = async (goalId: string) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from("mutual_goal_members")
        .delete()
        .eq("mutual_goal_id", goalId)
        .eq("user_id", user.id);

      if (error) throw error;

      await fetchMutualGoals();

      toast({
        title: "Left Group",
        description: "You've left the accountability group.",
      });

      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to leave group.",
        variant: "destructive",
      });
      return false;
    }
  };

  const updateDailyStatus = async (goalId: string, status: "completed" | "pending" | "failed") => {
    if (!user) return false;

    try {
      // Upsert daily status
      const { error } = await supabase.from("mutual_goal_daily_status").upsert(
        {
          mutual_goal_id: goalId,
          user_id: user.id,
          status_date: today,
          status,
          completed_at: status === "completed" ? new Date().toISOString() : null,
        },
        {
          onConflict: "mutual_goal_id,user_id,status_date",
        }
      );

      if (error) throw error;

      await fetchDailyStatus(goalId);

      if (status === "completed") {
        toast({
          title: "Daily Goal Completed! 🔥",
          description: "Your group can see your progress!",
        });
      }

      return true;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update status.",
        variant: "destructive",
      });
      return false;
    }
  };

  const getShareLink = (inviteCode: string) => {
    return `${window.location.origin}/join/${inviteCode}`;
  };

  const shareToWhatsApp = (inviteCode: string, goalTitle: string) => {
    const text = `Join my JAAGO accountability group: "${goalTitle}"\n\nUse invite code: ${inviteCode}\n\nOr join directly: ${getShareLink(inviteCode)}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const shareNative = async (inviteCode: string, goalTitle: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join JAAGO Group",
          text: `Join my accountability group: "${goalTitle}"\nInvite code: ${inviteCode}`,
          url: getShareLink(inviteCode),
        });
        return true;
      } catch (error) {
        // User cancelled or share failed
        return false;
      }
    }
    return false;
  };

  const copyInviteLink = async (inviteCode: string) => {
    try {
      await navigator.clipboard.writeText(getShareLink(inviteCode));
      toast({
        title: "Link Copied! 📋",
        description: "Share this link with your friends.",
      });
      return true;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy link.",
        variant: "destructive",
      });
      return false;
    }
  };

  return {
    mutualGoals,
    members,
    dailyStatus,
    isLoading,
    createMutualGoal,
    joinMutualGoal,
    leaveMutualGoal,
    updateDailyStatus,
    fetchMembers,
    fetchDailyStatus,
    getShareLink,
    shareToWhatsApp,
    shareNative,
    copyInviteLink,
    refetch: fetchMutualGoals,
  };
};

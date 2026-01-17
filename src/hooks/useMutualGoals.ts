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
  invite_link: string | null;
  is_active: boolean;
  created_at: string;
}

export interface GroupMemberStreak {
  id: string;
  mutual_goal_id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_completed_date: string | null;
  streak_broken_at: string | null;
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
  streak?: GroupMemberStreak;
}

export interface MutualGoalDailyStatus {
  id: string;
  mutual_goal_id: string;
  user_id: string;
  status_date: string;
  status: "pending" | "completed" | "failed";
  completed_at: string | null;
}

export const useMutualGoals = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [mutualGoals, setMutualGoals] = useState<MutualGoal[]>([]);
  const [members, setMembers] = useState<Record<string, MutualGoalMember[]>>({});
  const [dailyStatus, setDailyStatus] = useState<Record<string, MutualGoalDailyStatus[]>>({});
  const [memberStreaks, setMemberStreaks] = useState<Record<string, GroupMemberStreak[]>>({});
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
      
      // Cast to proper type with invite_link
      const goals = (data || []).map((g: any) => ({
        ...g,
        invite_link: g.invite_link || null,
      })) as MutualGoal[];
      
      setMutualGoals(goals);
    } catch (error) {
      console.error("Error fetching mutual goals:", error);
    }
  }, [user]);

  const fetchMembers = useCallback(async (goalId: string) => {
    if (!user) return;

    try {
      // First get all members
      const { data: membersData, error: membersError } = await supabase
        .from("mutual_goal_members")
        .select("*")
        .eq("mutual_goal_id", goalId);

      if (membersError) throw membersError;

      // Then fetch public profile data for all members using the view
      const userIds = (membersData || []).map((m) => m.user_id);
      const { data: profilesData, error: profilesError } = await supabase
        .from("profiles_public")
        .select("id, name, avatar_url")
        .in("id", userIds);

      if (profilesError) throw profilesError;

      // Create a map of profiles by user id
      const profilesMap = (profilesData || []).reduce((acc: Record<string, any>, p: any) => {
        acc[p.id] = { name: p.name, avatar_url: p.avatar_url };
        return acc;
      }, {});

      setMembers((prev) => ({
        ...prev,
        [goalId]: (membersData || []).map((m: any) => ({
          ...m,
          profile: profilesMap[m.user_id] || { name: "Unknown", avatar_url: null },
        })),
      }));
    } catch (error) {
      console.error("Error fetching members:", error);
    }
  }, [user]);

  const fetchMemberStreaks = useCallback(async (goalId: string) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("group_member_streaks")
        .select("*")
        .eq("mutual_goal_id", goalId);

      if (error) throw error;

      setMemberStreaks((prev) => ({
        ...prev,
        [goalId]: (data as GroupMemberStreak[]) || [],
      }));
    } catch (error) {
      console.error("Error fetching member streaks:", error);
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

  // Fetch members and streaks when goals change
  useEffect(() => {
    mutualGoals.forEach((goal) => {
      fetchMembers(goal.id);
      fetchDailyStatus(goal.id);
      fetchMemberStreaks(goal.id);
    });
  }, [mutualGoals, fetchMembers, fetchDailyStatus, fetchMemberStreaks]);

  // Set up real-time subscriptions
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("mutual-goals-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "mutual_goal_daily_status",
        },
        (payload) => {
          if (payload.new && typeof payload.new === "object" && "mutual_goal_id" in payload.new) {
            fetchDailyStatus(payload.new.mutual_goal_id as string);
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "group_member_streaks",
        },
        (payload) => {
          if (payload.new && typeof payload.new === "object" && "mutual_goal_id" in payload.new) {
            fetchMemberStreaks(payload.new.mutual_goal_id as string);
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "mutual_goal_members",
        },
        (payload) => {
          if (payload.new && typeof payload.new === "object" && "mutual_goal_id" in payload.new) {
            fetchMembers(payload.new.mutual_goal_id as string);
          }
          // Refetch all goals to update member counts
          fetchMutualGoals();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchDailyStatus, fetchMemberStreaks, fetchMembers, fetchMutualGoals]);

  const createMutualGoal = async (title: string, description: string, durationDays: number) => {
    if (!user) return null;

    try {
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + durationDays);

      // Generate invite link
      const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const inviteLink = `${window.location.origin}/join/${inviteCode}`;

      const { data, error } = await supabase
        .from("mutual_goals")
        .insert({
          creator_id: user.id,
          title,
          description,
          duration_days: durationDays,
          end_date: endDate.toISOString().split("T")[0],
          invite_link: inviteLink,
        })
        .select()
        .single();

      if (error) throw error;

      // Auto-join as member (trigger will create streak)
      await supabase.from("mutual_goal_members").insert({
        mutual_goal_id: data.id,
        user_id: user.id,
      });

      await fetchMutualGoals();

      toast({
        title: "Group Created! 👥",
        description: `Invite code: ${data.invite_code}`,
      });

      return { ...data, invite_link: inviteLink } as MutualGoal;
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create group.",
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
        title: "Joined Group! 🤝",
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
      // Use upsert with the unique constraint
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
      await fetchMemberStreaks(goalId);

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

  const shareToWhatsApp = (goal: MutualGoal) => {
    if (!goal?.id) {
      toast({
        title: "Not Ready",
        description: "Group not ready to share yet.",
        variant: "destructive",
      });
      return;
    }

    const message = `🔥 Join my JAAGO accountability group

🎯 Goal: ${goal.title}
⏳ Duration: ${goal.duration_days} days

👉 Join here: ${getShareLink(goal.invite_code)}

"If you fail, everyone sees it."`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;
    
    // Open WhatsApp - works on mobile (opens app) and desktop (opens web)
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  const shareNative = async (goal: MutualGoal) => {
    if (!goal?.id) {
      toast({
        title: "Not Ready",
        description: "Group not ready to share yet.",
        variant: "destructive",
      });
      return false;
    }

    const shareText = `🔥 Join my JAAGO accountability group

🎯 Goal: ${goal.title}
⏳ Duration: ${goal.duration_days} days

"If you fail, everyone sees it."`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join JAAGO Group",
          text: shareText,
          url: getShareLink(goal.invite_code),
        });
        return true;
      } catch (error) {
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

  const copyInviteCode = async (inviteCode: string) => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      toast({
        title: "Code Copied! 📋",
        description: "Share this code with your friends.",
      });
      return true;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy code.",
        variant: "destructive",
      });
      return false;
    }
  };

  // Get member with their streak data
  const getMembersWithStreaks = (goalId: string): MutualGoalMember[] => {
    const goalMembers = members[goalId] || [];
    const goalStreaks = memberStreaks[goalId] || [];

    return goalMembers.map((member) => ({
      ...member,
      streak: goalStreaks.find((s) => s.user_id === member.user_id),
    }));
  };

  // Get user's status for a goal
  const getUserStatus = (goalId: string): MutualGoalDailyStatus | undefined => {
    if (!user) return undefined;
    return dailyStatus[goalId]?.find((s) => s.user_id === user.id);
  };

  // Get user's streak for a goal
  const getUserStreak = (goalId: string): GroupMemberStreak | undefined => {
    if (!user) return undefined;
    return memberStreaks[goalId]?.find((s) => s.user_id === user.id);
  };

  // Check if user is admin (creator) of a goal
  const isAdmin = (goalId: string): boolean => {
    if (!user) return false;
    const goal = mutualGoals.find((g) => g.id === goalId);
    return goal?.creator_id === user.id;
  };

  return {
    mutualGoals,
    members,
    dailyStatus,
    memberStreaks,
    isLoading,
    createMutualGoal,
    joinMutualGoal,
    leaveMutualGoal,
    updateDailyStatus,
    fetchMembers,
    fetchDailyStatus,
    fetchMemberStreaks,
    getShareLink,
    shareToWhatsApp,
    shareNative,
    copyInviteLink,
    copyInviteCode,
    getMembersWithStreaks,
    getUserStatus,
    getUserStreak,
    isAdmin,
    refetch: fetchMutualGoals,
  };
};

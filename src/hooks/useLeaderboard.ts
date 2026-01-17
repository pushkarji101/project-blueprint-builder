import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  username: string | null;
  display_name: string;
  avatar_url: string | null;
  current_streak: number;
  longest_streak: number;
  total_completed: number;
  today_status: "completed" | "pending";
  completion_rate: number;
}

export const useLeaderboard = (groupId?: string) => {
  const { user } = useAuth();
  const [rankings, setRankings] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRank, setUserRank] = useState<LeaderboardEntry | null>(null);

  const fetchRankings = useCallback(async () => {
    if (!user || !groupId) return;

    try {
      const { data, error } = await supabase.rpc("get_group_rankings", {
        p_group_id: groupId,
      });

      if (error) throw error;

      const entries = (data as LeaderboardEntry[]) || [];
      setRankings(entries);

      // Find current user's rank
      const currentUserRank = entries.find((e) => e.user_id === user.id) || null;
      setUserRank(currentUserRank);
    } catch (error) {
      console.error("Error fetching rankings:", error);
    }
  }, [user, groupId]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await fetchRankings();
      setIsLoading(false);
    };

    if (user && groupId) {
      loadData();
    }
  }, [user, groupId, fetchRankings]);

  // Real-time updates
  useEffect(() => {
    if (!user || !groupId) return;

    const channel = supabase
      .channel(`leaderboard-${groupId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "mutual_goal_daily_status",
          filter: `mutual_goal_id=eq.${groupId}`,
        },
        () => {
          fetchRankings();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "group_member_streaks",
          filter: `mutual_goal_id=eq.${groupId}`,
        },
        () => {
          fetchRankings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, groupId, fetchRankings]);

  // Get badge for a member
  const getBadge = (entry: LeaderboardEntry, allEntries: LeaderboardEntry[]) => {
    const badges: { type: string; label: string; color: string }[] = [];

    // Leader badge
    if (entry.rank === 1) {
      badges.push({
        type: "leader",
        label: "👑 Leader",
        color: "bg-amber-500/20 text-amber-500",
      });
    }

    // Streak King - highest current streak
    const maxStreak = Math.max(...allEntries.map((e) => e.current_streak));
    if (entry.current_streak === maxStreak && maxStreak > 0) {
      badges.push({
        type: "streak_king",
        label: "🔥 Streak King",
        color: "bg-orange-500/20 text-orange-500",
      });
    }

    // Most Consistent - highest completion rate
    const maxRate = Math.max(...allEntries.map((e) => e.completion_rate));
    if (entry.completion_rate === maxRate && maxRate >= 80) {
      badges.push({
        type: "consistent",
        label: "💪 Most Consistent",
        color: "bg-green-500/20 text-green-500",
      });
    }

    // Completed today
    if (entry.today_status === "completed") {
      badges.push({
        type: "done_today",
        label: "✅ Done",
        color: "bg-emerald-500/20 text-emerald-500",
      });
    }

    return badges;
  };

  return {
    rankings,
    userRank,
    isLoading,
    getBadge,
    refetch: fetchRankings,
  };
};

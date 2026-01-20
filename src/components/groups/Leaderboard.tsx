import { useState, useEffect, useRef } from "react";
import { Trophy, Flame, Check, Clock, Crown, Medal, TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useLeaderboard, LeaderboardEntry } from "@/hooks/useLeaderboard";
import { useAuth } from "@/hooks/useAuth";
import { useFeedback } from "@/hooks/useFeedbackSystem";
import { cn } from "@/lib/utils";

interface LeaderboardProps {
  groupId: string;
}

export const Leaderboard = ({ groupId }: LeaderboardProps) => {
  const { user } = useAuth();
  const { rankings, userRank, isLoading, getBadge } = useLeaderboard(groupId);
  const { triggerFeedback } = useFeedback();
  const previousRankRef = useRef<number | null>(null);
  const [rankChange, setRankChange] = useState<"up" | "down" | null>(null);

  // Track rank changes
  useEffect(() => {
    if (userRank && previousRankRef.current !== null) {
      if (userRank.rank < previousRankRef.current) {
        setRankChange("up");
        triggerFeedback("rank_up", { newRank: userRank.rank });
        setTimeout(() => setRankChange(null), 3000);
      } else if (userRank.rank > previousRankRef.current) {
        setRankChange("down");
        triggerFeedback("rank_down", { newRank: userRank.rank });
        setTimeout(() => setRankChange(null), 3000);
      }
    }
    if (userRank) {
      previousRankRef.current = userRank.rank;
    }
  }, [userRank?.rank, triggerFeedback]);

  if (isLoading) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Trophy className="h-4 w-4 text-amber-500" />
            Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-5 w-5 text-amber-500 drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]" />;
      case 2:
        return <Medal className="h-5 w-5 text-slate-400" />;
      case 3:
        return <Medal className="h-5 w-5 text-amber-700" />;
      default:
        return (
          <span className="flex h-6 w-6 items-center justify-center text-sm font-bold text-muted-foreground">
            {rank}
          </span>
        );
    }
  };

  const getRankBg = (rank: number, isCurrentUser: boolean) => {
    if (isCurrentUser) return "bg-primary/10 border-primary/40 shadow-[0_0_15px_rgba(var(--primary),0.15)]";
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-amber-500/15 to-amber-500/5 border-amber-500/40";
      case 2:
        return "bg-gradient-to-r from-slate-500/10 to-slate-500/5 border-slate-500/30";
      case 3:
        return "bg-gradient-to-r from-amber-700/10 to-amber-700/5 border-amber-700/30";
      default:
        return "bg-card/50 border-border/50";
    }
  };

  return (
    <Card className="glass-card overflow-hidden">
      <CardHeader className="pb-3 border-b border-border/30">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <Trophy className="h-4 w-4 text-amber-500" />
          Leaderboard
        </CardTitle>
        {userRank && (
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">
              Your rank: <span className="font-bold text-foreground">#{userRank.rank}</span>
            </p>
            {rankChange === "up" && (
              <Badge className="bg-accent/20 text-accent border-accent/30 animate-bounce">
                <TrendingUp className="h-3 w-3 mr-1" />
                Rank up!
              </Badge>
            )}
            {rankChange === "down" && (
              <Badge className="bg-destructive/20 text-destructive border-destructive/30 animate-pulse">
                <TrendingDown className="h-3 w-3 mr-1" />
                Dropped
              </Badge>
            )}
          </div>
        )}
      </CardHeader>

      <CardContent className="pt-4">
        {rankings.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-muted-foreground">
              No members yet. Invite friends to compete!
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {rankings.map((entry, index) => {
              const isCurrentUser = entry.user_id === user?.id;
              const badges = getBadge(entry, rankings);

              return (
                <div
                  key={entry.user_id}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3 transition-all duration-300",
                    getRankBg(entry.rank, isCurrentUser),
                    isCurrentUser && rankChange && "animate-pulse"
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Rank */}
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center">
                    {getRankIcon(entry.rank)}
                  </div>

                  {/* Avatar */}
                  <div
                    className={cn(
                      "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold transition-all",
                      entry.current_streak >= 7
                        ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/30 animate-pulse"
                        : "bg-primary/10 text-primary"
                    )}
                  >
                    {entry.display_name?.charAt(0).toUpperCase() || "?"}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate">
                        {entry.display_name || entry.username || "User"}
                        {isCurrentUser && (
                          <span className="text-primary ml-1 font-bold">(You)</span>
                        )}
                      </p>
                      {entry.today_status === "completed" ? (
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-accent/20">
                          <Check className="h-3 w-3 text-accent" />
                        </div>
                      ) : (
                        <Clock className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="flex items-center gap-1">
                        <Flame
                          className={cn(
                            "h-3.5 w-3.5",
                            entry.current_streak >= 7
                              ? "text-primary animate-flame"
                              : entry.current_streak > 0
                                ? "text-primary/70"
                                : "text-muted-foreground"
                          )}
                        />
                        <span className="text-xs text-muted-foreground font-medium">
                          {entry.current_streak}d
                        </span>
                      </div>
                      <span className={cn(
                        "text-xs font-medium",
                        entry.completion_rate >= 80 ? "text-accent" : "text-muted-foreground"
                      )}>
                        {entry.completion_rate}%
                      </span>
                    </div>
                    {/* Badges */}
                    {badges.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {badges.slice(0, 2).map((badge) => (
                          <Badge
                            key={badge.type}
                            variant="secondary"
                            className={cn("text-[10px] px-1.5 py-0", badge.color)}
                          >
                            {badge.label}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

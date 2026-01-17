import { Trophy, Flame, Check, Clock, Crown, Medal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useLeaderboard, LeaderboardEntry } from "@/hooks/useLeaderboard";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

interface LeaderboardProps {
  groupId: string;
}

export const Leaderboard = ({ groupId }: LeaderboardProps) => {
  const { user } = useAuth();
  const { rankings, userRank, isLoading, getBadge } = useLeaderboard(groupId);

  if (isLoading) {
    return (
      <Card>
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
        return <Crown className="h-4 w-4 text-amber-500" />;
      case 2:
        return <Medal className="h-4 w-4 text-slate-400" />;
      case 3:
        return <Medal className="h-4 w-4 text-amber-700" />;
      default:
        return (
          <span className="flex h-5 w-5 items-center justify-center text-xs font-medium text-muted-foreground">
            {rank}
          </span>
        );
    }
  };

  const getRankBg = (rank: number, isCurrentUser: boolean) => {
    if (isCurrentUser) return "bg-primary/10 border-primary/30";
    switch (rank) {
      case 1:
        return "bg-amber-500/10 border-amber-500/30";
      case 2:
        return "bg-slate-500/10 border-slate-500/30";
      case 3:
        return "bg-amber-700/10 border-amber-700/30";
      default:
        return "bg-background/50 border-border/50";
    }
  };

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <Trophy className="h-4 w-4 text-amber-500" />
          Leaderboard
        </CardTitle>
        {userRank && (
          <p className="text-sm text-muted-foreground">
            Your rank: #{userRank.rank} • {userRank.completion_rate}% completion
          </p>
        )}
      </CardHeader>

      <CardContent className="pt-0">
        {rankings.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-muted-foreground">
              No members yet. Invite friends to compete!
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {rankings.map((entry) => {
              const isCurrentUser = entry.user_id === user?.id;
              const badges = getBadge(entry, rankings);

              return (
                <div
                  key={entry.user_id}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border p-3 transition-all",
                    getRankBg(entry.rank, isCurrentUser)
                  )}
                >
                  {/* Rank */}
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center">
                    {getRankIcon(entry.rank)}
                  </div>

                  {/* Avatar */}
                  <div
                    className={cn(
                      "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold",
                      entry.current_streak >= 7
                        ? "bg-gradient-to-br from-orange-400 to-red-500 text-white shadow-lg shadow-orange-500/30"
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
                          <span className="text-primary ml-1">(You)</span>
                        )}
                      </p>
                      {entry.today_status === "completed" ? (
                        <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                      ) : (
                        <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="flex items-center gap-1">
                        <Flame
                          className={cn(
                            "h-3 w-3",
                            entry.current_streak > 0
                              ? "text-orange-500"
                              : "text-muted-foreground"
                          )}
                        />
                        <span className="text-xs text-muted-foreground">
                          {entry.current_streak} day streak
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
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

import { useMemo } from "react";
import { format, subDays, startOfDay } from "date-fns";
import { Flame } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface StreakHeatMapProps {
  currentStreak: number;
  bestStreak: number;
  completionData?: { date: string; completed: boolean }[];
}

export const StreakHeatMap = ({ 
  currentStreak, 
  bestStreak, 
  completionData = [] 
}: StreakHeatMapProps) => {
  // Generate last 30 days
  const days = useMemo(() => {
    const today = startOfDay(new Date());
    return Array.from({ length: 30 }, (_, i) => {
      const date = subDays(today, 29 - i);
      const dateStr = format(date, "yyyy-MM-dd");
      const completion = completionData.find(d => d.date === dateStr);
      return {
        date,
        dateStr,
        completed: completion?.completed ?? false,
        isToday: i === 29,
      };
    });
  }, [completionData]);

  // Get flame level based on streak
  const getFlameLevel = (streak: number) => {
    if (streak >= 30) return { color: "bg-blue-500", glow: "glow-blue", label: "Legendary" };
    if (streak >= 7) return { color: "bg-primary", glow: "glow-orange", label: "On Fire" };
    if (streak >= 1) return { color: "bg-orange-400", glow: "", label: "Building" };
    return { color: "bg-muted", glow: "", label: "Start Today" };
  };

  const flameLevel = getFlameLevel(currentStreak);

  return (
    <Card className="glass-card overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Flame className={`h-5 w-5 text-primary ${currentStreak > 0 ? "animate-flame" : ""}`} />
            Streak Progress
          </CardTitle>
          <span className="text-xs text-muted-foreground">{flameLevel.label}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Streak Stats */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`flex flex-col items-center p-3 rounded-xl ${
              currentStreak > 0 ? "bg-primary/20" : "bg-muted"
            } ${flameLevel.glow}`}>
              <span className={`text-2xl font-bold ${
                currentStreak > 0 ? "text-primary" : "text-muted-foreground"
              }`}>
                {currentStreak}
              </span>
              <span className="text-xs text-muted-foreground">Current</span>
            </div>
            <div className="flex flex-col items-center p-3 rounded-xl bg-muted">
              <span className="text-2xl font-bold text-foreground">
                {bestStreak}
              </span>
              <span className="text-xs text-muted-foreground">Best</span>
            </div>
          </div>
          
          {/* Flame Icon with level */}
          <div className={`p-3 rounded-full ${flameLevel.color} ${flameLevel.glow} transition-all duration-300`}>
            <Flame className={`h-8 w-8 text-white ${currentStreak > 0 ? "animate-flame" : ""}`} />
          </div>
        </div>

        {/* 30-day Heat Map */}
        <div>
          <p className="text-xs text-muted-foreground mb-2">Last 30 Days</p>
          <div className="grid grid-cols-10 gap-1">
            {days.map((day, index) => (
              <Tooltip key={day.dateStr}>
                <TooltipTrigger asChild>
                  <div
                    className={`
                      aspect-square rounded-sm transition-all duration-200 cursor-pointer
                      ${day.completed 
                        ? currentStreak >= 30 
                          ? "bg-blue-500/80 hover:bg-blue-500" 
                          : currentStreak >= 7
                            ? "bg-primary/80 hover:bg-primary"
                            : "bg-orange-400/80 hover:bg-orange-400"
                        : "bg-muted/50 hover:bg-muted"
                      }
                      ${day.isToday ? "ring-2 ring-primary ring-offset-1 ring-offset-background" : ""}
                    `}
                  />
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">
                  <p>{format(day.date, "MMM d")}</p>
                  <p className={day.completed ? "text-accent" : "text-muted-foreground"}>
                    {day.completed ? "Completed ✓" : "Missed"}
                  </p>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </div>

        {/* Streak message */}
        <div className="text-center pt-2 border-t border-border/50">
          {currentStreak === 0 ? (
            <p className="text-sm text-muted-foreground">
              🔥 Start your streak today!
            </p>
          ) : currentStreak >= 30 ? (
            <p className="text-sm text-blue-400 font-medium">
              ⚡ Legendary! 30+ day streak!
            </p>
          ) : currentStreak >= 7 ? (
            <p className="text-sm text-primary font-medium">
              🔥 You're on fire! Keep it going!
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              🔗 {7 - currentStreak} more days to unlock fire mode!
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

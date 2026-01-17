import { Star, Flame, Trophy, Calendar, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface GoalCardProps {
  title: string;
  category: string;
  currentStreak: number;
  bestStreak: number;
  currentDay: number;
  totalDays: number;
  daysRemaining: number;
  isPrimary?: boolean;
  onClick?: () => void;
}

const getCategoryEmoji = (category: string) => {
  switch (category) {
    case "career": return "💼";
    case "fitness": return "💪";
    case "skill": return "🎯";
    case "money": return "💰";
    case "discipline": return "🧘";
    default: return "🎯";
  }
};

export const GoalCard = ({
  title,
  category,
  currentStreak,
  bestStreak,
  currentDay,
  totalDays,
  daysRemaining,
  isPrimary = false,
  onClick,
}: GoalCardProps) => {
  const progressPercent = (currentDay / totalDays) * 100;

  if (isPrimary) {
    return (
      <Card className="glass-card border-primary/30 overflow-hidden relative">
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        
        <CardHeader className="pb-2 relative">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Star className="h-5 w-5 text-primary fill-primary animate-pulse" />
              Primary Goal
            </CardTitle>
            <Badge variant="secondary" className="text-xs font-semibold bg-secondary/50 backdrop-blur-sm">
              {getCategoryEmoji(category)} {category}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="relative space-y-4">
          <p className="font-bold text-lg text-foreground">{title}</p>
          
          {/* Day Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <span className="text-foreground font-medium">Day {currentDay}</span>
                <span className="text-muted-foreground">of {totalDays}</span>
              </div>
              <span className="text-muted-foreground">{daysRemaining} left</span>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </div>

          {/* Streak Stats */}
          <div className="flex items-center justify-between pt-2 border-t border-border/30">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${
              currentStreak > 0 
                ? "bg-primary/20 glow-orange" 
                : "bg-muted"
            }`}>
              <Flame className={`h-5 w-5 ${
                currentStreak > 0 
                  ? "text-primary animate-flame" 
                  : "text-muted-foreground"
              }`} />
              <span className={`font-bold ${
                currentStreak > 0 
                  ? "text-primary" 
                  : "text-muted-foreground"
              }`}>
                {currentStreak}
              </span>
              <span className="text-xs text-muted-foreground">streak</span>
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Trophy className="h-4 w-4 text-primary" />
              Best: {bestStreak}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Compact card for other goals
  return (
    <Card 
      className="glass-card cursor-pointer hover:border-primary/50 transition-all duration-200 hover:shadow-md active-scale"
      onClick={onClick}
    >
      <CardContent className="flex items-center justify-between py-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{getCategoryEmoji(category)}</span>
          <div>
            <p className="font-semibold text-foreground text-sm">{title}</p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                Day {currentDay}/{totalDays}
              </span>
              <span className="flex items-center gap-1">
                <Flame className={`h-3 w-3 ${currentStreak > 0 ? "text-primary" : ""}`} />
                {currentStreak}
              </span>
            </div>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 text-muted-foreground" />
      </CardContent>
    </Card>
  );
};

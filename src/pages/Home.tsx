import { useState, useEffect } from "react";
import { Flame, Plus, Target, CheckCircle2, Circle, Calendar, ChevronRight, Star, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useGoals } from "@/hooks/useGoals";
import { useTasks } from "@/hooks/useTasks";
import { Skeleton } from "@/components/ui/skeleton";

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    goals, 
    isLoading: goalsLoading, 
    getPrimaryGoal, 
    getGoalStreak, 
    getTotalStreak, 
    getActiveGoals,
    getCurrentDay,
    getDaysRemaining,
    isGoalInProgress 
  } = useGoals();
  const { tasks, isLoading: tasksLoading, toggleTask, ensureTodaysTasks } = useTasks();
  const [streakBroken, setStreakBroken] = useState(false);

  const primaryGoal = getPrimaryGoal();
  const activeGoals = getActiveGoals();
  const totalStreak = getTotalStreak();

  // Ensure today's tasks exist when primary goal is available
  useEffect(() => {
    if (primaryGoal && !tasksLoading) {
      ensureTodaysTasks(primaryGoal.id);
    }
  }, [primaryGoal?.id, tasksLoading]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const userName = user?.user_metadata?.name || "Warrior";

  // Get tasks for primary goal
  const primaryGoalTasks = primaryGoal 
    ? tasks.filter(t => t.goal_id === primaryGoal.id) 
    : [];
  
  const completedTasks = primaryGoalTasks.filter(t => t.completed).length;
  const totalTasks = primaryGoalTasks.length;

  // Calculate current day and progress for primary goal
  const currentDay = primaryGoal ? getCurrentDay(primaryGoal) : 0;
  const daysRemaining = primaryGoal ? getDaysRemaining(primaryGoal) : 0;
  const progressPercent = primaryGoal ? (currentDay / primaryGoal.duration_days) * 100 : 0;

  const isLoading = goalsLoading || tasksLoading;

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

  if (isLoading) {
    return (
      <div className="flex flex-col px-4 py-6 safe-top">
        <div className="mb-6 flex items-center justify-between">
          <Skeleton className="h-12 w-32" />
          <Skeleton className="h-10 w-20 rounded-full" />
        </div>
        <Skeleton className="mb-6 h-32 w-full" />
        <Skeleton className="mb-4 h-8 w-40" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col px-4 py-6 safe-top">
      {/* Streak Broken Warning */}
      {streakBroken && (
        <div className="mb-4 rounded-lg bg-destructive/10 p-4">
          <p className="text-center font-medium text-destructive">
            😔 You betrayed your future self.
          </p>
          <p className="mt-1 text-center text-sm text-destructive/80">
            Your streak was reset. Start again.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full"
            onClick={() => setStreakBroken(false)}
          >
            I understand
          </Button>
        </div>
      )}

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{getGreeting()},</p>
          <h1 className="font-['Poppins'] text-xl font-bold text-foreground">
            {userName}
          </h1>
        </div>
        <div className={`flex items-center gap-2 rounded-full px-4 py-2 ${
          totalStreak > 0 ? "bg-primary/10" : "bg-muted"
        }`}>
          <Flame className={`h-5 w-5 ${totalStreak > 0 ? "text-primary" : "text-muted-foreground"}`} />
          <span className={`font-bold ${totalStreak > 0 ? "text-primary" : "text-muted-foreground"}`}>
            {totalStreak}
          </span>
        </div>
      </div>

      {/* Day Progress Banner */}
      {primaryGoal && isGoalInProgress(primaryGoal) && (
        <div className="mb-6 rounded-lg bg-primary/5 p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="font-semibold text-primary">Day {currentDay}</span>
            </div>
            <span className="text-sm text-muted-foreground">
              {daysRemaining} days left
            </span>
          </div>
          <Progress value={progressPercent} className="h-2" />
          <p className="mt-2 text-center text-xs text-muted-foreground">
            🔗 Don't break the chain. Keep going!
          </p>
        </div>
      )}

      {/* Primary Goal Card */}
      {primaryGoal ? (
        <Card className="mb-6 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Star className="h-5 w-5 text-primary fill-primary" />
                Primary Goal
              </CardTitle>
              <Badge variant="secondary" className="text-xs">
                {getCategoryEmoji(primaryGoal.category || "discipline")} {primaryGoal.category || "discipline"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="font-medium text-foreground">{primaryGoal.title}</p>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className={`h-4 w-4 ${(getGoalStreak(primaryGoal.id)?.current_streak || 0) > 0 ? "text-primary" : "text-muted-foreground"}`} />
                <span className="text-sm text-muted-foreground">
                  {getGoalStreak(primaryGoal.id)?.current_streak || 0} day streak
                </span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <TrendingUp className="h-3 w-3" />
                {primaryGoal.duration_days} day challenge
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-6 border-dashed">
          <CardContent className="flex flex-col items-center py-8">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Plus className="h-8 w-8 text-primary" />
            </div>
            <h3 className="mb-2 font-medium text-foreground">No goal set yet</h3>
            <p className="mb-4 text-center text-sm text-muted-foreground">
              Set your main life goal to start your 30-day challenge
            </p>
            <Button onClick={() => navigate("/setup-goal")}>
              Set Your Goal
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Other Active Goals */}
      {activeGoals.length > 1 && (
        <div className="mb-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-['Poppins'] text-base font-semibold text-foreground">
              Other Goals
            </h2>
            <Button variant="ghost" size="sm" onClick={() => navigate("/setup-goal")}>
              <Plus className="h-4 w-4 mr-1" />
              Add
            </Button>
          </div>
          <div className="space-y-2">
            {activeGoals
              .filter(g => !g.is_primary)
              .slice(0, 3)
              .map((goal) => {
                const streak = getGoalStreak(goal.id);
                const goalCurrentDay = getCurrentDay(goal);
                return (
                  <Card 
                    key={goal.id} 
                    className="cursor-pointer hover:border-primary/50 transition-colors"
                    onClick={() => navigate("/tasks", { state: { goalId: goal.id } })}
                  >
                    <CardContent className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3">
                        <span>{getCategoryEmoji(goal.category || "discipline")}</span>
                        <div>
                          <p className="font-medium text-foreground text-sm">{goal.title}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Day {goalCurrentDay}/{goal.duration_days}
                            </span>
                            <span className="flex items-center gap-1">
                              <Flame className={`h-3 w-3 ${(streak?.current_streak || 0) > 0 ? "text-primary" : ""}`} />
                              {streak?.current_streak || 0}
                            </span>
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </CardContent>
                  </Card>
                );
              })}
          </div>
        </div>
      )}

      {/* Today's Tasks */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-['Poppins'] text-lg font-semibold text-foreground">
          Today's Tasks
        </h2>
        <Button variant="ghost" size="sm" onClick={() => navigate("/tasks")}>
          {primaryGoalTasks.length > 0 ? "View All" : "Add"}
        </Button>
      </div>

      {primaryGoalTasks.length > 0 ? (
        <div className="space-y-2">
          {primaryGoalTasks.slice(0, 3).map((task) => (
            <Card
              key={task.id}
              className={`cursor-pointer transition-all ${
                task.completed
                  ? "border-green-500/50 bg-green-500/10"
                  : "border-border hover:border-primary/50"
              }`}
              onClick={() => toggleTask(task.id)}
            >
              <CardContent className="flex items-center gap-4 py-3">
                {task.completed ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-green-500" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-muted-foreground" />
                )}
                <div className="flex-1">
                  <p
                    className={`font-medium text-sm ${
                      task.completed ? "text-green-600 line-through" : "text-foreground"
                    }`}
                  >
                    {task.title}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
          {totalTasks > 0 && (
            <p className="text-center text-xs text-muted-foreground mt-2">
              {completedTasks}/{totalTasks} tasks completed
            </p>
          )}
        </div>
      ) : primaryGoal ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-6">
            <p className="mb-3 text-center text-sm text-muted-foreground">
              Add daily tasks to build your streak
            </p>
            <Button variant="outline" size="sm" onClick={() => navigate("/tasks")}>
              Add Today's Tasks
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed">
          <CardContent className="py-6">
            <p className="text-center text-sm text-muted-foreground">
              Set a goal first to add daily tasks
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Home;

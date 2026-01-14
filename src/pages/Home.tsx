import { useState, useEffect } from "react";
import { Flame, Plus, Target, CheckCircle2, Circle, Calendar, ChevronRight, Star, TrendingUp, Zap, Trophy } from "lucide-react";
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
  const [celebrateTask, setCelebrateTask] = useState<string | null>(null);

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

  const getMotivationalMessage = () => {
    const messages = [
      "No excuses today. 💪",
      "Discipline > Motivation.",
      "Do it now. Your future self will thank you.",
      "Be the person who doesn't quit.",
      "One day or day one. You decide.",
    ];
    return messages[new Date().getDate() % messages.length];
  };

  const userName = user?.user_metadata?.name || "Warrior";

  // Get tasks for primary goal
  const primaryGoalTasks = primaryGoal 
    ? tasks.filter(t => t.goal_id === primaryGoal.id) 
    : [];
  
  const completedTasks = primaryGoalTasks.filter(t => t.completed).length;
  const totalTasks = primaryGoalTasks.length;
  const taskProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  const allTasksCompleted = totalTasks > 0 && completedTasks === totalTasks;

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

  const handleToggleTask = async (taskId: string) => {
    const task = primaryGoalTasks.find(t => t.id === taskId);
    if (!task?.completed) {
      setCelebrateTask(taskId);
      setTimeout(() => setCelebrateTask(null), 600);
    }
    await toggleTask(taskId);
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
    <div className="flex flex-col px-4 py-6 safe-top pb-24">
      {/* Streak Broken Warning */}
      {streakBroken && (
        <div className="mb-4 rounded-lg bg-destructive/10 p-4 border border-destructive/30 animate-in slide-in-from-top duration-300">
          <p className="text-center font-bold text-destructive text-lg">
            😔 You betrayed your future self.
          </p>
          <p className="mt-1 text-center text-sm text-destructive/80">
            Your streak was reset. Start again.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3 w-full border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
            onClick={() => setStreakBroken(false)}
          >
            I understand. Let's go again.
          </Button>
        </div>
      )}

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{getGreeting()},</p>
          <h1 className="font-['Poppins'] text-2xl font-bold text-foreground">
            {userName} 🔥
          </h1>
        </div>
        <div className={`flex items-center gap-2 rounded-full px-4 py-2 transition-all duration-300 ${
          totalStreak > 0 
            ? "bg-gradient-to-r from-primary/20 to-primary/10 border-2 border-primary/30" 
            : "bg-muted"
        }`}>
          <Flame className={`h-6 w-6 transition-all ${
            totalStreak > 0 
              ? "text-primary animate-pulse" 
              : "text-muted-foreground"
          }`} />
          <span className={`text-xl font-bold ${
            totalStreak > 0 ? "text-primary" : "text-muted-foreground"
          }`}>
            {totalStreak}
          </span>
        </div>
      </div>

      {/* Motivational Banner */}
      <div className="mb-4 p-3 rounded-lg bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20">
        <p className="text-center text-sm font-medium text-foreground">
          {getMotivationalMessage()}
        </p>
      </div>

      {/* Day Progress Banner */}
      {primaryGoal && isGoalInProgress(primaryGoal) && (
        <div className="mb-6 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 p-4 border border-primary/20">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <span className="text-2xl font-bold text-primary">Day {currentDay}</span>
                <p className="text-xs text-muted-foreground">of {primaryGoal.duration_days}</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-lg font-semibold text-foreground">{daysRemaining}</span>
              <p className="text-xs text-muted-foreground">days left</p>
            </div>
          </div>
          <Progress value={progressPercent} className="h-3" />
          <p className="mt-3 text-center text-xs font-medium text-muted-foreground">
            🔗 Don't break the chain. Keep going!
          </p>
        </div>
      )}

      {/* Primary Goal Card */}
      {primaryGoal ? (
        <Card className="mb-6 border-2 border-primary/30 bg-gradient-to-br from-primary/5 via-background to-primary/10 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <CardHeader className="pb-2 relative">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Star className="h-5 w-5 text-primary fill-primary animate-pulse" />
                Primary Goal
              </CardTitle>
              <Badge variant="secondary" className="text-xs font-semibold">
                {getCategoryEmoji(primaryGoal.category || "discipline")} {primaryGoal.category || "discipline"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="relative">
            <p className="font-bold text-lg text-foreground">{primaryGoal.title}</p>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full ${
                  (getGoalStreak(primaryGoal.id)?.current_streak || 0) > 0 
                    ? "bg-primary/20" 
                    : "bg-muted"
                }`}>
                  <Flame className={`h-5 w-5 ${
                    (getGoalStreak(primaryGoal.id)?.current_streak || 0) > 0 
                      ? "text-primary" 
                      : "text-muted-foreground"
                  }`} />
                  <span className={`font-bold ${
                    (getGoalStreak(primaryGoal.id)?.current_streak || 0) > 0 
                      ? "text-primary" 
                      : "text-muted-foreground"
                  }`}>
                    {getGoalStreak(primaryGoal.id)?.current_streak || 0}
                  </span>
                  <span className="text-xs text-muted-foreground">streak</span>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Trophy className="h-4 w-4 text-primary" />
                Best: {getGoalStreak(primaryGoal.id)?.longest_streak || 0}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-6 border-dashed border-2">
          <CardContent className="flex flex-col items-center py-8">
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 animate-pulse">
              <Plus className="h-10 w-10 text-primary" />
            </div>
            <h3 className="mb-2 font-bold text-lg text-foreground">No goal set yet</h3>
            <p className="mb-4 text-center text-sm text-muted-foreground">
              Set your main life goal to start your challenge
            </p>
            <Button onClick={() => navigate("/setup-goal")} className="font-semibold">
              <Zap className="h-4 w-4 mr-2" />
              Set Your Goal
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Today's Task Progress */}
      {totalTasks > 0 && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">Today's Progress</span>
            <span className={`text-sm font-bold ${
              allTasksCompleted ? "text-green-500" : "text-muted-foreground"
            }`}>
              {completedTasks}/{totalTasks}
            </span>
          </div>
          <Progress 
            value={taskProgress} 
            className={`h-2 ${allTasksCompleted ? "[&>div]:bg-green-500" : ""}`} 
          />
          {allTasksCompleted && (
            <p className="mt-2 text-center text-sm font-semibold text-green-500 animate-in fade-in duration-500">
              🎉 All tasks completed! You're unstoppable!
            </p>
          )}
        </div>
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
                    className="cursor-pointer hover:border-primary/50 transition-all duration-200 hover:shadow-md"
                    onClick={() => navigate("/tasks", { state: { goalId: goal.id } })}
                  >
                    <CardContent className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{getCategoryEmoji(goal.category || "discipline")}</span>
                        <div>
                          <p className="font-semibold text-foreground text-sm">{goal.title}</p>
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
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </CardContent>
                  </Card>
                );
              })}
          </div>
        </div>
      )}

      {/* Today's Tasks */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-['Poppins'] text-lg font-bold text-foreground">
          Today's Tasks
        </h2>
        <Button variant="ghost" size="sm" onClick={() => navigate("/tasks")}>
          {primaryGoalTasks.length > 0 ? "View All" : "Add"}
        </Button>
      </div>

      {primaryGoalTasks.length > 0 ? (
        <div className="space-y-3">
          {primaryGoalTasks.slice(0, 4).map((task) => (
            <Card
              key={task.id}
              className={`cursor-pointer transition-all duration-200 ${
                task.completed
                  ? "border-green-500/50 bg-gradient-to-r from-green-500/10 to-green-500/5"
                  : "border-border hover:border-primary/50 hover:shadow-sm"
              } ${celebrateTask === task.id ? "animate-bounce scale-[1.02]" : ""}`}
              onClick={() => handleToggleTask(task.id)}
            >
              <CardContent className="flex items-center gap-4 py-4">
                <div className={`transition-all duration-300 ${
                  task.completed ? "scale-110" : ""
                }`}>
                  {task.completed ? (
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-green-500" />
                  ) : (
                    <Circle className="h-6 w-6 shrink-0 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <p className={`font-medium ${
                    task.completed 
                      ? "text-green-600 line-through" 
                      : "text-foreground"
                  }`}>
                    {task.title}
                  </p>
                </div>
                {task.completed && (
                  <span className="text-xs text-green-500 font-semibold">Done! ✓</span>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : primaryGoal ? (
        <Card className="border-dashed border-2">
          <CardContent className="flex flex-col items-center py-6">
            <p className="mb-3 text-center text-sm text-muted-foreground">
              Add daily tasks to build your streak
            </p>
            <Button variant="outline" size="sm" onClick={() => navigate("/tasks")}>
              <Plus className="h-4 w-4 mr-1" />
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

      {/* Bottom Motivational Card */}
      {primaryGoal && (
        <Card className="mt-6 bg-gradient-to-r from-destructive/10 to-destructive/5 border-destructive/20">
          <CardContent className="py-4 text-center">
            <p className="text-sm font-semibold text-destructive">
              👀 Your friends are watching.
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Don't give them a reason to judge.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Home;

import { useState, useEffect, useMemo } from "react";
import { Plus, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useGoals } from "@/hooks/useGoals";
import { useTasks } from "@/hooks/useTasks";
import { useProfile } from "@/hooks/useProfile";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DashboardHeader,
  StreakHeatMap,
  GoalCard,
  TaskListSection,
  MotivationalBanner,
} from "@/components/dashboard";

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useProfile();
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
  const [celebrateTask, setCelebrateTask] = useState<string | null>(null);

  const primaryGoal = getPrimaryGoal();
  const activeGoals = getActiveGoals();
  const totalStreak = getTotalStreak();
  const primaryStreak = primaryGoal ? getGoalStreak(primaryGoal.id) : undefined;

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
      "Winners don't wait for motivation.",
      "Your competition is studying right now.",
    ];
    return messages[new Date().getDate() % messages.length];
  };

  const userName = profile?.name || user?.user_metadata?.name || "Warrior";
  const avatarUrl = profile?.avatar_url;

  // Get tasks for primary goal
  const primaryGoalTasks = useMemo(() => {
    return primaryGoal 
      ? tasks.filter(t => t.goal_id === primaryGoal.id) 
      : [];
  }, [primaryGoal, tasks]);

  // Generate mock completion data for heat map (in real app, fetch from DB)
  const completionData = useMemo(() => {
    // For now, generate based on streak - in production this would come from the DB
    const data: { date: string; completed: boolean }[] = [];
    const today = new Date();
    const streak = primaryStreak?.current_streak || 0;
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - (29 - i));
      const dateStr = date.toISOString().split('T')[0];
      // Mark recent days as completed based on streak
      const daysAgo = 29 - i;
      data.push({
        date: dateStr,
        completed: daysAgo < streak || (daysAgo === 0 && primaryGoalTasks.every(t => t.completed)),
      });
    }
    return data;
  }, [primaryStreak?.current_streak, primaryGoalTasks]);

  const isLoading = goalsLoading || tasksLoading;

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
        <Skeleton className="mb-4 h-8 w-full rounded-xl" />
        <Skeleton className="mb-6 h-48 w-full rounded-xl" />
        <Skeleton className="mb-4 h-32 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="flex flex-col px-4 py-6 safe-top pb-24 space-y-6">
      {/* Header */}
      <DashboardHeader 
        userName={userName}
        avatarUrl={avatarUrl}
        greeting={getGreeting()}
      />

      {/* Motivational Banner */}
      <MotivationalBanner message={getMotivationalMessage()} />

      {/* Streak Heat Map */}
      <StreakHeatMap 
        currentStreak={primaryStreak?.current_streak || 0}
        bestStreak={primaryStreak?.longest_streak || 0}
        completionData={completionData}
      />

      {/* Primary Goal Card */}
      {primaryGoal ? (
        <GoalCard
          title={primaryGoal.title}
          category={primaryGoal.category || "discipline"}
          currentStreak={primaryStreak?.current_streak || 0}
          bestStreak={primaryStreak?.longest_streak || 0}
          currentDay={getCurrentDay(primaryGoal)}
          totalDays={primaryGoal.duration_days}
          daysRemaining={getDaysRemaining(primaryGoal)}
          isPrimary
        />
      ) : (
        <Card className="glass-card border-dashed border-2">
          <CardContent className="flex flex-col items-center py-8">
            <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 animate-pulse">
              <Plus className="h-10 w-10 text-primary" />
            </div>
            <h3 className="mb-2 font-bold text-lg text-foreground">No goal set yet</h3>
            <p className="mb-4 text-center text-sm text-muted-foreground">
              Set your main life goal to start your challenge
            </p>
            <Button onClick={() => navigate("/setup-goal")} className="font-semibold active-scale">
              <Zap className="h-4 w-4 mr-2" />
              Set Your Goal
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Other Active Goals */}
      {activeGoals.length > 1 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-['Montserrat'] text-base font-semibold text-foreground">
              Other Goals
            </h2>
            <Button variant="ghost" size="sm" onClick={() => navigate("/setup-goal")} className="active-scale">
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
                return (
                  <GoalCard
                    key={goal.id}
                    title={goal.title}
                    category={goal.category || "discipline"}
                    currentStreak={streak?.current_streak || 0}
                    bestStreak={streak?.longest_streak || 0}
                    currentDay={getCurrentDay(goal)}
                    totalDays={goal.duration_days}
                    daysRemaining={getDaysRemaining(goal)}
                    onClick={() => navigate("/tasks", { state: { goalId: goal.id } })}
                  />
                );
              })}
          </div>
        </div>
      )}

      {/* Today's Tasks */}
      <TaskListSection
        tasks={primaryGoalTasks.map(t => ({
          id: t.id,
          title: t.title,
          completed: t.completed,
        }))}
        onToggleTask={handleToggleTask}
        onAddTask={() => navigate("/tasks")}
        celebratingTaskId={celebrateTask}
      />

      {/* Bottom Motivational Card */}
      {primaryGoal && (
        <Card className="glass-card bg-gradient-to-r from-destructive/10 to-destructive/5 border-destructive/20">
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
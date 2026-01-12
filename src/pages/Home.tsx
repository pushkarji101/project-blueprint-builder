import { useState, useEffect } from "react";
import { Flame, Plus, Target, CheckCircle2, Circle, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

interface DailyTask {
  id: string;
  title: string;
  completed: boolean;
  date: string;
}

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [goal, setGoal] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [task, setTask] = useState<DailyTask | null>(null);
  const [streakBroken, setStreakBroken] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    // Load data from localStorage (will be replaced with Supabase)
    const savedGoal = localStorage.getItem("jaago_goal");
    const savedStreak = localStorage.getItem("jaago_streak");
    const savedTask = localStorage.getItem(`jaago_task_${today}`);
    const lastCompleted = localStorage.getItem("jaago_last_completed");

    setGoal(savedGoal);
    setStreak(savedStreak ? parseInt(savedStreak) : 0);

    if (savedTask) {
      setTask(JSON.parse(savedTask));
    }

    // Check if streak was broken (missed yesterday)
    if (lastCompleted) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];
      
      if (lastCompleted < yesterdayStr && savedStreak && parseInt(savedStreak) > 0) {
        setStreakBroken(true);
        localStorage.setItem("jaago_streak", "0");
        setStreak(0);
      }
    }
  }, [today]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const userName = user?.user_metadata?.name || "Warrior";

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
          streak > 0 ? "bg-primary/10" : "bg-muted"
        }`}>
          <Flame className={`h-5 w-5 ${streak > 0 ? "text-primary" : "text-muted-foreground"}`} />
          <span className={`font-bold ${streak > 0 ? "text-primary" : "text-muted-foreground"}`}>
            {streak}
          </span>
        </div>
      </div>

      {/* Motivational Line */}
      {streak > 0 && (
        <div className="mb-6 rounded-lg bg-primary/5 p-3">
          <p className="text-center text-sm font-medium text-primary">
            🔗 Don't break the chain. Day {streak}!
          </p>
        </div>
      )}

      {/* Main Goal Card */}
      {goal ? (
        <Card className="mb-6 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Target className="h-5 w-5 text-primary" />
                Your Goal
              </CardTitle>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Lock className="h-3 w-3" />
                30 days
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="font-medium text-foreground">{goal}</p>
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
              Set your main life goal to start your journey
            </p>
            <Button onClick={() => navigate("/setup-goal")}>
              Set Your Goal
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Today's Tasks */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-['Poppins'] text-lg font-semibold text-foreground">
          Today's Task
        </h2>
        <Button variant="ghost" size="sm" onClick={() => navigate("/tasks")}>
          {task ? "Edit" : "Add"}
        </Button>
      </div>

      {task ? (
        <Card
          className={`cursor-pointer transition-all ${
            task.completed
              ? "border-green-500/50 bg-green-500/10"
              : "border-border hover:border-primary/50"
          }`}
          onClick={() => navigate("/tasks")}
        >
          <CardContent className="flex items-center gap-4 py-4">
            {task.completed ? (
              <CheckCircle2 className="h-6 w-6 shrink-0 text-green-500" />
            ) : (
              <Circle className="h-6 w-6 shrink-0 text-muted-foreground" />
            )}
            <div className="flex-1">
              <p
                className={`font-medium ${
                  task.completed ? "text-green-600 line-through" : "text-foreground"
                }`}
              >
                {task.title}
              </p>
              <p className="text-xs text-muted-foreground">
                {task.completed ? "Completed! 🔥" : "Tap to complete"}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-8">
            <p className="mb-3 text-center text-sm text-muted-foreground">
              {goal
                ? "Set a daily task to build your streak"
                : "Set your goal first to add daily tasks"}
            </p>
            {goal && (
              <Button variant="outline" size="sm" onClick={() => navigate("/tasks")}>
                Add Today's Task
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Home;

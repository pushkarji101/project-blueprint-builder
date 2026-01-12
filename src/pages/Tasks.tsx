import { useState, useEffect } from "react";
import { Plus, CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

interface DailyTask {
  id: string;
  title: string;
  completed: boolean;
  date: string;
}

const Tasks = () => {
  const { toast } = useToast();
  const [task, setTask] = useState<DailyTask | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [goal, setGoal] = useState<string | null>(null);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    // Load goal from localStorage
    const savedGoal = localStorage.getItem("jaago_goal");
    setGoal(savedGoal);

    // Load today's task from localStorage
    const savedTask = localStorage.getItem(`jaago_task_${today}`);
    if (savedTask) {
      setTask(JSON.parse(savedTask));
    }
  }, [today]);

  const handleAddTask = () => {
    const trimmedTitle = newTaskTitle.trim();
    if (!trimmedTitle) return;

    const newTask: DailyTask = {
      id: crypto.randomUUID(),
      title: trimmedTitle,
      completed: false,
      date: today,
    };

    localStorage.setItem(`jaago_task_${today}`, JSON.stringify(newTask));
    setTask(newTask);
    setNewTaskTitle("");
    setIsDialogOpen(false);

    toast({
      title: "Task Added! 💪",
      description: "Complete it before midnight.",
    });
  };

  const handleToggleTask = () => {
    if (!task) return;

    const updatedTask = {
      ...task,
      completed: !task.completed,
    };

    localStorage.setItem(`jaago_task_${today}`, JSON.stringify(updatedTask));
    setTask(updatedTask);

    if (updatedTask.completed) {
      // Update streak
      const currentStreak = parseInt(localStorage.getItem("jaago_streak") || "0");
      localStorage.setItem("jaago_streak", String(currentStreak + 1));
      localStorage.setItem("jaago_last_completed", today);

      toast({
        title: "Task Completed! 🔥",
        description: "Your streak is growing!",
      });
    }
  };

  return (
    <div className="flex flex-col px-4 py-6 safe-top">
      {/* Header */}
      <div className="mb-6">
        <p className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
        <h1 className="font-['Poppins'] text-xl font-bold text-foreground">
          Today's Task
        </h1>
      </div>

      {/* Goal Reference */}
      {goal && (
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardContent className="py-3">
            <p className="text-xs text-muted-foreground">Your Goal:</p>
            <p className="text-sm font-medium text-foreground line-clamp-2">
              {goal}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Task Card */}
      {task ? (
        <Card
          className={`mb-6 cursor-pointer transition-all ${
            task.completed
              ? "border-green-500/50 bg-green-500/10"
              : "border-border"
          }`}
          onClick={handleToggleTask}
        >
          <CardContent className="flex items-center gap-4 py-6">
            {task.completed ? (
              <CheckCircle2 className="h-8 w-8 shrink-0 text-green-500" />
            ) : (
              <Circle className="h-8 w-8 shrink-0 text-muted-foreground" />
            )}
            <div className="flex-1">
              <p
                className={`text-lg font-medium ${
                  task.completed
                    ? "text-green-600 line-through"
                    : "text-foreground"
                }`}
              >
                {task.title}
              </p>
              <p className="text-sm text-muted-foreground">
                {task.completed ? "Completed! 🔥" : "Tap to complete"}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-6 border-dashed">
          <CardContent className="flex flex-col items-center py-8">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Plus className="h-8 w-8 text-primary" />
            </div>
            <h3 className="mb-2 font-medium text-foreground">No task for today</h3>
            <p className="mb-4 text-center text-sm text-muted-foreground">
              Set one task that moves you closer to your goal
            </p>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>Add Daily Task</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Today's Task</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <Input
                    placeholder="e.g., Study DSA for 2 hours"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    autoFocus
                  />
                  <Button
                    onClick={handleAddTask}
                    disabled={!newTaskTitle.trim()}
                    className="w-full"
                  >
                    Save Task
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      )}

      {/* Motivation */}
      <div className="rounded-lg bg-muted/50 p-4">
        <p className="text-center text-sm font-medium text-muted-foreground">
          "Don't break the chain." 🔗
        </p>
      </div>
    </div>
  );
};

export default Tasks;

import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Plus, CheckCircle2, Circle, Edit2, Trash2, ChevronDown, Flame, Calendar, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useGoals, Goal } from "@/hooks/useGoals";
import { useTasks, DailyTask } from "@/hooks/useTasks";

const Tasks = () => {
  const location = useLocation();
  const { 
    goals, 
    isLoading: goalsLoading, 
    getActiveGoals, 
    getGoalStreak,
    getCurrentDay,
    getDaysRemaining,
    isGoalInProgress 
  } = useGoals();
  const { tasks, isLoading: tasksLoading, createTask, updateTask, toggleTask, deleteTask, ensureTodaysTasks } = useTasks();
  
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [editingTask, setEditingTask] = useState<DailyTask | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  const activeGoals = getActiveGoals();

  // Set initial goal from navigation state or first active goal
  useEffect(() => {
    if (!goalsLoading && activeGoals.length > 0) {
      const stateGoalId = location.state?.goalId;
      if (stateGoalId) {
        const goal = activeGoals.find(g => g.id === stateGoalId);
        if (goal) {
          setSelectedGoal(goal);
          return;
        }
      }
      // Default to primary goal or first active goal
      const primaryGoal = activeGoals.find(g => g.is_primary);
      setSelectedGoal(primaryGoal || activeGoals[0]);
    }
  }, [goalsLoading, activeGoals, location.state]);

  // Ensure today's tasks exist when goal is selected
  useEffect(() => {
    if (selectedGoal && !tasksLoading) {
      ensureTodaysTasks(selectedGoal.id);
    }
  }, [selectedGoal?.id, tasksLoading]);

  const goalTasks = selectedGoal 
    ? tasks.filter(t => t.goal_id === selectedGoal.id)
    : [];

  const completedCount = goalTasks.filter(t => t.completed).length;
  const streak = selectedGoal ? getGoalStreak(selectedGoal.id) : null;
  
  // Calculate day info for selected goal
  const currentDay = selectedGoal ? getCurrentDay(selectedGoal) : 0;
  const daysRemaining = selectedGoal ? getDaysRemaining(selectedGoal) : 0;
  const progressPercent = selectedGoal ? (currentDay / selectedGoal.duration_days) * 100 : 0;

  const handleAddTask = async () => {
    if (!newTaskTitle.trim() || !selectedGoal) return;
    await createTask(newTaskTitle.trim(), selectedGoal.id);
    setNewTaskTitle("");
    setIsAddDialogOpen(false);
  };

  const handleEditTask = async () => {
    if (!editingTask || !newTaskTitle.trim()) return;
    await updateTask(editingTask.id, { title: newTaskTitle.trim() });
    setNewTaskTitle("");
    setEditingTask(null);
    setIsEditDialogOpen(false);
  };

  const handleDeleteTask = async () => {
    if (!deletingTaskId) return;
    await deleteTask(deletingTaskId);
    setDeletingTaskId(null);
    setIsDeleteDialogOpen(false);
  };

  const openEditDialog = (task: DailyTask) => {
    if (task.completed) return; // Can't edit completed tasks
    setEditingTask(task);
    setNewTaskTitle(task.title);
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (taskId: string, completed: boolean) => {
    if (completed) return; // Can't delete completed tasks
    setDeletingTaskId(taskId);
    setIsDeleteDialogOpen(true);
  };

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

  const isLoading = goalsLoading || tasksLoading;

  if (isLoading) {
    return (
      <div className="flex flex-col px-4 py-6 safe-top">
        <Skeleton className="mb-6 h-8 w-48" />
        <Skeleton className="mb-4 h-12 w-full" />
        <Skeleton className="mb-4 h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (activeGoals.length === 0) {
    return (
      <div className="flex flex-col px-4 py-6 safe-top">
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
          <h1 className="font-['Poppins'] text-xl font-bold text-foreground">
            Daily Tasks
          </h1>
        </div>
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-8">
            <p className="mb-4 text-center text-muted-foreground">
              Create a goal first to add tasks
            </p>
            <Button onClick={() => window.location.href = "/setup-goal"}>
              Create Goal
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col px-4 py-6 safe-top">
      {/* Header */}
      <div className="mb-4">
        <p className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
        <h1 className="font-['Poppins'] text-xl font-bold text-foreground">
          Daily Tasks
        </h1>
      </div>

      {/* Goal Selector */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="w-full justify-between mb-4">
            <div className="flex items-center gap-2">
              <span>{getCategoryEmoji(selectedGoal?.category || "discipline")}</span>
              <span className="truncate">{selectedGoal?.title || "Select Goal"}</span>
              {selectedGoal?.is_primary && (
                <Badge variant="secondary" className="text-xs">Primary</Badge>
              )}
            </div>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-[calc(100vw-32px)]">
          {activeGoals.map((goal) => (
            <DropdownMenuItem
              key={goal.id}
              onClick={() => setSelectedGoal(goal)}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <span>{getCategoryEmoji(goal.category || "discipline")}</span>
                <span className="truncate">{goal.title}</span>
              </div>
              {goal.is_primary && (
                <Badge variant="secondary" className="text-xs ml-2">Primary</Badge>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Day Progress Card */}
      {selectedGoal && isGoalInProgress(selectedGoal) && (
        <Card className="mb-4 border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
          <CardContent className="py-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <span className="font-bold text-lg text-primary">Day {currentDay}</span>
                <span className="text-sm text-muted-foreground">/ {selectedGoal.duration_days}</span>
              </div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
                {daysRemaining} left
              </div>
            </div>
            <Progress value={progressPercent} className="h-2" />
          </CardContent>
        </Card>
      )}

      {/* Goal Stats */}
      {selectedGoal && (
        <Card className="mb-4">
          <CardContent className="flex items-center justify-between py-3">
            <div>
              <p className="text-xs text-muted-foreground">Current Streak</p>
              <div className="flex items-center gap-1">
                <Flame className={`h-4 w-4 ${(streak?.current_streak || 0) > 0 ? "text-primary" : "text-muted-foreground"}`} />
                <span className="font-bold text-foreground">{streak?.current_streak || 0} days</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Today's Progress</p>
              <span className="font-bold text-foreground">
                {completedCount}/{goalTasks.length} tasks
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tasks List */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-['Poppins'] text-base font-semibold text-foreground">
          Tasks for Today
        </h2>
        <Button size="sm" onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-1" />
          Add
        </Button>
      </div>

      {goalTasks.length > 0 ? (
        <div className="space-y-2">
          {goalTasks.map((task) => (
            <Card
              key={task.id}
              className={`transition-all ${
                task.completed
                  ? "border-green-500/50 bg-green-500/10"
                  : "border-border"
              }`}
            >
              <CardContent className="flex items-center gap-3 py-3">
                <button
                  onClick={() => toggleTask(task.id)}
                  className="shrink-0"
                >
                  {task.completed ? (
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                  ) : (
                    <Circle className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-medium ${
                      task.completed
                        ? "text-green-600 line-through"
                        : "text-foreground"
                    }`}
                  >
                    {task.title}
                  </p>
                </div>
                {!task.completed && (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEditDialog(task)}
                    >
                      <Edit2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openDeleteDialog(task.id, task.completed)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-8">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Plus className="h-8 w-8 text-primary" />
            </div>
            <h3 className="mb-2 font-medium text-foreground">No tasks for today</h3>
            <p className="mb-4 text-center text-sm text-muted-foreground">
              Add tasks to track your progress towards this goal
            </p>
            <Button onClick={() => setIsAddDialogOpen(true)}>Add Task</Button>
          </CardContent>
        </Card>
      )}

      {/* Info Card */}
      <div className="mt-6 rounded-lg bg-muted/50 p-4">
        <p className="text-center text-sm font-medium text-muted-foreground">
          Complete ALL tasks to increase your streak 🔥
        </p>
        <p className="text-center text-xs text-muted-foreground mt-1">
          Tasks reset at midnight. Past data is preserved.
        </p>
      </div>

      {/* Add Task Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Task</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Input
              placeholder="e.g., Study DSA for 2 hours"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
            />
            <Button
              onClick={handleAddTask}
              disabled={!newTaskTitle.trim()}
              className="w-full"
            >
              Add Task
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Task Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Input
              placeholder="Task title"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && handleEditTask()}
            />
            <Button
              onClick={handleEditTask}
              disabled={!newTaskTitle.trim()}
              className="w-full"
            >
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Task?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteTask}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Tasks;

import { useState } from "react";
import { Check, Plus, Trash2, Loader2, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useGroupTasks, GroupTask } from "@/hooks/useGroupTasks";
import { cn } from "@/lib/utils";

interface GroupTaskListProps {
  groupId: string;
  isAdmin: boolean;
  onAllTasksCompleted?: () => void;
}

export const GroupTaskList = ({
  groupId,
  isAdmin,
  onAllTasksCompleted,
}: GroupTaskListProps) => {
  const {
    tasks,
    isLoading,
    createTask,
    deleteTask,
    toggleTaskCompletion,
    isTaskCompleted,
    getCompletionProgress,
    areAllTasksCompleted,
  } = useGroupTasks(groupId);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [togglingTask, setTogglingTask] = useState<string | null>(null);

  const progress = getCompletionProgress();
  const allCompleted = areAllTasksCompleted();

  const handleAddTask = async () => {
    if (!newTaskTitle.trim()) return;

    setIsSubmitting(true);
    await createTask(newTaskTitle.trim());
    setIsSubmitting(false);
    setNewTaskTitle("");
    setIsAddOpen(false);
  };

  const handleToggleTask = async (taskId: string) => {
    setTogglingTask(taskId);
    await toggleTaskCompletion(taskId);
    setTogglingTask(null);

    // Check if all tasks are now completed
    if (areAllTasksCompleted() && onAllTasksCompleted) {
      onAllTasksCompleted();
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    await deleteTask(taskId);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold">
            Today's Tasks
          </CardTitle>
          {isAdmin && (
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <Plus className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Daily Task</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <Input
                    placeholder="Task title (e.g., Complete 50 MCQs)"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
                    autoFocus
                  />
                  <Button
                    onClick={handleAddTask}
                    disabled={!newTaskTitle.trim() || isSubmitting}
                    className="w-full"
                  >
                    {isSubmitting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="mr-2 h-4 w-4" />
                    )}
                    Add Task
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Progress bar */}
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span
              className={cn(
                "font-medium",
                allCompleted ? "text-green-500" : "text-foreground"
              )}
            >
              {progress}%
            </span>
          </div>
          <Progress
            value={progress}
            className={cn(
              "h-2",
              allCompleted && "[&>div]:bg-green-500"
            )}
          />
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {tasks.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-muted-foreground mb-3">
              {isAdmin
                ? "No tasks yet. Add daily tasks for your group."
                : "No tasks assigned yet. Wait for the admin to add tasks."}
            </p>
            {isAdmin && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAddOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add First Task
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => {
              const completed = isTaskCompleted(task.id);
              const isToggling = togglingTask === task.id;

              return (
                <div
                  key={task.id}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg border p-3 transition-all",
                    completed
                      ? "border-green-500/30 bg-green-500/5"
                      : "border-border/50 bg-background/50 hover:bg-muted/50"
                  )}
                >
                  <button
                    onClick={() => handleToggleTask(task.id)}
                    disabled={isToggling}
                    className="flex-shrink-0"
                  >
                    {isToggling ? (
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    ) : (
                      <div
                        className={cn(
                          "flex h-5 w-5 items-center justify-center rounded-full border-2 transition-all",
                          completed
                            ? "border-green-500 bg-green-500"
                            : "border-muted-foreground/40 hover:border-primary"
                        )}
                      >
                        {completed && <Check className="h-3 w-3 text-white" />}
                      </div>
                    )}
                  </button>

                  <span
                    className={cn(
                      "flex-1 text-sm transition-all",
                      completed && "text-muted-foreground line-through"
                    )}
                  >
                    {task.title}
                  </span>

                  {isAdmin && (
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Completed state */}
        {allCompleted && tasks.length > 0 && (
          <div className="mt-4 rounded-lg bg-green-500/10 p-4 text-center">
            <p className="text-sm font-medium text-green-500">
              🔥 All tasks completed for today!
            </p>
            <p className="text-xs text-green-500/70 mt-1">
              Your streak is safe. Keep it going!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

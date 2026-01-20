import { CheckCircle2, Circle, Plus, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface Task {
  id: string;
  title: string;
  completed: boolean;
}

interface TaskListSectionProps {
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
  onAddTask: () => void;
  celebratingTaskId?: string | null;
}

export const TaskListSection = ({
  tasks,
  onToggleTask,
  onAddTask,
  celebratingTaskId,
}: TaskListSectionProps) => {
  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
  const allCompleted = totalCount > 0 && completedCount === totalCount;

  return (
    <div className="space-y-4">
      {/* Header with Progress */}
      <div className="flex items-center justify-between">
        <h2 className="font-['Montserrat'] text-lg font-bold text-foreground">
          Today's Tasks
        </h2>
        <Button variant="ghost" size="sm" onClick={onAddTask} className="active-scale">
          {tasks.length > 0 ? "View All" : (
            <>
              <Plus className="h-4 w-4 mr-1" />
              Add
            </>
          )}
        </Button>
      </div>

      {/* Progress Bar - Enhanced */}
      {totalCount > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className={cn(
              "font-bold tabular-nums transition-colors",
              allCompleted ? "text-accent" : "text-foreground"
            )}>
              {completedCount}/{totalCount}
            </span>
          </div>
          <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted/50">
            <div
              className={cn(
                "absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out",
                allCompleted
                  ? "bg-gradient-to-r from-accent to-accent/80"
                  : "bg-gradient-to-r from-primary via-primary to-primary/80"
              )}
              style={{ width: `${progress}%` }}
            >
              {/* Shimmer effect */}
              <div className="absolute inset-0 animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            </div>
          </div>
          {allCompleted && (
            <div className="flex items-center justify-center gap-2 text-accent animate-in fade-in zoom-in duration-500">
              <Sparkles className="h-4 w-4" />
              <p className="text-sm font-semibold">
                All tasks completed! You're unstoppable!
              </p>
              <Sparkles className="h-4 w-4" />
            </div>
          )}
        </div>
      )}

      {/* Task List */}
      {tasks.length > 0 ? (
        <div className="space-y-2">
          {tasks.slice(0, 4).map((task, index) => (
            <Card
              key={task.id}
              className={cn(
                "glass-card cursor-pointer transition-all duration-200 active-scale overflow-hidden",
                task.completed
                  ? "border-accent/50 bg-accent/5"
                  : "hover:border-primary/50",
                celebratingTaskId === task.id && "animate-[pulse_0.5s_ease-out] scale-[1.02] ring-2 ring-accent/50"
              )}
              onClick={() => onToggleTask(task.id)}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Left accent bar */}
              <div className={cn(
                "absolute left-0 top-0 bottom-0 w-1 transition-colors",
                task.completed ? "bg-accent" : "bg-primary/30"
              )} />
              
              <CardContent className="flex items-center gap-4 py-3 pl-5">
                <div className={cn(
                  "relative transition-all duration-300",
                  task.completed ? "scale-110" : "",
                  celebratingTaskId === task.id && "animate-bounce"
                )}>
                  {task.completed ? (
                    <div className="relative">
                      <CheckCircle2 className="h-6 w-6 shrink-0 text-accent" />
                      {celebratingTaskId === task.id && (
                        <div className="absolute inset-0 animate-ping">
                          <CheckCircle2 className="h-6 w-6 text-accent/50" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="relative group">
                      <Circle className="h-6 w-6 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
                      <div className="absolute inset-0 rounded-full bg-primary/10 scale-0 group-hover:scale-150 transition-transform opacity-0 group-hover:opacity-100" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    "font-medium transition-all",
                    task.completed 
                      ? "text-accent line-through opacity-80" 
                      : "text-foreground"
                  )}>
                    {task.title}
                  </p>
                </div>
                {task.completed && (
                  <span className="text-xs text-accent font-semibold shrink-0">
                    Done! ✓
                  </span>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="glass-card border-dashed border-2">
          <CardContent className="flex flex-col items-center py-6">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Plus className="h-6 w-6 text-primary" />
            </div>
            <p className="mb-3 text-center text-sm text-muted-foreground">
              Add daily tasks to build your streak
            </p>
            <Button variant="outline" size="sm" onClick={onAddTask} className="active-scale">
              <Plus className="h-4 w-4 mr-1" />
              Add Today's Tasks
            </Button>
          </CardContent>
        </Card>
      )}

      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

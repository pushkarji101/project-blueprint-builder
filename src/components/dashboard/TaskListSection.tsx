import { CheckCircle2, Circle, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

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

      {/* Progress Bar */}
      {totalCount > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className={`font-bold ${allCompleted ? "text-accent" : "text-foreground"}`}>
              {completedCount}/{totalCount}
            </span>
          </div>
          <Progress 
            value={progress} 
            className={`h-2 ${allCompleted ? "[&>div]:bg-accent" : ""}`} 
          />
          {allCompleted && (
            <p className="text-center text-sm font-semibold text-accent animate-in fade-in duration-500">
              🎉 All tasks completed! You're unstoppable!
            </p>
          )}
        </div>
      )}

      {/* Task List */}
      {tasks.length > 0 ? (
        <div className="space-y-2">
          {tasks.slice(0, 4).map((task) => (
            <Card
              key={task.id}
              className={`glass-card cursor-pointer transition-all duration-200 active-scale ${
                task.completed
                  ? "border-accent/50 bg-accent/5"
                  : "hover:border-primary/50"
              } ${celebratingTaskId === task.id ? "animate-bounce scale-[1.02]" : ""}`}
              onClick={() => onToggleTask(task.id)}
            >
              <CardContent className="flex items-center gap-4 py-3">
                <div className={`transition-all duration-300 ${
                  task.completed ? "scale-110" : ""
                }`}>
                  {task.completed ? (
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-accent" />
                  ) : (
                    <Circle className="h-6 w-6 shrink-0 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <p className={`font-medium ${
                    task.completed 
                      ? "text-accent line-through" 
                      : "text-foreground"
                  }`}>
                    {task.title}
                  </p>
                </div>
                {task.completed && (
                  <span className="text-xs text-accent font-semibold">Done! ✓</span>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="glass-card border-dashed border-2">
          <CardContent className="flex flex-col items-center py-6">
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
    </div>
  );
};

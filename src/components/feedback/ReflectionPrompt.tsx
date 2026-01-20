import { useState } from "react";
import { X, Send, Brain, Clock, Zap, Coffee, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ReflectionPromptProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string, notes?: string) => void;
  completedCount: number;
  totalCount: number;
  streakPreserved: boolean;
}

const REFLECTION_REASONS = [
  { id: "overplanned", label: "Overplanned", icon: Clock, color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  { id: "distracted", label: "Distracted", icon: Phone, color: "bg-purple-500/20 text-purple-400 border-purple-500/30" },
  { id: "low_energy", label: "Low Energy", icon: Coffee, color: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
  { id: "procrastinated", label: "Procrastinated", icon: Zap, color: "bg-red-500/20 text-red-400 border-red-500/30" },
];

export const ReflectionPrompt = ({
  isOpen,
  onClose,
  onSubmit,
  completedCount,
  totalCount,
  streakPreserved,
}: ReflectionPromptProps) => {
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isFullCompletion = completedCount === totalCount && totalCount > 0;

  const handleSubmit = async () => {
    if (!selectedReason && !isFullCompletion) return;
    
    setIsSubmitting(true);
    await onSubmit(selectedReason || "completed", notes || undefined);
    setIsSubmitting(false);
    setSelectedReason(null);
    setNotes("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-md mx-4 mb-4 sm:mb-0 animate-in slide-in-from-bottom-8 duration-400">
        <div className="rounded-2xl border border-border/50 bg-card/95 backdrop-blur-md shadow-2xl overflow-hidden">
          {/* Header */}
          <div className={cn(
            "px-6 py-4 border-b border-border/30",
            isFullCompletion 
              ? "bg-gradient-to-r from-accent/20 to-accent/10"
              : "bg-gradient-to-r from-primary/20 to-primary/10"
          )}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full",
                  isFullCompletion ? "bg-accent/30" : "bg-primary/30"
                )}>
                  <Brain className={cn(
                    "h-5 w-5",
                    isFullCompletion ? "text-accent" : "text-primary"
                  )} />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">
                    {isFullCompletion ? "Great job today! 🎉" : "Daily Reflection"}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {completedCount}/{totalCount} tasks • {completionRate}%
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-5 space-y-5">
            {isFullCompletion ? (
              <div className="text-center py-4">
                <div className="text-4xl mb-3">🔥</div>
                <p className="text-foreground font-medium">
                  Streak {streakPreserved ? "extended" : "secured"}!
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Keep this momentum going tomorrow.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <p className="text-sm text-muted-foreground mb-3">
                    What held you back today?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {REFLECTION_REASONS.map((reason) => {
                      const Icon = reason.icon;
                      const isSelected = selectedReason === reason.id;
                      return (
                        <button
                          key={reason.id}
                          onClick={() => setSelectedReason(reason.id)}
                          className={cn(
                            "flex items-center gap-2 rounded-xl border p-3 transition-all duration-200",
                            isSelected
                              ? reason.color + " ring-2 ring-offset-2 ring-offset-background"
                              : "border-border/50 bg-background/50 hover:bg-muted/50"
                          )}
                        >
                          <Icon className={cn(
                            "h-4 w-4",
                            isSelected ? "" : "text-muted-foreground"
                          )} />
                          <span className={cn(
                            "text-sm font-medium",
                            isSelected ? "" : "text-foreground"
                          )}>
                            {reason.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">
                    Any notes? (optional)
                  </label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="What will you do differently tomorrow?"
                    className="resize-none bg-background/50"
                    rows={3}
                  />
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-border/30 bg-muted/20">
            <Button
              onClick={handleSubmit}
              disabled={!isFullCompletion && !selectedReason || isSubmitting}
              className="w-full font-semibold"
            >
              {isSubmitting ? (
                "Saving..."
              ) : isFullCompletion ? (
                "Continue"
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Submit Reflection
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

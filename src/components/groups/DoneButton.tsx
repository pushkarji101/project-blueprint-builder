import { useState, useEffect } from "react";
import { Check, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGroupTasks } from "@/hooks/useGroupTasks";
import { useMutualGoals } from "@/hooks/useMutualGoals";
import { cn } from "@/lib/utils";

interface DoneButtonProps {
  groupId: string;
  onComplete?: () => void;
}

export const DoneButton = ({ groupId, onComplete }: DoneButtonProps) => {
  const { areAllTasksCompleted, tasks } = useGroupTasks(groupId);
  const { updateDailyStatus, getUserStatus } = useMutualGoals();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  const userStatus = getUserStatus(groupId);
  const isCompleted = userStatus?.status === "completed";
  const allTasksDone = areAllTasksCompleted();
  const canSubmit = allTasksDone && !isCompleted && tasks.length > 0;

  const handleDone = async () => {
    if (!canSubmit) return;

    setIsSubmitting(true);
    const success = await updateDailyStatus(groupId, "completed");
    setIsSubmitting(false);

    if (success) {
      setShowCelebration(true);
      onComplete?.();

      // Hide celebration after animation
      setTimeout(() => {
        setShowCelebration(false);
      }, 3000);
    }
  };

  // Button states
  if (isCompleted) {
    return (
      <div className="relative">
        {showCelebration && <CelebrationEffect />}
        <Button
          disabled
          className="w-full h-14 text-lg font-bold bg-green-500 hover:bg-green-500 text-white"
        >
          <Check className="mr-2 h-5 w-5" />
          DONE FOR TODAY 🔥
        </Button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <Button
        disabled
        variant="outline"
        className="w-full h-14 text-lg font-medium opacity-50"
      >
        No Tasks Yet
      </Button>
    );
  }

  return (
    <div className="relative">
      {showCelebration && <CelebrationEffect />}
      <Button
        onClick={handleDone}
        disabled={!canSubmit || isSubmitting}
        className={cn(
          "w-full h-14 text-lg font-bold transition-all",
          canSubmit
            ? "bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg shadow-orange-500/30 animate-pulse"
            : "bg-muted text-muted-foreground"
        )}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            SUBMITTING...
          </>
        ) : canSubmit ? (
          <>
            <Sparkles className="mr-2 h-5 w-5" />
            MARK AS DONE
          </>
        ) : (
          `COMPLETE ALL TASKS (${Math.round(
            (tasks.filter((t) => areAllTasksCompleted()).length / tasks.length) *
              100
          )}%)`
        )}
      </Button>
      {!canSubmit && tasks.length > 0 && !isCompleted && (
        <p className="text-center text-xs text-muted-foreground mt-2">
          Complete all tasks to activate
        </p>
      )}
    </div>
  );
};

// Celebration effect component
const CelebrationEffect = () => {
  const [particles, setParticles] = useState<
    { id: number; x: number; y: number; emoji: string }[]
  >([]);

  useEffect(() => {
    const emojis = ["🔥", "⭐", "✨", "🎉", "💪", "🚀"];
    const newParticles = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute text-2xl animate-bounce"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animation: `float-up 2s ease-out forwards`,
            animationDelay: `${particle.id * 0.1}s`,
          }}
        >
          {particle.emoji}
        </div>
      ))}
      <style>{`
        @keyframes float-up {
          0% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(-100px) scale(1.5);
          }
        }
      `}</style>
    </div>
  );
};

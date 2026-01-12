import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const SetupGoal = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [goal, setGoal] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const MAX_CHARS = 120;

  // Auto-focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleGoalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= MAX_CHARS) {
      setGoal(value);
      setError("");
    }
  };

  const handleSubmit = async () => {
    const trimmedGoal = goal.trim();
    
    if (!trimmedGoal) {
      setError("Goal cannot be empty");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // TODO: Save to Supabase when database is connected
      // For now, store in localStorage as placeholder
      localStorage.setItem("jaago_goal", trimmedGoal);
      localStorage.setItem("jaago_goal_created_at", new Date().toISOString());
      
      toast({
        title: "Goal Set! 🔥",
        description: "Your 30-day journey begins now.",
      });
      
      navigate("/home");
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to save goal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background px-4 py-6 safe-top">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/home")}
          className="shrink-0"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="font-['Poppins'] text-xl font-bold text-foreground">
          Set Your Goal
        </h1>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        <Card className="mb-6">
          <CardContent className="pt-6">
            <h2 className="mb-2 text-center font-['Poppins'] text-lg font-semibold text-foreground">
              What is the ONE goal that will change your life?
            </h2>
            <p className="mb-6 text-center text-sm text-muted-foreground">
              This goal defines your next 30 days
            </p>

            <div className="space-y-2">
              <Input
                ref={inputRef}
                placeholder="e.g., Crack JEE Advanced with AIR under 1000"
                value={goal}
                onChange={handleGoalChange}
                className={`text-base ${error ? "border-destructive" : ""}`}
                maxLength={MAX_CHARS}
              />
              
              <div className="flex items-center justify-between">
                {error ? (
                  <p className="text-sm text-destructive">{error}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Be specific. Be bold.
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {goal.length}/{MAX_CHARS}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Warning */}
        <div className="mb-6 rounded-lg bg-destructive/10 p-4">
          <p className="text-center text-sm font-medium text-destructive">
            ⚠️ You can change this only after 30 days
          </p>
        </div>
      </div>

      {/* Submit Button */}
      <Button
        onClick={handleSubmit}
        disabled={isSubmitting || !goal.trim()}
        className="w-full py-6 text-lg font-semibold"
        size="lg"
      >
        {isSubmitting ? "Saving..." : "Confirm Goal"}
      </Button>
    </div>
  );
};

export default SetupGoal;

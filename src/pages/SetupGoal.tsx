import { useState, useRef, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Star, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGoals, GoalCategory } from "@/hooks/useGoals";

const CATEGORIES: { value: GoalCategory; label: string; emoji: string }[] = [
  { value: "career", label: "Career", emoji: "💼" },
  { value: "fitness", label: "Fitness", emoji: "💪" },
  { value: "skill", label: "Skill Development", emoji: "🎯" },
  { value: "money", label: "Money", emoji: "💰" },
  { value: "discipline", label: "Discipline", emoji: "🧘" },
];

const DURATIONS = [
  { value: 7, label: "7 Days" },
  { value: 14, label: "14 Days" },
  { value: 21, label: "21 Days" },
  { value: 30, label: "30 Days" },
  { value: 60, label: "60 Days" },
  { value: 90, label: "90 Days" },
];

const SetupGoal = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { createGoal, getActiveGoals, getPrimaryGoal, isLoading } = useGoals();
  
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<GoalCategory>("discipline");
  const [duration, setDuration] = useState(30);
  const [isPrimary, setIsPrimary] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const MAX_CHARS = 120;
  const activeGoals = getActiveGoals();
  const hasPrimaryGoal = !!getPrimaryGoal();

  // If no primary goal exists, force this to be primary
  useEffect(() => {
    if (!isLoading && !hasPrimaryGoal) {
      setIsPrimary(true);
    }
  }, [isLoading, hasPrimaryGoal]);

  // Auto-focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= MAX_CHARS) {
      setTitle(value);
      setError("");
    }
  };

  const handleSubmit = async () => {
    const trimmedTitle = title.trim();
    
    if (!trimmedTitle) {
      setError("Goal cannot be empty");
      return;
    }

    setIsSubmitting(true);
    
    try {
      const goal = await createGoal(trimmedTitle, category, isPrimary || !hasPrimaryGoal, duration);
      
      if (goal) {
        navigate("/home");
      }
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
          {activeGoals.length === 0 ? "Set Your Goal" : "Add New Goal"}
        </h1>
      </div>

      {/* Main Content */}
      <div className="flex-1 space-y-6">
        {/* Title Card */}
        <Card>
          <CardContent className="pt-6">
            <h2 className="mb-2 text-center font-['Poppins'] text-lg font-semibold text-foreground">
              {activeGoals.length === 0 
                ? "What is the ONE goal that will change your life?"
                : "What's your next goal?"}
            </h2>
            <p className="mb-6 text-center text-sm text-muted-foreground">
              Be specific and committed
            </p>

            <div className="space-y-2">
              <Input
                ref={inputRef}
                placeholder="e.g., Crack JEE Advanced with AIR under 1000"
                value={title}
                onChange={handleTitleChange}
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
                  {title.length}/{MAX_CHARS}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Category Selection */}
        <Card>
          <CardContent className="pt-6">
            <Label className="mb-3 block text-sm font-medium">Category</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as GoalCategory)}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    <span className="flex items-center gap-2">
                      <span>{cat.emoji}</span>
                      <span>{cat.label}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Duration Selection */}
        <Card>
          <CardContent className="pt-6">
            <Label className="mb-3 block text-sm font-medium flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Challenge Duration
            </Label>
            <Select value={duration.toString()} onValueChange={(v) => setDuration(parseInt(v))}>
              <SelectTrigger>
                <SelectValue placeholder="Select duration" />
              </SelectTrigger>
              <SelectContent>
                {DURATIONS.map((dur) => (
                  <SelectItem key={dur.value} value={dur.value.toString()}>
                    {dur.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="mt-2 text-xs text-muted-foreground">
              Day 1 starts today. Complete daily tasks to build your streak!
            </p>
          </CardContent>
        </Card>

        {/* Primary Goal Toggle */}
        {hasPrimaryGoal && (
          <Card>
            <CardContent className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                <Star className={`h-5 w-5 ${isPrimary ? "text-primary fill-primary" : "text-muted-foreground"}`} />
                <div>
                  <p className="font-medium text-foreground">Set as Primary Goal</p>
                  <p className="text-xs text-muted-foreground">
                    Your main focus - shown on home
                  </p>
                </div>
              </div>
              <Switch
                checked={isPrimary}
                onCheckedChange={setIsPrimary}
              />
            </CardContent>
          </Card>
        )}

        {/* Warning */}
        <div className="rounded-lg bg-destructive/10 p-4">
          <p className="text-center text-sm font-medium text-destructive">
            ⚠️ You can modify this only after {duration} days
          </p>
        </div>
      </div>

      {/* Submit Button */}
      <Button
        onClick={handleSubmit}
        disabled={isSubmitting || !title.trim()}
        className="w-full py-6 text-lg font-semibold mt-6"
        size="lg"
      >
        {isSubmitting ? "Creating..." : `Start ${duration}-Day Challenge`}
      </Button>
    </div>
  );
};

export default SetupGoal;

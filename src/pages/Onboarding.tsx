import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, ChevronLeft, Target, Users, Flame, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import jaagoLogo from "@/assets/jaago-logo.jpeg";

const purposes = [
  { id: "study", label: "Study", icon: "📚", description: "Academics & Exams" },
  { id: "fitness", label: "Fitness", icon: "💪", description: "Health & Exercise" },
  { id: "skill", label: "Skill Dev", icon: "🛠️", description: "Learn New Skills" },
  { id: "career", label: "Career", icon: "💼", description: "Professional Growth" },
];

const slides = [
  {
    icon: Target,
    title: "One Goal, Full Focus",
    description: "Set one main life goal and take daily action towards it. No distractions, just execution.",
  },
  {
    icon: Flame,
    title: "Build Your Streak",
    description: "Complete daily tasks to build your streak. Consistency beats intensity every time.",
  },
  {
    icon: Users,
    title: "Mutual Accountability",
    description: "Join goal groups with friends. See their progress, compete, and stay accountable together.",
  },
  {
    icon: Trophy,
    title: "Achieve More",
    description: "Wake up. Execute. Achieve. JAAGO is your daily companion for discipline and success.",
  },
];

const Onboarding = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0); // 0-3 for carousel, 4 for name, 5 for purpose
  const [name, setName] = useState("");
  const [selectedPurpose, setSelectedPurpose] = useState("");

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1);
    } else {
      // Complete onboarding and navigate to goal setup
      navigate("/setup-goal");
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const canProceed = () => {
    if (step === 4) return name.trim().length >= 2;
    if (step === 5) return selectedPurpose !== "";
    return true;
  };

  // Intro carousel slides (0-3)
  if (step < 4) {
    const slide = slides[step];
    const Icon = slide.icon;

    return (
      <div className="flex min-h-screen flex-col items-center justify-between px-6 py-12">
        {/* Skip button */}
        <div className="flex w-full justify-end">
          <button
            onClick={() => setStep(4)}
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Skip
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-primary/10">
            <Icon className="h-12 w-12 text-primary" />
          </div>
          <h2 className="mb-4 font-['Poppins'] text-2xl font-bold text-foreground">
            {slide.title}
          </h2>
          <p className="max-w-xs text-muted-foreground">{slide.description}</p>
        </div>

        {/* Navigation */}
        <div className="w-full">
          {/* Dots */}
          <div className="mb-6 flex justify-center gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => setStep(index)}
                className={cn(
                  "h-2 w-2 rounded-full transition-all",
                  index === step ? "w-6 bg-primary" : "bg-muted-foreground/30"
                )}
              />
            ))}
          </div>

          <Button onClick={handleNext} className="w-full" size="lg">
            {step === 3 ? "Get Started" : "Next"}
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  // Name input (step 4)
  if (step === 4) {
    return (
      <div className="flex min-h-screen flex-col px-6 py-12">
        {/* Back button */}
        <button
          onClick={handleBack}
          className="mb-8 flex items-center text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="mr-1 h-4 w-4" />
          Back
        </button>

        {/* Content */}
        <div className="flex flex-1 flex-col">
          <div className="mb-2 flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-primary">
            <img src={jaagoLogo} alt="JAAGO" className="h-full w-full object-cover" />
          </div>
          <h2 className="mb-2 font-['Poppins'] text-2xl font-bold text-foreground">
            What's your name?
          </h2>
          <p className="mb-8 text-muted-foreground">
            Let's personalize your experience
          </p>

          <div className="space-y-2">
            <Label htmlFor="name">Your Name</Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-lg"
              autoFocus
            />
          </div>
        </div>

        {/* Continue button */}
        <Button
          onClick={handleNext}
          className="w-full"
          size="lg"
          disabled={!canProceed()}
        >
          Continue
          <ChevronRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    );
  }

  // Purpose selection (step 5)
  return (
    <div className="flex min-h-screen flex-col px-6 py-12">
      {/* Back button */}
      <button
        onClick={handleBack}
        className="mb-8 flex items-center text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="mr-1 h-4 w-4" />
        Back
      </button>

      {/* Content */}
      <div className="flex flex-1 flex-col">
        <h2 className="mb-2 font-['Poppins'] text-2xl font-bold text-foreground">
          Hey {name}! 👋
        </h2>
        <p className="mb-8 text-muted-foreground">
          What's your primary focus right now?
        </p>

        <div className="grid grid-cols-2 gap-3">
          {purposes.map((purpose) => (
            <button
              key={purpose.id}
              onClick={() => setSelectedPurpose(purpose.id)}
              className={cn(
                "flex flex-col items-center rounded-xl border-2 p-4 text-center transition-all",
                selectedPurpose === purpose.id
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:border-primary/50"
              )}
            >
              <span className="mb-2 text-3xl">{purpose.icon}</span>
              <span className="font-medium text-foreground">{purpose.label}</span>
              <span className="mt-1 text-xs text-muted-foreground">
                {purpose.description}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Continue button */}
      <Button
        onClick={handleNext}
        className="w-full"
        size="lg"
        disabled={!canProceed()}
      >
        <Flame className="mr-2 h-4 w-4" />
        Let's Go!
      </Button>
    </div>
  );
};

export default Onboarding;

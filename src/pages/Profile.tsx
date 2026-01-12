import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Flame, Target, Settings, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

const Profile = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [goal, setGoal] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    // Load from localStorage (will be replaced with Supabase)
    const savedGoal = localStorage.getItem("jaago_goal");
    const savedStreak = localStorage.getItem("jaago_streak");
    
    setGoal(savedGoal);
    setStreak(savedStreak ? parseInt(savedStreak) : 0);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
      toast({
        title: "Logged out",
        description: "See you soon!",
      });
      navigate("/login");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  const userName = user?.user_metadata?.name || "JAAGO User";

  return (
    <div className="flex flex-col px-4 py-6 safe-top">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-['Poppins'] text-xl font-bold text-foreground">
          Profile
        </h1>
      </div>

      {/* User Card */}
      <Card className="mb-6">
        <CardContent className="flex items-center gap-4 py-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <User className="h-8 w-8 text-primary" />
          </div>
          <div className="flex-1">
            <h2 className="font-['Poppins'] text-lg font-semibold text-foreground">
              {userName}
            </h2>
            <p className="text-sm text-muted-foreground">
              {user?.email || "No email"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="flex flex-col items-center py-4">
            <Flame className={`mb-2 h-8 w-8 ${streak > 0 ? "text-primary" : "text-muted-foreground"}`} />
            <p className="text-2xl font-bold text-foreground">{streak}</p>
            <p className="text-xs text-muted-foreground">Day Streak</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center py-4">
            <Target className={`mb-2 h-8 w-8 ${goal ? "text-primary" : "text-muted-foreground"}`} />
            <p className="text-2xl font-bold text-foreground">{goal ? "1" : "0"}</p>
            <p className="text-xs text-muted-foreground">Active Goal</p>
          </CardContent>
        </Card>
      </div>

      {/* Current Goal */}
      {goal && (
        <Card className="mb-6 border-primary/20 bg-primary/5">
          <CardContent className="py-4">
            <p className="mb-1 text-xs text-muted-foreground">Your Main Goal</p>
            <p className="font-medium text-foreground">{goal}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              🔒 Locked for 30 days
            </p>
          </CardContent>
        </Card>
      )}

      <Separator className="my-4" />

      {/* Settings Section */}
      <div className="space-y-2">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3"
          onClick={() => toast({ title: "Settings", description: "Coming soon!" })}
        >
          <Settings className="h-5 w-5" />
          Settings
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-destructive hover:text-destructive"
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5" />
          Log Out
        </Button>
      </div>

      {/* App Version */}
      <div className="mt-auto pt-8">
        <p className="text-center text-xs text-muted-foreground">
          JAAGO v1.0.0 • Made in India 🇮🇳
        </p>
      </div>
    </div>
  );
};

export default Profile;

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Flame, Target, LogOut, User, Edit2, Star, Trophy, TrendingUp, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useGoals } from "@/hooks/useGoals";
import { useTasks } from "@/hooks/useTasks";
import { useToast } from "@/hooks/use-toast";
import { ProgressRing } from "@/components/feedback";
import { cn } from "@/lib/utils";

const Profile = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const { 
    profile, 
    isLoading: profileLoading, 
    updateName, 
    updateUsername,
    getConsistencyLevel,
    getConsistencyLabel,
    getConsistencyColor,
  } = useProfile();
  const { 
    goals, 
    streaks, 
    isLoading: goalsLoading, 
    getActiveGoals, 
    getPrimaryGoal,
    getGoalStreak,
  } = useGoals();
  const { tasks } = useTasks();

  const [isEditNameOpen, setIsEditNameOpen] = useState(false);
  const [isEditUsernameOpen, setIsEditUsernameOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const primaryGoal = getPrimaryGoal();
  const activeGoals = getActiveGoals();
  
  // Calculate stats
  const longestStreak = streaks.reduce((max, s) => Math.max(max, s.longest_streak), 0);
  const currentStreak = primaryGoal 
    ? getGoalStreak(primaryGoal.id)?.current_streak || 0 
    : 0;
  
  // Calculate total completed tasks
  const totalCompletedTasks = tasks.filter(t => t.completed).length;
  
  // Calculate consistency rate
  const totalTasks = tasks.length;
  const consistencyRate = totalTasks > 0 ? Math.round((totalCompletedTasks / totalTasks) * 100) : 0;
  
  const consistencyLevel = getConsistencyLevel(longestStreak);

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

  const handleUpdateName = async () => {
    if (!newName.trim()) return;
    setIsSubmitting(true);
    const success = await updateName(newName.trim());
    setIsSubmitting(false);
    if (success) {
      setIsEditNameOpen(false);
      setNewName("");
    }
  };

  const handleUpdateUsername = async () => {
    if (!newUsername.trim()) return;
    setIsSubmitting(true);
    const success = await updateUsername(newUsername.trim());
    setIsSubmitting(false);
    if (success) {
      setIsEditUsernameOpen(false);
      setNewUsername("");
    }
  };

  const openEditName = () => {
    setNewName(profile?.name || "");
    setIsEditNameOpen(true);
  };

  const openEditUsername = () => {
    setNewUsername(profile?.username || "");
    setIsEditUsernameOpen(true);
  };

  const isLoading = profileLoading || goalsLoading;

  if (isLoading) {
    return (
      <div className="flex flex-col px-4 py-6 safe-top">
        <Skeleton className="mb-6 h-8 w-24" />
        <Skeleton className="mb-6 h-24 w-full" />
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  const userName = profile?.name || user?.user_metadata?.name || "JAAGO User";

  return (
    <div className="flex flex-col px-4 py-6 safe-top pb-24">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-['Poppins'] text-xl font-bold text-foreground">
          Profile
        </h1>
      </div>

      {/* User Card - Enhanced */}
      <Card className="mb-6 glass-card overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
        <CardContent className="relative flex items-center gap-4 py-6">
          <div className="relative">
            <div className={cn(
              "flex h-16 w-16 items-center justify-center rounded-full",
              currentStreak >= 7 
                ? "bg-gradient-to-br from-primary to-primary/80 shadow-lg" 
                : "bg-primary/10"
            )}>
              <User className={cn(
                "h-8 w-8",
                currentStreak >= 7 ? "text-primary-foreground" : "text-primary"
              )} />
            </div>
            {currentStreak >= 7 && (
              <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
                🔥
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-['Poppins'] text-lg font-semibold text-foreground truncate">
                {userName}
              </h2>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6 shrink-0"
                onClick={openEditName}
              >
                <Edit2 className="h-3 w-3" />
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-sm text-muted-foreground truncate">
                {profile?.username ? `@${profile.username}` : "No username"}
              </p>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6 shrink-0"
                onClick={openEditUsername}
              >
                <Edit2 className="h-3 w-3" />
              </Button>
            </div>
            <Badge 
              variant="secondary" 
              className={cn("mt-2", getConsistencyColor(consistencyLevel))}
            >
              {getConsistencyLabel(consistencyLevel)}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Bento Box Stats Grid */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        {/* Current Streak - Large */}
        <Card className={cn(
          "glass-card overflow-hidden relative",
          currentStreak > 0 && "border-primary/30"
        )}>
          {currentStreak >= 7 && (
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent" />
          )}
          <CardContent className="relative flex flex-col items-center justify-center py-5">
            <Flame className={cn(
              "mb-2 h-8 w-8 transition-all",
              currentStreak >= 7 
                ? "text-primary animate-flame" 
                : currentStreak > 0 
                  ? "text-primary" 
                  : "text-muted-foreground"
            )} />
            <p className={cn(
              "text-3xl font-bold tabular-nums",
              currentStreak > 0 ? "text-foreground" : "text-muted-foreground"
            )}>
              {currentStreak}
            </p>
            <p className="text-xs text-muted-foreground">Current Streak</p>
          </CardContent>
        </Card>

        {/* Longest Streak */}
        <Card className={cn(
          "glass-card overflow-hidden relative",
          longestStreak >= 30 && "border-amber-500/30"
        )}>
          {longestStreak >= 30 && (
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 to-transparent" />
          )}
          <CardContent className="relative flex flex-col items-center justify-center py-5">
            <Trophy className={cn(
              "mb-2 h-8 w-8",
              longestStreak >= 30 
                ? "text-amber-500" 
                : longestStreak > 0 
                  ? "text-amber-500/70" 
                  : "text-muted-foreground"
            )} />
            <p className="text-3xl font-bold tabular-nums text-foreground">
              {longestStreak}
            </p>
            <p className="text-xs text-muted-foreground">Best Streak</p>
          </CardContent>
        </Card>

        {/* Active Goals */}
        <Card className="glass-card overflow-hidden">
          <CardContent className="flex flex-col items-center justify-center py-5">
            <Target className={cn(
              "mb-2 h-8 w-8",
              activeGoals.length > 0 ? "text-primary" : "text-muted-foreground"
            )} />
            <p className="text-3xl font-bold tabular-nums text-foreground">
              {activeGoals.length}
            </p>
            <p className="text-xs text-muted-foreground">Active Goals</p>
          </CardContent>
        </Card>

        {/* Consistency Rate - With Ring */}
        <Card className={cn(
          "glass-card overflow-hidden relative",
          consistencyRate >= 80 && "border-accent/30"
        )}>
          {consistencyRate >= 80 && (
            <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-transparent" />
          )}
          <CardContent className="relative flex flex-col items-center justify-center py-4">
            <ProgressRing
              progress={consistencyRate}
              size={56}
              strokeWidth={5}
              glowColor={consistencyRate >= 80 ? "accent" : "primary"}
              showPercentage={false}
            >
              <TrendingUp className={cn(
                "h-5 w-5",
                consistencyRate >= 80 ? "text-accent" : "text-primary"
              )} />
            </ProgressRing>
            <p className="text-lg font-bold tabular-nums text-foreground mt-1">
              {consistencyRate}%
            </p>
            <p className="text-xs text-muted-foreground">Consistency</p>
          </CardContent>
        </Card>
      </div>

      {/* Tasks Completed Stat */}
      <Card className="mb-6 glass-card">
        <CardContent className="flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20">
              <CheckCircle2 className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tasks Completed</p>
              <p className="text-xl font-bold text-foreground">{totalCompletedTasks}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Total tracked</p>
            <p className="text-sm font-medium text-foreground">{totalTasks} tasks</p>
          </div>
        </CardContent>
      </Card>

      {/* Primary Goal */}
      {primaryGoal && (
        <Card className="mb-6 border-primary/20 bg-primary/5 glass-card">
          <CardContent className="py-4">
            <div className="flex items-center gap-2 mb-1">
              <Star className="h-4 w-4 text-primary fill-primary" />
              <p className="text-xs text-muted-foreground">Primary Goal</p>
            </div>
            <p className="font-medium text-foreground">{primaryGoal.title}</p>
            <div className="flex items-center gap-2 mt-2">
              <Flame className="h-4 w-4 text-primary" />
              <span className="text-sm text-muted-foreground">
                {getGoalStreak(primaryGoal.id)?.current_streak || 0} day streak
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      <Separator className="my-4" />

      {/* Actions */}
      <div className="space-y-2">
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

      {/* Edit Name Dialog */}
      <Dialog open={isEditNameOpen} onOpenChange={setIsEditNameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Name</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Input
              placeholder="Your name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              autoFocus
            />
            <Button
              onClick={handleUpdateName}
              disabled={!newName.trim() || isSubmitting}
              className="w-full"
            >
              {isSubmitting ? "Saving..." : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Username Dialog */}
      <Dialog open={isEditUsernameOpen} onOpenChange={setIsEditUsernameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Username</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Input
              placeholder="username"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
              autoFocus
            />
            <p className="text-xs text-muted-foreground">
              Only lowercase letters, numbers, and underscores
            </p>
            <Button
              onClick={handleUpdateUsername}
              disabled={!newUsername.trim() || isSubmitting}
              className="w-full"
            >
              {isSubmitting ? "Saving..." : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Profile;

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Flame, Target, Settings, LogOut, User, Bell, BellOff, Edit2, Star, Trophy, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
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
import { useToast } from "@/hooks/use-toast";

const Profile = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const { 
    profile, 
    isLoading: profileLoading, 
    updateName, 
    updateUsername, 
    toggleNotifications,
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

  const [isEditNameOpen, setIsEditNameOpen] = useState(false);
  const [isEditUsernameOpen, setIsEditUsernameOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const primaryGoal = getPrimaryGoal();
  const activeGoals = getActiveGoals();
  
  // Calculate longest streak across all goals
  const longestStreak = streaks.reduce((max, s) => Math.max(max, s.longest_streak), 0);
  const currentStreak = primaryGoal 
    ? getGoalStreak(primaryGoal.id)?.current_streak || 0 
    : 0;
  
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

  const handleToggleNotifications = async () => {
    await toggleNotifications();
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
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-32 w-full" />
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

      {/* User Card */}
      <Card className="mb-6">
        <CardContent className="flex items-center gap-4 py-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <User className="h-8 w-8 text-primary" />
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
              className={`mt-2 ${getConsistencyColor(consistencyLevel)}`}
            >
              {getConsistencyLabel(consistencyLevel)}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="flex flex-col items-center py-4">
            <Flame className={`mb-2 h-8 w-8 ${currentStreak > 0 ? "text-primary" : "text-muted-foreground"}`} />
            <p className="text-2xl font-bold text-foreground">{currentStreak}</p>
            <p className="text-xs text-muted-foreground">Current Streak</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center py-4">
            <Trophy className={`mb-2 h-8 w-8 ${longestStreak > 0 ? "text-yellow-500" : "text-muted-foreground"}`} />
            <p className="text-2xl font-bold text-foreground">{longestStreak}</p>
            <p className="text-xs text-muted-foreground">Longest Streak</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <Card>
          <CardContent className="flex flex-col items-center py-4">
            <Target className={`mb-2 h-8 w-8 ${activeGoals.length > 0 ? "text-primary" : "text-muted-foreground"}`} />
            <p className="text-2xl font-bold text-foreground">{activeGoals.length}</p>
            <p className="text-xs text-muted-foreground">Active Goals</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center py-4">
            <Star className={`mb-2 h-8 w-8 ${primaryGoal ? "text-primary fill-primary" : "text-muted-foreground"}`} />
            <p className="text-2xl font-bold text-foreground">{primaryGoal ? "1" : "0"}</p>
            <p className="text-xs text-muted-foreground">Primary Goal</p>
          </CardContent>
        </Card>
      </div>

      {/* Primary Goal */}
      {primaryGoal && (
        <Card className="mb-6 border-primary/20 bg-primary/5">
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

      {/* Settings Section */}
      <div className="space-y-2">
        <Card>
          <CardContent className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              {profile?.notification_enabled ? (
                <Bell className="h-5 w-5 text-primary" />
              ) : (
                <BellOff className="h-5 w-5 text-muted-foreground" />
              )}
              <div>
                <p className="font-medium text-foreground">Notifications</p>
                <p className="text-xs text-muted-foreground">
                  Daily reminders & updates
                </p>
              </div>
            </div>
            <Switch
              checked={profile?.notification_enabled || false}
              onCheckedChange={handleToggleNotifications}
            />
          </CardContent>
        </Card>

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

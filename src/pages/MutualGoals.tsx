import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Users,
  Link2,
  ArrowRight,
  Copy,
  Share2,
  MessageCircle,
  Flame,
  Check,
  X,
  Loader2,
  LogOut,
  Trophy,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useMutualGoals, MutualGoal } from "@/hooks/useMutualGoals";
import { useAuth } from "@/hooks/useAuth";

const MutualGoals = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    mutualGoals,
    dailyStatus,
    isLoading,
    createMutualGoal,
    joinMutualGoal,
    leaveMutualGoal,
    updateDailyStatus,
    fetchDailyStatus,
    copyInviteLink,
    copyInviteCode,
    shareToWhatsApp,
    shareNative,
    getMembersWithStreaks,
    getUserStatus,
    getUserStreak,
    isAdmin,
  } = useMutualGoals();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<MutualGoal | null>(null);
  const [expandedGoal, setExpandedGoal] = useState<string | null>(null);

  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalDescription, setNewGoalDescription] = useState("");
  const [duration, setDuration] = useState<string>("");
  const [inviteCode, setInviteCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completingGoalId, setCompletingGoalId] = useState<string | null>(null);

  const handleCreateGoal = async () => {
    if (!newGoalTitle.trim() || !duration) return;

    setIsSubmitting(true);
    const goal = await createMutualGoal(
      newGoalTitle.trim(),
      newGoalDescription.trim(),
      parseInt(duration)
    );
    setIsSubmitting(false);

    if (goal) {
      setNewGoalTitle("");
      setNewGoalDescription("");
      setDuration("");
      setIsCreateOpen(false);
      setSelectedGoal(goal);
      setIsShareOpen(true);
    }
  };

  const handleJoinGoal = async () => {
    if (!inviteCode.trim()) return;

    setIsSubmitting(true);
    const success = await joinMutualGoal(inviteCode.trim());
    setIsSubmitting(false);

    if (success) {
      setInviteCode("");
      setIsJoinOpen(false);
    }
  };

  const handleCompleteDaily = async (goalId: string) => {
    setCompletingGoalId(goalId);
    await updateDailyStatus(goalId, "completed");
    setCompletingGoalId(null);
  };

  const handleLeaveGroup = async (goalId: string) => {
    await leaveMutualGoal(goalId);
  };

  const handleShare = async (goal: MutualGoal, method: "copy" | "code" | "whatsapp" | "native") => {
    switch (method) {
      case "copy":
        await copyInviteLink(goal.invite_code);
        break;
      case "code":
        await copyInviteCode(goal.invite_code);
        break;
      case "whatsapp":
        shareToWhatsApp(goal);
        break;
      case "native":
        await shareNative(goal);
        break;
    }
  };

  const openShareDialog = (goal: MutualGoal) => {
    setSelectedGoal(goal);
    setIsShareOpen(true);
  };

  const getMemberStatus = (goalId: string, memberId: string): "pending" | "completed" | "failed" => {
    const status = dailyStatus[goalId]?.find((s) => s.user_id === memberId);
    return (status?.status as "pending" | "completed" | "failed") || "pending";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-500";
      case "failed":
        return "text-destructive";
      default:
        return "text-muted-foreground";
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10";
      case "failed":
        return "bg-destructive/10";
      default:
        return "bg-muted";
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col px-4 py-6 safe-top">
        <Skeleton className="mb-6 h-12 w-48" />
        <div className="grid grid-cols-2 gap-3 mb-6">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
        <Skeleton className="h-40" />
      </div>
    );
  }

  return (
    <div className="flex flex-col px-4 py-6 safe-top pb-24">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-['Poppins'] text-xl font-bold text-foreground">
          Mutual Goals
        </h1>
        <p className="text-sm text-muted-foreground">
          Accountability through peer pressure
        </p>
      </div>

      {/* Action Buttons */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <Plus className="h-5 w-5" />
              <span className="text-xs">Create Group</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Group</DialogTitle>
              <DialogDescription>
                Create an accountability group with a shared goal.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Goal name (e.g., 100 Days of Code)"
                value={newGoalTitle}
                onChange={(e) => setNewGoalTitle(e.target.value)}
              />
              <Textarea
                placeholder="Description (optional)"
                value={newGoalDescription}
                onChange={(e) => setNewGoalDescription(e.target.value)}
                rows={2}
              />
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">7 Days</SelectItem>
                  <SelectItem value="14">14 Days</SelectItem>
                  <SelectItem value="30">30 Days</SelectItem>
                  <SelectItem value="60">60 Days</SelectItem>
                  <SelectItem value="90">90 Days</SelectItem>
                </SelectContent>
              </Select>
              <div className="rounded-lg bg-destructive/10 p-3">
                <p className="text-center text-xs font-medium text-destructive">
                  "If you fail, everyone sees it."
                </p>
              </div>
              <Button
                onClick={handleCreateGoal}
                disabled={!newGoalTitle.trim() || !duration || isSubmitting}
                className="w-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Group"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={isJoinOpen} onOpenChange={setIsJoinOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <Link2 className="h-5 w-5" />
              <span className="text-xs">Join Group</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Join Group</DialogTitle>
              <DialogDescription>
                Enter the invite code to join an accountability group.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Enter invite code"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="text-center text-lg tracking-widest"
              />
              <div className="rounded-lg bg-muted p-3">
                <p className="text-center text-xs text-muted-foreground">
                  By joining, you agree to be held accountable by all members.
                </p>
              </div>
              <Button
                onClick={handleJoinGoal}
                disabled={!inviteCode.trim() || isSubmitting}
                className="w-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Joining...
                  </>
                ) : (
                  "Join Group"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* My Groups */}
      <div className="mb-4">
        <h2 className="mb-3 font-['Poppins'] text-lg font-semibold text-foreground">
          My Groups
        </h2>
      </div>

      {mutualGoals.length > 0 ? (
        <div className="space-y-4">
          {mutualGoals.map((goal) => {
            const goalMembers = getMembersWithStreaks(goal.id);
            const userStatus = getUserStatus(goal.id);
            const userStreak = getUserStreak(goal.id);
            const isCreator = goal.creator_id === user?.id;
            const daysRemaining = Math.ceil(
              (new Date(goal.end_date).getTime() - new Date().getTime()) /
                (1000 * 60 * 60 * 24)
            );
            const isExpanded = expandedGoal === goal.id;
            const todayCompleted = userStatus?.status === "completed";

            return (
                <Card key={goal.id} className="overflow-hidden cursor-pointer hover:border-primary/50 transition-all" onClick={() => navigate(`/groups/${goal.id}`)}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedGoal(isExpanded ? null : goal.id);
                      }}
                    >
                      <CardTitle className="text-base">{goal.title}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {daysRemaining > 0 ? `${daysRemaining} days left` : "Ended"}
                        </Badge>
                        {isCreator && (
                          <Badge variant="outline" className="text-xs">
                            Admin
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-xs">
                          <Users className="mr-1 h-3 w-3" />
                          {goalMembers.length}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openShareDialog(goal)}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* User's streak display */}
                  {userStreak && (
                    <div className="mt-3 flex items-center justify-between p-2 rounded-lg bg-primary/5">
                      <div className="flex items-center gap-2">
                        <Flame
                          className={`h-5 w-5 ${
                            userStreak.current_streak > 0
                              ? "text-primary"
                              : "text-muted-foreground"
                          }`}
                        />
                        <div>
                          <p className="text-sm font-medium">
                            {userStreak.current_streak} day streak
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Best: {userStreak.longest_streak} days
                          </p>
                        </div>
                      </div>
                      {!todayCompleted && daysRemaining > 0 && (
                        <Button
                          size="sm"
                          onClick={() => handleCompleteDaily(goal.id)}
                          disabled={completingGoalId === goal.id}
                        >
                          {completingGoalId === goal.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <>
                              <Check className="mr-1 h-4 w-4" />
                              Done
                            </>
                          )}
                        </Button>
                      )}
                      {todayCompleted && (
                        <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
                          <Check className="mr-1 h-3 w-3" />
                          Completed
                        </Badge>
                      )}
                    </div>
                  )}
                </CardHeader>

                <CardContent className="pt-0">
                  {/* Members Status Grid */}
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground mb-2">
                      Today's Progress
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {goalMembers.slice(0, isExpanded ? undefined : 4).map((member) => {
                        const status = getMemberStatus(goal.id, member.user_id);
                        return (
                          <div
                            key={member.id}
                            className={`flex items-center gap-2 p-2 rounded-lg ${getStatusBgColor(
                              status
                            )}`}
                          >
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                              <span className="text-xs font-medium text-primary">
                                {member.profile?.name?.charAt(0).toUpperCase() || "?"}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium truncate">
                                {member.profile?.name || "Unknown"}
                                {member.user_id === user?.id && " (You)"}
                              </p>
                              <div className="flex items-center gap-1">
                                <Flame
                                  className={`h-3 w-3 ${
                                    member.streak?.current_streak
                                      ? "text-primary"
                                      : "text-muted-foreground"
                                  }`}
                                />
                                <span className="text-xs text-muted-foreground">
                                  {member.streak?.current_streak || 0}
                                </span>
                              </div>
                            </div>
                            {status === "completed" ? (
                              <Check className="h-4 w-4 text-green-500 shrink-0" />
                            ) : status === "failed" ? (
                              <X className="h-4 w-4 text-destructive shrink-0" />
                            ) : (
                              <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 shrink-0" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                    {!isExpanded && goalMembers.length > 4 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full text-xs"
                        onClick={() => setExpandedGoal(goal.id)}
                      >
                        Show {goalMembers.length - 4} more
                      </Button>
                    )}
                    {isExpanded && goalMembers.length > 4 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full text-xs"
                        onClick={() => setExpandedGoal(null)}
                      >
                        Show less
                      </Button>
                    )}
                  </div>

                  {/* Leaderboard Preview */}
                  {isExpanded && (
                    <div className="mt-4 p-3 rounded-lg bg-muted">
                      <div className="flex items-center gap-2 mb-2">
                        <Trophy className="h-4 w-4 text-primary" />
                        <p className="text-xs font-medium">Leaderboard</p>
                      </div>
                      <div className="space-y-2">
                        {[...goalMembers]
                          .sort(
                            (a, b) =>
                              (b.streak?.current_streak || 0) -
                              (a.streak?.current_streak || 0)
                          )
                          .slice(0, 3)
                          .map((member, index) => (
                            <div
                              key={member.id}
                              className="flex items-center justify-between"
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-xs font-bold ${
                                    index === 0
                                      ? "text-yellow-500"
                                      : index === 1
                                      ? "text-gray-400"
                                      : "text-amber-700"
                                  }`}
                                >
                                  #{index + 1}
                                </span>
                                <span className="text-xs">
                                  {member.profile?.name || "Unknown"}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Flame className="h-3 w-3 text-primary" />
                                <span className="text-xs font-medium">
                                  {member.streak?.current_streak || 0}
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Invite Code & Actions */}
                  <div className="mt-4 flex items-center justify-between p-2 bg-muted rounded-lg">
                    <div>
                      <p className="text-xs text-muted-foreground">Invite Code</p>
                      <p className="font-mono font-bold tracking-widest text-sm">
                        {goal.invite_code}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleShare(goal, "code")}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                      {!isCreator && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                            >
                              <LogOut className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Leave Group?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to leave this accountability
                                group? Your streak progress will be lost.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleLeaveGroup(goal.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Leave Group
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-8">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <h3 className="mb-2 font-medium text-foreground">No groups yet</h3>
            <p className="mb-4 text-center text-sm text-muted-foreground">
              Create or join a group to start competing with friends
            </p>
          </CardContent>
        </Card>
      )}

      {/* Info Card */}
      <Card className="mt-6 border-primary/20 bg-primary/5">
        <CardContent className="py-4">
          <h3 className="mb-2 font-medium text-foreground">How it works</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              Create a group and invite friends
            </li>
            <li className="flex items-start gap-2">
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              Everyone marks daily completion
            </li>
            <li className="flex items-start gap-2">
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span className="text-destructive font-medium">
                Failed days are visible to all
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>

      {/* Share Dialog */}
      <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share with Friends</DialogTitle>
            <DialogDescription>
              Invite friends to join your accountability group.
            </DialogDescription>
          </DialogHeader>
          {selectedGoal && (
            <div className="space-y-4 pt-4">
              <div className="p-4 bg-muted rounded-lg text-center">
                <p className="text-xs text-muted-foreground mb-1">Invite Code</p>
                <p className="text-2xl font-mono font-bold tracking-widest">
                  {selectedGoal.invite_code}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  className="flex-col h-auto py-3 gap-2"
                  onClick={() => handleShare(selectedGoal, "copy")}
                >
                  <Copy className="h-5 w-5" />
                  <span className="text-xs">Copy Link</span>
                </Button>
                <Button
                  variant="outline"
                  className="flex-col h-auto py-3 gap-2"
                  onClick={() => handleShare(selectedGoal, "whatsapp")}
                >
                  <MessageCircle className="h-5 w-5" />
                  <span className="text-xs">WhatsApp</span>
                </Button>
                <Button
                  variant="outline"
                  className="flex-col h-auto py-3 gap-2"
                  onClick={() => handleShare(selectedGoal, "native")}
                >
                  <Share2 className="h-5 w-5" />
                  <span className="text-xs">Share</span>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MutualGoals;

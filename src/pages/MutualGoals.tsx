import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Users, Link2, ArrowRight, Copy, Share2, MessageCircle, Flame, Check, X, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMutualGoals, MutualGoal } from "@/hooks/useMutualGoals";
import { useAuth } from "@/hooks/useAuth";

const MutualGoals = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    mutualGoals,
    members,
    dailyStatus,
    isLoading,
    createMutualGoal,
    joinMutualGoal,
    fetchMembers,
    fetchDailyStatus,
    copyInviteLink,
    shareToWhatsApp,
    shareNative,
  } = useMutualGoals();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<MutualGoal | null>(null);
  
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalDescription, setNewGoalDescription] = useState("");
  const [duration, setDuration] = useState<string>("");
  const [inviteCode, setInviteCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch members and status for each goal
  useEffect(() => {
    mutualGoals.forEach((goal) => {
      fetchMembers(goal.id);
      fetchDailyStatus(goal.id);
    });
  }, [mutualGoals]);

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
      // Open share dialog for the new goal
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

  const handleShare = async (goal: MutualGoal, method: "copy" | "whatsapp" | "native") => {
    switch (method) {
      case "copy":
        await copyInviteLink(goal.invite_code);
        break;
      case "whatsapp":
        shareToWhatsApp(goal.invite_code, goal.title);
        break;
      case "native":
        await shareNative(goal.invite_code, goal.title);
        break;
    }
  };

  const openShareDialog = (goal: MutualGoal) => {
    setSelectedGoal(goal);
    setIsShareOpen(true);
  };

  const getMemberStatus = (goalId: string, memberId: string) => {
    const status = dailyStatus[goalId]?.find((s) => s.user_id === memberId);
    return status?.status || "pending";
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
              <span className="text-xs">Create Goal</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Mutual Goal</DialogTitle>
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
                {isSubmitting ? "Creating..." : "Create Goal"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={isJoinOpen} onOpenChange={setIsJoinOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <Link2 className="h-5 w-5" />
              <span className="text-xs">Join Goal</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Join Mutual Goal</DialogTitle>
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
                {isSubmitting ? "Joining..." : "Join Goal"}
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
        <div className="space-y-3">
          {mutualGoals.map((goal) => {
            const goalMembers = members[goal.id] || [];
            const isCreator = goal.creator_id === user?.id;
            const daysRemaining = Math.ceil(
              (new Date(goal.end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
            );

            return (
              <Card key={goal.id} className="overflow-hidden">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-base">{goal.title}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {daysRemaining > 0 ? `${daysRemaining} days left` : "Ended"}
                        </Badge>
                        {isCreator && (
                          <Badge variant="outline" className="text-xs">
                            Creator
                          </Badge>
                        )}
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
                </CardHeader>
                <CardContent>
                  {/* Members Status */}
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground mb-2">
                      {goalMembers.length} member{goalMembers.length !== 1 ? "s" : ""}
                    </p>
                    {goalMembers.slice(0, 5).map((member) => {
                      const status = getMemberStatus(goal.id, member.user_id);
                      return (
                        <div
                          key={member.id}
                          className="flex items-center justify-between py-1"
                        >
                          <div className="flex items-center gap-2">
                            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-xs font-medium text-primary">
                                {member.profile?.name?.charAt(0).toUpperCase() || "?"}
                              </span>
                            </div>
                            <span className="text-sm text-foreground">
                              {member.profile?.name || "Unknown"}
                              {member.user_id === user?.id && " (You)"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Flame className={`h-4 w-4 ${member.total_completed > 0 ? "text-primary" : "text-muted-foreground"}`} />
                            <span className="text-xs text-muted-foreground">
                              {member.total_completed}
                            </span>
                            {status === "completed" ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : status === "failed" ? (
                              <X className="h-4 w-4 text-red-500" />
                            ) : (
                              <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Invite Code (only for creator or all members) */}
                  <div className="mt-4 p-2 bg-muted rounded-lg">
                    <p className="text-xs text-muted-foreground text-center">
                      Invite Code: <span className="font-mono font-bold tracking-widest">{goal.invite_code}</span>
                    </p>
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
              Create or join a mutual goal to start competing with friends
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
              Create a goal and invite friends
            </li>
            <li className="flex items-start gap-2">
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              Everyone completes daily tasks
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

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Share2,
  Settings,
  Users,
  Flame,
  Calendar,
  Copy,
  MessageCircle,
  LogOut,
  Loader2,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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
import { GroupTaskList } from "@/components/groups/GroupTaskList";
import { Leaderboard } from "@/components/groups/Leaderboard";
import { DoneButton } from "@/components/groups/DoneButton";

const GroupDetails = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    mutualGoals,
    isLoading,
    leaveMutualGoal,
    copyInviteLink,
    copyInviteCode,
    shareToWhatsApp,
    getUserStreak,
  } = useMutualGoals();

  const [isShareOpen, setIsShareOpen] = useState(false);
  const [group, setGroup] = useState<MutualGoal | null>(null);

  useEffect(() => {
    if (mutualGoals && groupId) {
      const found = mutualGoals.find((g) => g.id === groupId);
      setGroup(found || null);
    }
  }, [mutualGoals, groupId]);

  const isAdmin = group?.creator_id === user?.id;
  const userStreak = groupId ? getUserStreak(groupId) : null;

  const daysRemaining = group
    ? Math.max(
        0,
        Math.ceil(
          (new Date(group.end_date).getTime() - new Date().getTime()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : 0;

  const daysPassed = group
    ? Math.max(
        1,
        Math.ceil(
          (new Date().getTime() - new Date(group.start_date).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : 1;

  const handleLeave = async () => {
    if (!groupId) return;
    await leaveMutualGoal(groupId);
    navigate("/groups");
  };

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen px-4 py-6 pb-24 safe-top">
        <div className="flex items-center gap-3 mb-6">
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="h-6 w-48" />
        </div>
        <Skeleton className="h-32 mb-4" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4">
        <p className="text-muted-foreground mb-4">Group not found</p>
        <Button onClick={() => navigate("/groups")}>Back to Groups</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen pb-32 safe-top bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b border-border/50 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => navigate("/groups")}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="font-['Poppins'] text-lg font-bold">
                {group.title}
              </h1>
              <p className="text-xs text-muted-foreground">
                Day {daysPassed} of {group.duration_days}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => setIsShareOpen(true)}
            >
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 px-4 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="bg-gradient-to-br from-orange-500/20 to-red-500/20 border-orange-500/30">
            <CardContent className="p-3 text-center">
              <Flame className="h-5 w-5 mx-auto mb-1 text-orange-500" />
              <p className="text-xl font-bold text-orange-500">
                {userStreak?.current_streak || 0}
              </p>
              <p className="text-[10px] text-muted-foreground">Day Streak</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border-blue-500/30">
            <CardContent className="p-3 text-center">
              <Calendar className="h-5 w-5 mx-auto mb-1 text-blue-500" />
              <p className="text-xl font-bold text-blue-500">{daysRemaining}</p>
              <p className="text-[10px] text-muted-foreground">Days Left</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
            <CardContent className="p-3 text-center">
              <Flame className="h-5 w-5 mx-auto mb-1 text-green-500" />
              <p className="text-xl font-bold text-green-500">
                {userStreak?.longest_streak || 0}
              </p>
              <p className="text-[10px] text-muted-foreground">Best Streak</p>
            </CardContent>
          </Card>
        </div>

        {/* Motivational Banner */}
        <Card className="bg-gradient-to-r from-primary/10 to-destructive/10 border-primary/20">
          <CardContent className="p-4 text-center">
            <p className="text-sm font-medium text-foreground">
              "If you fail, everyone sees it."
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              No excuses. Execute.
            </p>
          </CardContent>
        </Card>

        {/* Task List */}
        <GroupTaskList groupId={group.id} isAdmin={isAdmin} />

        {/* Leaderboard */}
        <Leaderboard groupId={group.id} />

        {/* Admin Actions */}
        {isAdmin && (
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Admin Controls
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsShareOpen(true)}
                  className="w-full justify-start"
                >
                  <Users className="mr-2 h-4 w-4" />
                  Invite Members
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Leave Group */}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Leave Group
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Leave this group?</AlertDialogTitle>
              <AlertDialogDescription>
                Your progress and streaks in this group will be lost. This
                action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleLeave}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Leave Group
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {/* Fixed Done Button */}
      <div className="fixed bottom-20 left-0 right-0 px-4 pb-4 bg-gradient-to-t from-background via-background to-transparent pt-6">
        <DoneButton groupId={group.id} />
      </div>

      {/* Share Dialog */}
      <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Friends</DialogTitle>
            <DialogDescription>
              Share the invite code to grow your accountability group.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="rounded-xl bg-muted/50 p-4 text-center">
              <p className="text-xs text-muted-foreground mb-2">Invite Code</p>
              <p className="text-3xl font-mono font-bold tracking-widest text-primary">
                {group.invite_code}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => copyInviteCode(group.invite_code)}
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy Code
              </Button>
              <Button
                variant="outline"
                onClick={() => copyInviteLink(group.invite_code)}
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy Link
              </Button>
            </div>
            <Button
              className="w-full bg-green-500 hover:bg-green-600 text-white"
              onClick={() => shareToWhatsApp(group)}
            >
              <MessageCircle className="mr-2 h-4 w-4" />
              Share on WhatsApp
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GroupDetails;

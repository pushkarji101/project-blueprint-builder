import { useState } from "react";
import { Plus, Users, Link2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { useToast } from "@/hooks/use-toast";

const MutualGoals = () => {
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [duration, setDuration] = useState<string>("");
  const [inviteCode, setInviteCode] = useState("");

  const handleCreateGoal = () => {
    if (!newGoalTitle.trim() || !duration) return;

    // TODO: Save to Supabase when database is connected
    toast({
      title: "Mutual Goal Created! 👥",
      description: "Share the invite code with your friends.",
    });
    
    setNewGoalTitle("");
    setDuration("");
    setIsCreateOpen(false);
  };

  const handleJoinGoal = () => {
    if (!inviteCode.trim()) return;

    // TODO: Join goal via Supabase when database is connected
    toast({
      title: "Joined Goal! 🤝",
      description: "You're now part of the accountability group.",
    });
    
    setInviteCode("");
    setIsJoinOpen(false);
  };

  return (
    <div className="flex flex-col px-4 py-6 safe-top">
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
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">7 Days</SelectItem>
                  <SelectItem value="14">14 Days</SelectItem>
                  <SelectItem value="30">30 Days</SelectItem>
                </SelectContent>
              </Select>
              <div className="rounded-lg bg-destructive/10 p-3">
                <p className="text-center text-xs font-medium text-destructive">
                  "If you fail, everyone sees it."
                </p>
              </div>
              <Button
                onClick={handleCreateGoal}
                disabled={!newGoalTitle.trim() || !duration}
                className="w-full"
              >
                Create Goal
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
                disabled={!inviteCode.trim()}
                className="w-full"
              >
                Join Goal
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

      {/* Empty State */}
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
              Everyone sets daily tasks
            </li>
            <li className="flex items-start gap-2">
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span className="text-destructive font-medium">
                Failed tasks are visible to all
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default MutualGoals;

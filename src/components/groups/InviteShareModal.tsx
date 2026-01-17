import { useState } from "react";
import { Copy, Check, Clock, Link2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import jaagoLogo from "@/assets/jaago-logo.jpeg";

interface InviteShareModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inviteCode: string;
  groupTitle: string;
  durationDays: number;
}

export const InviteShareModal = ({
  open,
  onOpenChange,
  inviteCode,
  groupTitle,
  durationDays,
}: InviteShareModalProps) => {
  const { toast } = useToast();
  const [codeCopied, setCodeCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  // Calculate expiry time (24 hours from now for display purposes)
  const expiryTime = new Date();
  expiryTime.setHours(expiryTime.getHours() + 24);
  const expiryDisplay = expiryTime.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  const expiryDateDisplay = expiryTime.toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setCodeCopied(true);
      toast({
        title: "Code Copied! 📋",
        description: "Share this code with your friends in JAAGO.",
      });
      setTimeout(() => setCodeCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCopyLink = async () => {
    try {
      const link = `${window.location.origin}/join/${inviteCode}`;
      await navigator.clipboard.writeText(link);
      setLinkCopied(true);
      toast({
        title: "Link Copied! 🔗",
        description: "Share this link with your friends.",
      });
      setTimeout(() => setLinkCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <img
              src={jaagoLogo}
              alt="JAAGO"
              className="h-10 w-10 rounded-xl object-cover"
            />
            <DialogTitle className="text-xl font-bold">Invite Friends</DialogTitle>
          </div>
          <DialogDescription className="text-center">
            Share this code with friends to join <strong>{groupTitle}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 pt-4">
          {/* Invite Code Display */}
          <div className="relative rounded-2xl bg-gradient-to-br from-primary/10 via-muted/50 to-primary/5 p-6 text-center border border-primary/20">
            <div className="absolute top-2 right-2">
              <div className="flex items-center gap-1 text-xs text-muted-foreground bg-background/80 px-2 py-1 rounded-full">
                <Clock className="h-3 w-3" />
                <span>
                  Expires {expiryDateDisplay} {expiryDisplay}
                </span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mb-3 mt-2">🔑 Invite Code</p>
            <p className="text-4xl font-mono font-bold tracking-[0.3em] text-primary select-all">
              {inviteCode}
            </p>
            <p className="text-xs text-muted-foreground mt-3">
              {durationDays} day challenge
            </p>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="h-14 flex-col gap-1 transition-all"
              onClick={handleCopyCode}
            >
              {codeCopied ? (
                <>
                  <Check className="h-5 w-5 text-green-500" />
                  <span className="text-xs text-green-500">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-5 w-5" />
                  <span className="text-xs">Copy Code</span>
                </>
              )}
            </Button>
            <Button
              variant="outline"
              className="h-14 flex-col gap-1 transition-all"
              onClick={handleCopyLink}
            >
              {linkCopied ? (
                <>
                  <Check className="h-5 w-5 text-green-500" />
                  <span className="text-xs text-green-500">Copied!</span>
                </>
              ) : (
                <>
                  <Link2 className="h-5 w-5" />
                  <span className="text-xs">Copy Link</span>
                </>
              )}
            </Button>
          </div>

          {/* Info Note */}
          <div className="rounded-lg bg-muted/50 p-3 text-center">
            <p className="text-xs text-muted-foreground">
              Friends can join by entering this code in the{" "}
              <strong>Join Group</strong> section of JAAGO
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Loader2, Users, CheckCircle, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useMutualGoals } from "@/hooks/useMutualGoals";
import { useAuth } from "@/hooks/useAuth";
import jaagoLogo from "@/assets/jaago-logo.jpeg";

const JoinGroup = () => {
  const { inviteCode } = useParams<{ inviteCode: string }>();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const { joinMutualGoal } = useMutualGoals();
  const [status, setStatus] = useState<"loading" | "joining" | "success" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [joinedGroupId, setJoinedGroupId] = useState<string | null>(null);

  useEffect(() => {
    const handleJoin = async () => {
      if (authLoading) return;

      if (!user) {
        // Store invite code and redirect to login
        sessionStorage.setItem("pending_invite_code", inviteCode || "");
        navigate("/login", { state: { from: `/join/${inviteCode}` } });
        return;
      }

      if (!inviteCode) {
        setStatus("error");
        setErrorMessage("Invalid invite link.");
        return;
      }

      setStatus("joining");
      const result = await joinMutualGoal(inviteCode);

      if (result.success && result.groupId) {
        setStatus("success");
        setJoinedGroupId(result.groupId);
        // Redirect to specific group after 1.5s
        setTimeout(() => {
          navigate(`/groups/${result.groupId}`);
        }, 1500);
      } else if (result.success) {
        setStatus("success");
        setTimeout(() => {
          navigate("/groups");
        }, 1500);
      } else {
        setStatus("error");
        setErrorMessage("Failed to join group. The invite code may be invalid or expired.");
      }
    };

    handleJoin();
  }, [user, authLoading, inviteCode, joinMutualGoal, navigate]);

  // Handle pending invite after login
  useEffect(() => {
    const pendingCode = sessionStorage.getItem("pending_invite_code");
    if (user && pendingCode && !inviteCode) {
      sessionStorage.removeItem("pending_invite_code");
      navigate(`/join/${pendingCode}`);
    }
  }, [user, inviteCode, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {/* App Logo */}
          <div className="mx-auto mb-4 flex flex-col items-center">
            <img
              src={jaagoLogo}
              alt="JAAGO"
              className="h-16 w-16 rounded-2xl object-cover mb-3"
            />
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              {status === "loading" || status === "joining" ? (
                <Loader2 className="h-6 w-6 text-primary animate-spin" />
              ) : status === "success" ? (
                <CheckCircle className="h-6 w-6 text-green-500" />
              ) : (
                <XCircle className="h-6 w-6 text-destructive" />
              )}
            </div>
          </div>
          <CardTitle className="text-xl">
            {status === "loading" && "Preparing..."}
            {status === "joining" && "Joining Group..."}
            {status === "success" && "Welcome to the Group!"}
            {status === "error" && "Unable to Join"}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          {status === "loading" && (
            <p className="text-muted-foreground">Verifying invite code...</p>
          )}
          {status === "joining" && (
            <div className="space-y-2">
              <p className="text-muted-foreground">Adding you to the accountability group...</p>
              <p className="text-xs text-primary font-mono tracking-widest">{inviteCode?.toUpperCase()}</p>
            </div>
          )}
          {status === "success" && (
            <>
              <p className="text-muted-foreground mb-4">
                You're now part of the accountability group!
              </p>
              <p className="text-sm text-muted-foreground">Redirecting to your group...</p>
            </>
          )}
          {status === "error" && (
            <>
              <p className="text-muted-foreground mb-4">{errorMessage}</p>
              <div className="flex flex-col gap-2">
                <Button onClick={() => navigate("/groups")} className="w-full">
                  <Users className="mr-2 h-4 w-4" />
                  Go to Groups
                </Button>
                <Button variant="outline" onClick={() => navigate("/home")} className="w-full">
                  Go Home
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default JoinGroup;

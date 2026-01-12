import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CheckCircle, XCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import jaagoLogo from "@/assets/jaago-logo.jpeg";

const AuthCallback = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Get the hash parameters from the URL
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const queryParams = new URLSearchParams(window.location.search);
        
        // Check for error in URL params
        const error = hashParams.get("error") || queryParams.get("error");
        const errorDescription = hashParams.get("error_description") || queryParams.get("error_description");
        
        if (error) {
          setStatus("error");
          setErrorMessage(errorDescription || "Email verification failed. Please try again.");
          return;
        }

        // Let Supabase handle the auth callback and exchange the code for a session
        const { data, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) {
          setStatus("error");
          setErrorMessage("Failed to verify your email. Please try again.");
          return;
        }

        if (data.session) {
          // Session exists - verification successful
          setStatus("success");
          toast({
            title: "Email verified!",
            description: "Your account is now active. Welcome to JAAGO!",
          });
          
          // Redirect to home after a brief success message
          setTimeout(() => {
            navigate("/home", { replace: true });
          }, 1500);
        } else {
          // Check if there's a code in the URL that needs to be exchanged
          const code = queryParams.get("code");
          
          if (code) {
            // Exchange the code for a session
            const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
            
            if (exchangeError) {
              setStatus("error");
              setErrorMessage("Verification link has expired or is invalid. Please request a new one.");
              return;
            }
            
            setStatus("success");
            toast({
              title: "Email verified!",
              description: "Your account is now active. Welcome to JAAGO!",
            });
            
            setTimeout(() => {
              navigate("/home", { replace: true });
            }, 1500);
          } else {
            // No session and no code - likely an expired or invalid link
            setStatus("error");
            setErrorMessage("No valid verification found. Please try signing up again or request a new verification email.");
          }
        }
      } catch (err) {
        console.error("Auth callback error:", err);
        setStatus("error");
        setErrorMessage("Something went wrong during verification. Please try again.");
      }
    };

    handleAuthCallback();
  }, [navigate, toast]);

  const handleResendVerification = async () => {
    if (!email) {
      toast({
        title: "Email required",
        description: "Please enter your email address to resend verification.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        toast({
          title: "Failed to resend",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Verification email sent!",
          description: "Please check your inbox and click the verification link.",
        });
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to send verification email. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
      <div className="mb-8 flex flex-col items-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-primary shadow-lg">
          <img src={jaagoLogo} alt="JAAGO" className="h-full w-full object-cover" />
        </div>
      </div>

      <div className="w-full max-w-sm text-center">
        {status === "loading" && (
          <div className="space-y-4">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
            <h2 className="font-['Poppins'] text-xl font-semibold text-foreground">
              Verifying your email...
            </h2>
            <p className="text-sm text-muted-foreground">
              Please wait while we confirm your account.
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-4">
            <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
            <h2 className="font-['Poppins'] text-xl font-semibold text-foreground">
              Email Verified!
            </h2>
            <p className="text-sm text-muted-foreground">
              Your account is now active. Redirecting you to the app...
            </p>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-6">
            <XCircle className="mx-auto h-12 w-12 text-destructive" />
            <div className="space-y-2">
              <h2 className="font-['Poppins'] text-xl font-semibold text-foreground">
                Verification Failed
              </h2>
              <p className="text-sm text-muted-foreground">
                {errorMessage}
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-foreground">
                  Enter your email to resend verification
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <Button onClick={handleResendVerification} className="w-full" size="lg">
                <Mail className="mr-2 h-4 w-4" />
                Resend Verification Email
              </Button>

              <Button
                variant="outline"
                onClick={() => navigate("/login")}
                className="w-full"
              >
                Back to Login
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthCallback;

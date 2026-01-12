import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Flame, ArrowRight } from "lucide-react";
import jaagoLogo from "@/assets/jaago-logo.jpeg";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-12 safe-top safe-bottom">
      {/* Logo & Branding */}
      <div className="mb-12 flex flex-col items-center">
        <div className="mb-6 flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl bg-primary shadow-lg">
          <img src={jaagoLogo} alt="JAAGO" className="h-full w-full object-cover" />
        </div>
        <h1 className="font-['Poppins'] text-4xl font-bold text-foreground">
          JAAGO
        </h1>
        <p className="mt-3 text-center text-lg text-muted-foreground">
          Wake up. Execute. Achieve.
        </p>
      </div>

      {/* Tagline */}
      <div className="mb-12 max-w-xs text-center">
        <p className="text-muted-foreground">
          The Indian-style goal achievement app for students who mean business.
        </p>
      </div>

      {/* CTA Buttons */}
      <div className="flex w-full max-w-sm flex-col gap-3">
        <Button
          size="lg"
          className="w-full"
          onClick={() => navigate("/login")}
        >
          <Flame className="mr-2 h-5 w-5" />
          Login
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="w-full"
          onClick={() => navigate("/register")}
        >
          Create Account
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
    </div>
  );
};

export default Index;

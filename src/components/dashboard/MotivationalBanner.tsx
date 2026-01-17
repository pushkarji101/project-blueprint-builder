import { Zap } from "lucide-react";

interface MotivationalBannerProps {
  message: string;
}

export const MotivationalBanner = ({ message }: MotivationalBannerProps) => {
  return (
    <div className="mb-4 p-3 rounded-xl glass-card bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20">
      <div className="flex items-center justify-center gap-2">
        <Zap className="h-4 w-4 text-primary" />
        <p className="text-center text-sm font-medium text-foreground">
          {message}
        </p>
      </div>
    </div>
  );
};
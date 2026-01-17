import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";

interface DashboardHeaderProps {
  userName: string;
  avatarUrl?: string | null;
  greeting: string;
}

export const DashboardHeader = ({ userName, avatarUrl, greeting }: DashboardHeaderProps) => {
  const navigate = useNavigate();
  
  const initials = userName.slice(0, 2).toUpperCase();

  return (
    <header className="flex items-center justify-between mb-6">
      {/* Greeting */}
      <div>
        <p className="text-sm text-muted-foreground">{greeting},</p>
        <h1 className="font-['Montserrat'] text-2xl font-bold text-foreground">
          {userName}
        </h1>
      </div>

      {/* Profile Avatar */}
      <Button
        variant="ghost" 
        size="icon" 
        className="rounded-full p-0 active-scale"
        onClick={() => navigate("/profile")}
      >
        <Avatar className="h-9 w-9 border-2 border-primary/30">
          <AvatarImage src={avatarUrl || undefined} alt={userName} />
          <AvatarFallback className="bg-primary/20 text-primary font-semibold text-sm">
            {initials}
          </AvatarFallback>
        </Avatar>
      </Button>
    </header>
  );
};

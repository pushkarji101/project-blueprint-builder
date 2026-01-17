import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";
import { useNotificationsDB } from "@/hooks/useNotificationsDB";

interface DashboardHeaderProps {
  userName: string;
  avatarUrl?: string | null;
  greeting: string;
}

export const DashboardHeader = ({ userName, avatarUrl, greeting }: DashboardHeaderProps) => {
  const navigate = useNavigate();
  const { unreadCount } = useNotificationsDB();
  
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

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Notification Bell */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative active-scale"
          onClick={() => {/* Open notification panel */}}
        >
          <Bell className="h-5 w-5 text-muted-foreground" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground animate-pulse">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>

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
      </div>
    </header>
  );
};

import { Home, CheckSquare, Users, User } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
}

const NavItem = ({ to, icon, label }: NavItemProps) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "flex flex-col items-center justify-center gap-1 py-2 px-3 text-xs font-medium transition-all duration-200 active-scale",
          isActive
            ? "text-primary [&>svg]:drop-shadow-[0_0_8px_hsl(24_96%_53%_/_0.6)]"
            : "text-muted-foreground hover:text-foreground"
        )
      }
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
};

export const BottomNavigation = () => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 bg-card/80 backdrop-blur-md safe-bottom">
      <div className="mx-auto flex max-w-md items-center justify-around">
        <NavItem to="/home" icon={<Home className="h-5 w-5" />} label="Home" />
        <NavItem
          to="/tasks"
          icon={<CheckSquare className="h-5 w-5" />}
          label="Tasks"
        />
        <NavItem
          to="/groups"
          icon={<Users className="h-5 w-5" />}
          label="Groups"
        />
        <NavItem
          to="/profile"
          icon={<User className="h-5 w-5" />}
          label="Profile"
        />
      </div>
    </nav>
  );
};

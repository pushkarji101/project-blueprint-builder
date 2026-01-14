import { Navigate, Outlet } from "react-router-dom";
import { BottomNavigation } from "./BottomNavigation";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";
import { NotificationPanel } from "@/components/NotificationPanel";

export const AppLayout = () => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top notification bar */}
      <div className="fixed top-0 right-0 z-50 p-2 safe-top">
        <NotificationPanel />
      </div>
      <main className="flex-1 pb-16">
        <Outlet />
      </main>
      <BottomNavigation />
    </div>
  );
};

import { Outlet } from "react-router-dom";

export const AuthLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background safe-top safe-bottom">
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  );
};

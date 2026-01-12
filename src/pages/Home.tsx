import { Flame, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  
  // Placeholder data - will be connected to Supabase later
  const streak = 0;
  const hasGoal = false;

  return (
    <div className="flex flex-col px-4 py-6 safe-top">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Good morning,</p>
          <h1 className="font-['Poppins'] text-xl font-bold text-foreground">
            Welcome to JAAGO
          </h1>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
          <Flame className="h-5 w-5 text-primary" />
          <span className="font-bold text-primary">{streak}</span>
        </div>
      </div>

      {/* Main Goal Card */}
      {hasGoal ? (
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Your Goal</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Goal details will appear here</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-6 border-dashed">
          <CardContent className="flex flex-col items-center py-8">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Plus className="h-8 w-8 text-primary" />
            </div>
            <h3 className="mb-2 font-medium text-foreground">No goal set yet</h3>
            <p className="mb-4 text-center text-sm text-muted-foreground">
              Set your main life goal to start your journey
            </p>
            <Button onClick={() => navigate("/setup-goal")}>
              Set Your Goal
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Today's Tasks */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-['Poppins'] text-lg font-semibold text-foreground">
          Today's Tasks
        </h2>
        <Button variant="ghost" size="sm" onClick={() => navigate("/tasks")}>
          View All
        </Button>
      </div>

      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center py-8">
          <p className="text-center text-sm text-muted-foreground">
            Complete your daily tasks to build your streak
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Home;

-- Create goal category enum
CREATE TYPE public.goal_category AS ENUM ('career', 'fitness', 'skill', 'money', 'discipline');

-- Add category and is_primary to goals table
ALTER TABLE public.goals 
ADD COLUMN category public.goal_category DEFAULT 'discipline',
ADD COLUMN is_primary BOOLEAN NOT NULL DEFAULT false;

-- Create goal-specific streaks table
CREATE TABLE public.goal_streaks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  goal_id UUID NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_completed_date DATE,
  streak_broken_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, goal_id)
);

-- Enable RLS on goal_streaks
ALTER TABLE public.goal_streaks ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for goal_streaks
CREATE POLICY "Users can view their own goal streaks" 
ON public.goal_streaks 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own goal streaks" 
ON public.goal_streaks 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own goal streaks" 
ON public.goal_streaks 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Add notification_enabled to profiles
ALTER TABLE public.profiles 
ADD COLUMN notification_enabled BOOLEAN NOT NULL DEFAULT true;

-- Create trigger for goal_streaks updated_at
CREATE TRIGGER update_goal_streaks_updated_at
BEFORE UPDATE ON public.goal_streaks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to ensure only one primary goal per user
CREATE OR REPLACE FUNCTION public.ensure_single_primary_goal()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_primary = true THEN
    UPDATE public.goals 
    SET is_primary = false 
    WHERE user_id = NEW.user_id 
    AND id != NEW.id 
    AND is_primary = true;
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger for primary goal enforcement
CREATE TRIGGER ensure_single_primary_goal_trigger
BEFORE INSERT OR UPDATE ON public.goals
FOR EACH ROW
EXECUTE FUNCTION public.ensure_single_primary_goal();

-- Create function to auto-create goal streak when goal is created
CREATE OR REPLACE FUNCTION public.create_goal_streak()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.goal_streaks (user_id, goal_id)
  VALUES (NEW.user_id, NEW.id);
  RETURN NEW;
END;
$$;

-- Create trigger for auto-creating goal streak
CREATE TRIGGER create_goal_streak_trigger
AFTER INSERT ON public.goals
FOR EACH ROW
EXECUTE FUNCTION public.create_goal_streak();
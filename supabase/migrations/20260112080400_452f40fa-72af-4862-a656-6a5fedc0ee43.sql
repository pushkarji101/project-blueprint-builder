-- Add group_member_streaks table for tracking per-user-per-group streaks
CREATE TABLE IF NOT EXISTS public.group_member_streaks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mutual_goal_id UUID NOT NULL REFERENCES public.mutual_goals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_completed_date DATE,
  streak_broken_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(mutual_goal_id, user_id)
);

-- Enable RLS on group_member_streaks
ALTER TABLE public.group_member_streaks ENABLE ROW LEVEL SECURITY;

-- RLS Policies for group_member_streaks
CREATE POLICY "Members can view group streaks"
ON public.group_member_streaks
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.mutual_goal_members mgm
    WHERE mgm.mutual_goal_id = group_member_streaks.mutual_goal_id
    AND mgm.user_id = auth.uid()
  )
);

CREATE POLICY "Users can create their own group streaks"
ON public.group_member_streaks
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own group streaks"
ON public.group_member_streaks
FOR UPDATE
USING (auth.uid() = user_id);

-- Add unique constraint to mutual_goal_daily_status if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'mutual_goal_daily_status_unique'
  ) THEN
    ALTER TABLE public.mutual_goal_daily_status
    ADD CONSTRAINT mutual_goal_daily_status_unique 
    UNIQUE (mutual_goal_id, user_id, status_date);
  END IF;
END $$;

-- Add invite_link column to mutual_goals if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'mutual_goals' AND column_name = 'invite_link'
  ) THEN
    ALTER TABLE public.mutual_goals ADD COLUMN invite_link TEXT;
  END IF;
END $$;

-- Create function to auto-create group streak on member join
CREATE OR REPLACE FUNCTION public.create_group_member_streak()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.group_member_streaks (mutual_goal_id, user_id)
  VALUES (NEW.mutual_goal_id, NEW.user_id)
  ON CONFLICT (mutual_goal_id, user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Create trigger for auto-creating group streaks
DROP TRIGGER IF EXISTS on_group_member_join ON public.mutual_goal_members;
CREATE TRIGGER on_group_member_join
  AFTER INSERT ON public.mutual_goal_members
  FOR EACH ROW
  EXECUTE FUNCTION public.create_group_member_streak();

-- Function to update group streak when daily status is completed
CREATE OR REPLACE FUNCTION public.update_group_member_streak()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_streak INTEGER;
  v_longest_streak INTEGER;
  v_last_date DATE;
  v_yesterday DATE := CURRENT_DATE - INTERVAL '1 day';
BEGIN
  -- Only process completed status
  IF NEW.status = 'completed' THEN
    -- Get current streak data
    SELECT current_streak, longest_streak, last_completed_date
    INTO v_current_streak, v_longest_streak, v_last_date
    FROM public.group_member_streaks
    WHERE mutual_goal_id = NEW.mutual_goal_id AND user_id = NEW.user_id;
    
    -- If no record exists, create one
    IF NOT FOUND THEN
      INSERT INTO public.group_member_streaks (mutual_goal_id, user_id, current_streak, longest_streak, last_completed_date)
      VALUES (NEW.mutual_goal_id, NEW.user_id, 1, 1, NEW.status_date);
      RETURN NEW;
    END IF;
    
    -- If already completed today, do nothing
    IF v_last_date = NEW.status_date THEN
      RETURN NEW;
    END IF;
    
    -- Check if streak continues (completed yesterday or today is first completion)
    IF v_last_date IS NULL OR v_last_date = v_yesterday OR v_last_date = NEW.status_date THEN
      v_current_streak := COALESCE(v_current_streak, 0) + 1;
    ELSE
      -- Streak was broken, start fresh
      v_current_streak := 1;
    END IF;
    
    -- Update longest streak if needed
    IF v_current_streak > COALESCE(v_longest_streak, 0) THEN
      v_longest_streak := v_current_streak;
    END IF;
    
    -- Update the streak record
    UPDATE public.group_member_streaks
    SET 
      current_streak = v_current_streak,
      longest_streak = v_longest_streak,
      last_completed_date = NEW.status_date,
      updated_at = now()
    WHERE mutual_goal_id = NEW.mutual_goal_id AND user_id = NEW.user_id;
    
    -- Update member total_completed
    UPDATE public.mutual_goal_members
    SET total_completed = total_completed + 1
    WHERE mutual_goal_id = NEW.mutual_goal_id AND user_id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for updating streaks on status change
DROP TRIGGER IF EXISTS on_daily_status_change ON public.mutual_goal_daily_status;
CREATE TRIGGER on_daily_status_change
  AFTER INSERT ON public.mutual_goal_daily_status
  FOR EACH ROW
  EXECUTE FUNCTION public.update_group_member_streak();

-- Add RLS policy for profiles to allow members to see each other's profiles
CREATE POLICY "Group members can view each other profiles"
ON public.profiles
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.mutual_goal_members mgm1
    JOIN public.mutual_goal_members mgm2 ON mgm1.mutual_goal_id = mgm2.mutual_goal_id
    WHERE mgm1.user_id = auth.uid() AND mgm2.user_id = profiles.id
  )
  OR auth.uid() = id
);

-- Enable realtime for relevant tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.group_member_streaks;
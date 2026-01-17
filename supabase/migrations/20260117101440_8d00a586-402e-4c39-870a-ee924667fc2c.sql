-- JAAGO Production Schema Enhancement
-- Group-centric accountability system with timezone-aware streaks

-- Add new columns to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS username text UNIQUE,
ADD COLUMN IF NOT EXISTS bio text,
ADD COLUMN IF NOT EXISTS timezone text DEFAULT 'Asia/Kolkata',
ADD COLUMN IF NOT EXISTS theme_preference text DEFAULT 'system',
ADD COLUMN IF NOT EXISTS current_streak integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS best_streak integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_activity_at timestamp with time zone DEFAULT now();

-- Create index on username for fast lookups
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);

-- Add active_window columns to mutual_goals
ALTER TABLE public.mutual_goals
ADD COLUMN IF NOT EXISTS goal_description text,
ADD COLUMN IF NOT EXISTS active_window_start time DEFAULT '05:00:00',
ADD COLUMN IF NOT EXISTS active_window_end time DEFAULT '03:00:00',
ADD COLUMN IF NOT EXISTS status text DEFAULT 'active' CHECK (status IN ('upcoming', 'active', 'paused', 'completed'));

-- Add role column to mutual_goal_members
ALTER TABLE public.mutual_goal_members
ADD COLUMN IF NOT EXISTS role text DEFAULT 'member' CHECK (role IN ('admin', 'member'));

-- Update existing creators to be admins
UPDATE public.mutual_goal_members m
SET role = 'admin'
FROM public.mutual_goals g
WHERE m.mutual_goal_id = g.id 
AND m.user_id = g.creator_id
AND m.role IS NULL OR m.role = 'member';

-- Create group_tasks table (daily task templates)
CREATE TABLE IF NOT EXISTS public.group_tasks (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id uuid NOT NULL REFERENCES public.mutual_goals(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  order_index integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on group_tasks
ALTER TABLE public.group_tasks ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for group_tasks
CREATE POLICY "Members can view group tasks"
ON public.group_tasks
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.mutual_goal_members mgm
    WHERE mgm.mutual_goal_id = group_tasks.group_id
    AND mgm.user_id = auth.uid()
  )
);

CREATE POLICY "Admins can create group tasks"
ON public.group_tasks
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.mutual_goal_members mgm
    WHERE mgm.mutual_goal_id = group_tasks.group_id
    AND mgm.user_id = auth.uid()
    AND mgm.role = 'admin'
  )
);

CREATE POLICY "Admins can update group tasks"
ON public.group_tasks
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.mutual_goal_members mgm
    WHERE mgm.mutual_goal_id = group_tasks.group_id
    AND mgm.user_id = auth.uid()
    AND mgm.role = 'admin'
  )
);

CREATE POLICY "Admins can delete group tasks"
ON public.group_tasks
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.mutual_goal_members mgm
    WHERE mgm.mutual_goal_id = group_tasks.group_id
    AND mgm.user_id = auth.uid()
    AND mgm.role = 'admin'
  )
);

-- Create task_completions table
CREATE TABLE IF NOT EXISTS public.task_completions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  task_id uuid NOT NULL REFERENCES public.group_tasks(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  local_day date NOT NULL DEFAULT CURRENT_DATE,
  timezone text NOT NULL DEFAULT 'Asia/Kolkata',
  completed_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(task_id, user_id, local_day)
);

-- Enable RLS on task_completions
ALTER TABLE public.task_completions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for task_completions
CREATE POLICY "Members can view task completions"
ON public.task_completions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.group_tasks gt
    JOIN public.mutual_goal_members mgm ON mgm.mutual_goal_id = gt.group_id
    WHERE gt.id = task_completions.task_id
    AND mgm.user_id = auth.uid()
  )
);

CREATE POLICY "Users can create their own completions"
ON public.task_completions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own completions"
ON public.task_completions
FOR DELETE
USING (auth.uid() = user_id);

-- Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  group_id uuid REFERENCES public.mutual_goals(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL CHECK (type IN ('reminder', 'peer_pressure', 'streak_alert', 'group_update', 'achievement')),
  read boolean NOT NULL DEFAULT false,
  sent_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for notifications
CREATE POLICY "Users can view their own notifications"
ON public.notifications
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
ON public.notifications
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
ON public.notifications
FOR INSERT
WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_group_tasks_group_id ON public.group_tasks(group_id);
CREATE INDEX IF NOT EXISTS idx_task_completions_user_day ON public.task_completions(user_id, local_day);
CREATE INDEX IF NOT EXISTS idx_task_completions_task_id ON public.task_completions(task_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON public.notifications(user_id, read) WHERE read = false;

-- Create function to get group rankings (leaderboard)
CREATE OR REPLACE FUNCTION public.get_group_rankings(p_group_id uuid)
RETURNS TABLE (
  rank bigint,
  user_id uuid,
  username text,
  display_name text,
  avatar_url text,
  current_streak integer,
  longest_streak integer,
  total_completed bigint,
  today_status text,
  completion_rate numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_days integer;
BEGIN
  -- Calculate total days the group has been active
  SELECT GREATEST(1, CURRENT_DATE - mg.start_date + 1)
  INTO v_total_days
  FROM mutual_goals mg
  WHERE mg.id = p_group_id;

  RETURN QUERY
  WITH member_stats AS (
    SELECT 
      mgm.user_id,
      p.username,
      p.name as display_name,
      p.avatar_url,
      COALESCE(gms.current_streak, 0) as current_streak,
      COALESCE(gms.longest_streak, 0) as longest_streak,
      COALESCE(mgm.total_completed, 0)::bigint as total_completed,
      CASE 
        WHEN EXISTS (
          SELECT 1 FROM mutual_goal_daily_status mgds
          WHERE mgds.mutual_goal_id = p_group_id
          AND mgds.user_id = mgm.user_id
          AND mgds.status_date = CURRENT_DATE
          AND mgds.status = 'completed'
        ) THEN 'completed'
        ELSE 'pending'
      END as today_status,
      ROUND(COALESCE(mgm.total_completed, 0)::numeric / v_total_days * 100, 1) as completion_rate
    FROM mutual_goal_members mgm
    JOIN profiles p ON p.id = mgm.user_id
    LEFT JOIN group_member_streaks gms ON gms.mutual_goal_id = p_group_id AND gms.user_id = mgm.user_id
    WHERE mgm.mutual_goal_id = p_group_id
  )
  SELECT 
    ROW_NUMBER() OVER (
      ORDER BY 
        ms.completion_rate DESC,
        ms.current_streak DESC,
        ms.total_completed DESC
    ) as rank,
    ms.user_id,
    ms.username,
    ms.display_name,
    ms.avatar_url,
    ms.current_streak::integer,
    ms.longest_streak::integer,
    ms.total_completed,
    ms.today_status,
    ms.completion_rate
  FROM member_stats ms;
END;
$$;

-- Create function to update user's overall streak
CREATE OR REPLACE FUNCTION public.update_user_profile_streak()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update the user's profile with their best streak across all groups
  UPDATE profiles p
  SET 
    current_streak = COALESCE((
      SELECT MAX(gms.current_streak)
      FROM group_member_streaks gms
      WHERE gms.user_id = NEW.user_id
    ), 0),
    best_streak = GREATEST(
      p.best_streak,
      COALESCE((
        SELECT MAX(gms.longest_streak)
        FROM group_member_streaks gms
        WHERE gms.user_id = NEW.user_id
      ), 0)
    ),
    last_activity_at = now()
  WHERE p.id = NEW.user_id;
  
  RETURN NEW;
END;
$$;

-- Create trigger to sync profile streaks
DROP TRIGGER IF EXISTS sync_profile_streak ON public.group_member_streaks;
CREATE TRIGGER sync_profile_streak
AFTER INSERT OR UPDATE ON public.group_member_streaks
FOR EACH ROW
EXECUTE FUNCTION public.update_user_profile_streak();

-- Create function to auto-promote member when admin leaves
CREATE OR REPLACE FUNCTION public.handle_admin_leave()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_remaining_admins integer;
  v_next_member uuid;
BEGIN
  -- Only process if leaving member was an admin
  IF OLD.role = 'admin' THEN
    -- Count remaining admins
    SELECT COUNT(*) INTO v_remaining_admins
    FROM mutual_goal_members
    WHERE mutual_goal_id = OLD.mutual_goal_id
    AND role = 'admin'
    AND user_id != OLD.user_id;
    
    -- If no admins left, promote the oldest member
    IF v_remaining_admins = 0 THEN
      SELECT user_id INTO v_next_member
      FROM mutual_goal_members
      WHERE mutual_goal_id = OLD.mutual_goal_id
      AND user_id != OLD.user_id
      ORDER BY joined_at ASC
      LIMIT 1;
      
      IF v_next_member IS NOT NULL THEN
        UPDATE mutual_goal_members
        SET role = 'admin'
        WHERE mutual_goal_id = OLD.mutual_goal_id
        AND user_id = v_next_member;
      END IF;
    END IF;
  END IF;
  
  RETURN OLD;
END;
$$;

-- Create trigger for admin auto-promotion
DROP TRIGGER IF EXISTS auto_promote_admin ON public.mutual_goal_members;
CREATE TRIGGER auto_promote_admin
BEFORE DELETE ON public.mutual_goal_members
FOR EACH ROW
EXECUTE FUNCTION public.handle_admin_leave();

-- Update handle_new_user to set default timezone
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, timezone, theme_preference)
  VALUES (
    NEW.id, 
    COALESCE(NEW.raw_user_meta_data ->> 'name', 'User'),
    'Asia/Kolkata',
    'dark'
  );

  INSERT INTO public.streaks (user_id)
  VALUES (NEW.id);

  RETURN NEW;
END;
$$;
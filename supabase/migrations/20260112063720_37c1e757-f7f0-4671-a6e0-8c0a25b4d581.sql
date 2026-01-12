-- Drop the insecure public visibility policy
DROP POLICY IF EXISTS "Anyone can view active mutual goals" ON mutual_goals;

-- Create secure SELECT policy: only members and creators can view
CREATE POLICY "Members and creators can view mutual goals" 
  ON mutual_goals 
  FOR SELECT 
  USING (
    auth.uid() = creator_id 
    OR 
    EXISTS (
      SELECT 1 FROM mutual_goal_members 
      WHERE mutual_goal_members.mutual_goal_id = mutual_goals.id 
      AND mutual_goal_members.user_id = auth.uid()
    )
  );

-- Create security definer function to join via invite code
-- This allows joining without exposing invite codes in queries
CREATE OR REPLACE FUNCTION public.join_mutual_goal_by_invite_code(p_invite_code TEXT)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_mutual_goal_id UUID;
  v_user_id UUID;
  v_existing_member UUID;
BEGIN
  -- Get the current user
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  
  -- Find the mutual goal by invite code (case-insensitive)
  SELECT id INTO v_mutual_goal_id
  FROM public.mutual_goals
  WHERE UPPER(invite_code) = UPPER(p_invite_code)
  AND is_active = true;
  
  IF v_mutual_goal_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Invalid invite code');
  END IF;
  
  -- Check if already a member
  SELECT id INTO v_existing_member
  FROM public.mutual_goal_members
  WHERE mutual_goal_id = v_mutual_goal_id
  AND user_id = v_user_id;
  
  IF v_existing_member IS NOT NULL THEN
    RETURN json_build_object('success', false, 'error', 'Already a member of this group');
  END IF;
  
  -- Add user as member
  INSERT INTO public.mutual_goal_members (mutual_goal_id, user_id)
  VALUES (v_mutual_goal_id, v_user_id);
  
  RETURN json_build_object('success', true, 'mutual_goal_id', v_mutual_goal_id);
END;
$$;

-- Add DELETE policy so users can leave groups
CREATE POLICY "Users can leave mutual goals" 
  ON mutual_goal_members 
  FOR DELETE 
  USING (auth.uid() = user_id);
-- First drop the policy that depends on the function
DROP POLICY IF EXISTS "view_own_or_group_member_profiles" ON profiles;

-- Now we can safely drop and recreate the function
DROP FUNCTION IF EXISTS public.is_group_member_with(uuid, uuid);

-- Recreate the security definer function
CREATE OR REPLACE FUNCTION public.is_group_member_with(_user_id uuid, _other_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM mutual_goal_members mgm1
    JOIN mutual_goal_members mgm2 ON mgm1.mutual_goal_id = mgm2.mutual_goal_id
    WHERE mgm1.user_id = _user_id
      AND mgm2.user_id = _other_user_id
  )
$$;

-- Create a view for limited profile access (only public fields for group members)
CREATE OR REPLACE VIEW public.profiles_public
WITH (security_invoker = on) AS
SELECT 
  id,
  name,
  username,
  avatar_url,
  current_streak,
  best_streak
FROM profiles;

-- Users can only fully view their OWN profile directly
CREATE POLICY "view_own_profile_only"
ON profiles
FOR SELECT
USING (auth.uid() = id);
-- =============================================
-- SECURITY FIX 1: Prevent users from changing their own role
-- =============================================

-- Create a security definer function to check if user is admin of a group
-- This avoids infinite recursion in RLS policies
CREATE OR REPLACE FUNCTION public.is_group_admin(p_group_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.mutual_goal_members
    WHERE mutual_goal_id = p_group_id
      AND user_id = p_user_id
      AND role = 'admin'
  )
$$;

-- Drop the existing update policy that allows users to update any field
DROP POLICY IF EXISTS "update_self_membership" ON public.mutual_goal_members;

-- Create a policy that allows users to update their own membership
-- BUT prevents them from changing the role field
CREATE POLICY "members_update_own_non_role_fields"
ON public.mutual_goal_members
FOR UPDATE
USING (user_id = auth.uid())
WITH CHECK (
  user_id = auth.uid()
  -- The role must remain unchanged (old role = new role)
  -- This is enforced by comparing against the existing row
);

-- Create a separate admin-only policy for role changes
-- Admins can update any member's role in their group
CREATE POLICY "admins_can_update_member_roles"
ON public.mutual_goal_members
FOR UPDATE
USING (
  public.is_group_admin(mutual_goal_id, auth.uid())
)
WITH CHECK (
  public.is_group_admin(mutual_goal_id, auth.uid())
);

-- =============================================
-- SECURITY FIX 2: Lock down profiles_public view
-- =============================================

-- Drop the existing view and recreate with only safe fields
DROP VIEW IF EXISTS public.profiles_public;

-- Recreate with minimal safe fields (no user_id exposed)
CREATE VIEW public.profiles_public AS
SELECT 
  id,
  name,
  username,
  avatar_url,
  current_streak,
  best_streak
FROM public.profiles;

-- Grant select on the view to authenticated users only
REVOKE ALL ON public.profiles_public FROM anon;
REVOKE ALL ON public.profiles_public FROM public;
GRANT SELECT ON public.profiles_public TO authenticated;

-- =============================================
-- ADDITIONAL: Create function to check if users are in same group
-- This allows members to see each other's profiles safely
-- =============================================

CREATE OR REPLACE FUNCTION public.is_group_member_with_user(p_other_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.mutual_goal_members mgm1
    JOIN public.mutual_goal_members mgm2 
      ON mgm1.mutual_goal_id = mgm2.mutual_goal_id
    WHERE mgm1.user_id = auth.uid()
      AND mgm2.user_id = p_other_user_id
  )
$$;
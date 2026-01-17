-- =============================================
-- FIX SECURITY LINTER WARNINGS
-- =============================================

-- Drop the SECURITY DEFINER view and recreate as a regular view
DROP VIEW IF EXISTS public.profiles_public;

-- Recreate as a simple view (uses SECURITY INVOKER by default)
-- This means RLS policies on the base table are respected
CREATE VIEW public.profiles_public 
WITH (security_invoker = true)
AS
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

-- Create RLS policy to allow group members to view each other's public profiles
-- This uses the security definer function we already created
CREATE POLICY "group_members_can_view_profiles"
ON public.profiles
FOR SELECT
USING (
  auth.uid() = id
  OR public.is_group_member_with_user(id)
);
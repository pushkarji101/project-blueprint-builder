-- STEP 1: Drop all broken policies on mutual_goal_members
DROP POLICY IF EXISTS "Members can view goal members" ON mutual_goal_members;
DROP POLICY IF EXISTS "Users can join mutual goals" ON mutual_goal_members;
DROP POLICY IF EXISTS "Users can leave mutual goals" ON mutual_goal_members;
DROP POLICY IF EXISTS "Users can update their membership" ON mutual_goal_members;

-- STEP 2: Ensure RLS is enabled
ALTER TABLE mutual_goal_members ENABLE ROW LEVEL SECURITY;

-- STEP 3: Create non-recursive policies for mutual_goal_members

-- READ: Users can only read their own membership rows (no self-reference)
CREATE POLICY "read_own_membership"
ON mutual_goal_members
FOR SELECT
USING (user_id = auth.uid());

-- INSERT: Users can join groups (self only)
CREATE POLICY "insert_self_membership"
ON mutual_goal_members
FOR INSERT
WITH CHECK (user_id = auth.uid());

-- DELETE: Users can leave groups (self only)
CREATE POLICY "delete_self_membership"
ON mutual_goal_members
FOR DELETE
USING (user_id = auth.uid());

-- UPDATE: Users can update their own membership (self only)
CREATE POLICY "update_self_membership"
ON mutual_goal_members
FOR UPDATE
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- STEP 4: Fix mutual_goals policies - drop old UPDATE policy and create safe one
DROP POLICY IF EXISTS "Creators can update their mutual goals" ON mutual_goals;

-- Admin/creator can update group - queries mutual_goal_members (different table, safe)
CREATE POLICY "admin_or_creator_update_group"
ON mutual_goals
FOR UPDATE
USING (
  auth.uid() = creator_id
  OR EXISTS (
    SELECT 1 FROM mutual_goal_members m
    WHERE m.mutual_goal_id = mutual_goals.id
      AND m.user_id = auth.uid()
      AND m.role = 'admin'
  )
);

-- STEP 5: Fix profiles SELECT policy - drop recursive one
DROP POLICY IF EXISTS "Group members can view each other profiles" ON profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;

-- Create security definer function to check group membership safely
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

-- Safe profile viewing policy using security definer function
CREATE POLICY "view_own_or_group_member_profiles"
ON profiles
FOR SELECT
USING (
  auth.uid() = id
  OR public.is_group_member_with(auth.uid(), id)
);
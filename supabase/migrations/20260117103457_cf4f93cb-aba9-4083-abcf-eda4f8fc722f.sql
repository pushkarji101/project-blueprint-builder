-- Update get_group_rankings to use profiles_public view instead of profiles directly
CREATE OR REPLACE FUNCTION public.get_group_rankings(p_group_id uuid)
 RETURNS TABLE(rank bigint, user_id uuid, username text, display_name text, avatar_url text, current_streak integer, longest_streak integer, total_completed bigint, today_status text, completion_rate numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    JOIN profiles_public p ON p.id = mgm.user_id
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
$function$;
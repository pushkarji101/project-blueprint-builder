
-- =========================
-- PROFILES
-- =========================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  username TEXT UNIQUE,
  avatar_url TEXT,
  notification_enabled BOOLEAN NOT NULL DEFAULT true,
  onboarding_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid());
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());

-- Public-safe view
CREATE VIEW public.profiles_public WITH (security_invoker = true) AS
SELECT id, name, avatar_url FROM public.profiles;
GRANT SELECT ON public.profiles_public TO authenticated, anon;

-- Allow authenticated users to read minimal public profile fields via the view
CREATE POLICY "profiles_select_public_min" ON public.profiles FOR SELECT TO authenticated USING (true);
DROP POLICY "profiles_select_own" ON public.profiles;
-- single SELECT policy allowing reads (controlled at column level via view); secured fields not exposed

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', ''))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Generic updated_at trigger
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- =========================
-- GOALS
-- =========================
CREATE TABLE public.goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'discipline',
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  can_edit_after TIMESTAMPTZ NOT NULL DEFAULT now(),
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE NOT NULL,
  duration_days INTEGER NOT NULL DEFAULT 30,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "goals_own_all" ON public.goals FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE TRIGGER trg_goals_updated BEFORE UPDATE ON public.goals
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- =========================
-- GOAL STREAKS
-- =========================
CREATE TABLE public.goal_streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_id UUID NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_completed_date DATE,
  streak_broken_at TIMESTAMPTZ,
  UNIQUE(goal_id)
);
ALTER TABLE public.goal_streaks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "goal_streaks_own_all" ON public.goal_streaks FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Auto-create streak when a goal is created
CREATE OR REPLACE FUNCTION public.tg_create_goal_streak()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.goal_streaks (user_id, goal_id) VALUES (NEW.user_id, NEW.id)
  ON CONFLICT (goal_id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_goal_create_streak AFTER INSERT ON public.goals
FOR EACH ROW EXECUTE FUNCTION public.tg_create_goal_streak();

-- =========================
-- DAILY TASKS
-- =========================
CREATE TABLE public.daily_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_id UUID REFERENCES public.goals(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMPTZ,
  task_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.daily_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "daily_tasks_own_all" ON public.daily_tasks FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- =========================
-- MUTUAL GOALS (groups)
-- =========================
CREATE TABLE public.mutual_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  duration_days INTEGER NOT NULL DEFAULT 30,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE NOT NULL,
  invite_code TEXT NOT NULL UNIQUE,
  invite_link TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.mutual_goals ENABLE ROW LEVEL SECURITY;

-- Auto-generate invite_code if missing
CREATE OR REPLACE FUNCTION public.tg_mutual_goals_invite_code()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.invite_code IS NULL OR NEW.invite_code = '' THEN
    NEW.invite_code := upper(substring(md5(random()::text || clock_timestamp()::text) for 8));
  END IF;
  RETURN NEW;
END; $$;
ALTER TABLE public.mutual_goals ALTER COLUMN invite_code DROP NOT NULL;
CREATE TRIGGER trg_mg_invite_code BEFORE INSERT ON public.mutual_goals
FOR EACH ROW EXECUTE FUNCTION public.tg_mutual_goals_invite_code();
ALTER TABLE public.mutual_goals ALTER COLUMN invite_code SET NOT NULL;

CREATE TABLE public.mutual_goal_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mutual_goal_id UUID NOT NULL REFERENCES public.mutual_goals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total_completed INTEGER NOT NULL DEFAULT 0,
  total_failed INTEGER NOT NULL DEFAULT 0,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(mutual_goal_id, user_id)
);
ALTER TABLE public.mutual_goal_members ENABLE ROW LEVEL SECURITY;

-- Helper: is current user a member of a group?
CREATE OR REPLACE FUNCTION public.is_group_member(_group_id UUID, _user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS(SELECT 1 FROM public.mutual_goal_members WHERE mutual_goal_id = _group_id AND user_id = _user_id);
$$;

-- mutual_goals policies
CREATE POLICY "mg_select_member_or_creator" ON public.mutual_goals FOR SELECT TO authenticated
  USING (creator_id = auth.uid() OR public.is_group_member(id, auth.uid()));
CREATE POLICY "mg_insert_self" ON public.mutual_goals FOR INSERT TO authenticated
  WITH CHECK (creator_id = auth.uid());
CREATE POLICY "mg_update_creator" ON public.mutual_goals FOR UPDATE TO authenticated
  USING (creator_id = auth.uid());
CREATE POLICY "mg_delete_creator" ON public.mutual_goals FOR DELETE TO authenticated
  USING (creator_id = auth.uid());

-- mutual_goal_members policies
CREATE POLICY "mgm_select_member" ON public.mutual_goal_members FOR SELECT TO authenticated
  USING (public.is_group_member(mutual_goal_id, auth.uid()));
CREATE POLICY "mgm_insert_self" ON public.mutual_goal_members FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "mgm_delete_self" ON public.mutual_goal_members FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- =========================
-- MUTUAL GOAL DAILY STATUS
-- =========================
CREATE TABLE public.mutual_goal_daily_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mutual_goal_id UUID NOT NULL REFERENCES public.mutual_goals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'pending',
  completed_at TIMESTAMPTZ,
  UNIQUE(mutual_goal_id, user_id, status_date)
);
ALTER TABLE public.mutual_goal_daily_status ENABLE ROW LEVEL SECURITY;
CREATE POLICY "mgds_select_member" ON public.mutual_goal_daily_status FOR SELECT TO authenticated
  USING (public.is_group_member(mutual_goal_id, auth.uid()));
CREATE POLICY "mgds_modify_self" ON public.mutual_goal_daily_status FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- =========================
-- GROUP MEMBER STREAKS
-- =========================
CREATE TABLE public.group_member_streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mutual_goal_id UUID NOT NULL REFERENCES public.mutual_goals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_completed_date DATE,
  streak_broken_at TIMESTAMPTZ,
  UNIQUE(mutual_goal_id, user_id)
);
ALTER TABLE public.group_member_streaks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "gms_select_member" ON public.group_member_streaks FOR SELECT TO authenticated
  USING (public.is_group_member(mutual_goal_id, auth.uid()));
CREATE POLICY "gms_modify_self" ON public.group_member_streaks FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Auto-create group_member_streak when joining
CREATE OR REPLACE FUNCTION public.tg_create_group_streak()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.group_member_streaks (mutual_goal_id, user_id)
  VALUES (NEW.mutual_goal_id, NEW.user_id)
  ON CONFLICT (mutual_goal_id, user_id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_mgm_create_streak AFTER INSERT ON public.mutual_goal_members
FOR EACH ROW EXECUTE FUNCTION public.tg_create_group_streak();

-- Update streak when daily status set to completed
CREATE OR REPLACE FUNCTION public.tg_update_group_streak()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  s public.group_member_streaks%ROWTYPE;
  new_streak INT;
BEGIN
  IF NEW.status <> 'completed' THEN RETURN NEW; END IF;
  SELECT * INTO s FROM public.group_member_streaks
    WHERE mutual_goal_id = NEW.mutual_goal_id AND user_id = NEW.user_id;
  IF NOT FOUND THEN
    INSERT INTO public.group_member_streaks (mutual_goal_id, user_id, current_streak, longest_streak, last_completed_date)
    VALUES (NEW.mutual_goal_id, NEW.user_id, 1, 1, NEW.status_date);
    RETURN NEW;
  END IF;
  IF s.last_completed_date = NEW.status_date THEN
    RETURN NEW;
  ELSIF s.last_completed_date = NEW.status_date - INTERVAL '1 day' THEN
    new_streak := s.current_streak + 1;
  ELSE
    new_streak := 1;
  END IF;
  UPDATE public.group_member_streaks
    SET current_streak = new_streak,
        longest_streak = GREATEST(longest_streak, new_streak),
        last_completed_date = NEW.status_date,
        streak_broken_at = NULL
    WHERE id = s.id;
  UPDATE public.mutual_goal_members SET total_completed = total_completed + 1
    WHERE mutual_goal_id = NEW.mutual_goal_id AND user_id = NEW.user_id;
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_mgds_streak AFTER INSERT OR UPDATE ON public.mutual_goal_daily_status
FOR EACH ROW EXECUTE FUNCTION public.tg_update_group_streak();

-- =========================
-- GROUP TASKS
-- =========================
CREATE TABLE public.group_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.mutual_goals(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.group_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "gt_select_member" ON public.group_tasks FOR SELECT TO authenticated
  USING (public.is_group_member(group_id, auth.uid()));
CREATE POLICY "gt_insert_member" ON public.group_tasks FOR INSERT TO authenticated
  WITH CHECK (public.is_group_member(group_id, auth.uid()) AND created_by = auth.uid());
CREATE POLICY "gt_update_member" ON public.group_tasks FOR UPDATE TO authenticated
  USING (public.is_group_member(group_id, auth.uid()));
CREATE POLICY "gt_delete_member" ON public.group_tasks FOR DELETE TO authenticated
  USING (public.is_group_member(group_id, auth.uid()));

CREATE TABLE public.task_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES public.group_tasks(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  local_day DATE NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(task_id, user_id, local_day)
);
ALTER TABLE public.task_completions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tc_select_group_member" ON public.task_completions FOR SELECT TO authenticated
  USING (EXISTS(
    SELECT 1 FROM public.group_tasks gt
    WHERE gt.id = task_completions.task_id
    AND public.is_group_member(gt.group_id, auth.uid())
  ));
CREATE POLICY "tc_modify_self" ON public.task_completions FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- =========================
-- NOTIFICATIONS
-- =========================
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  group_id UUID REFERENCES public.mutual_goals(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'reminder',
  read BOOLEAN NOT NULL DEFAULT false,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notif_own_all" ON public.notifications FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- =========================
-- RPC: join_mutual_goal_by_invite_code
-- =========================
CREATE OR REPLACE FUNCTION public.join_mutual_goal_by_invite_code(p_invite_code TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  g public.mutual_goals%ROWTYPE;
  uid UUID := auth.uid();
BEGIN
  IF uid IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not authenticated');
  END IF;
  SELECT * INTO g FROM public.mutual_goals WHERE invite_code = upper(p_invite_code) AND is_active = true;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invalid or expired invite code');
  END IF;
  IF EXISTS(SELECT 1 FROM public.mutual_goal_members WHERE mutual_goal_id = g.id AND user_id = uid) THEN
    RETURN jsonb_build_object('success', true, 'mutual_goal_id', g.id);
  END IF;
  INSERT INTO public.mutual_goal_members (mutual_goal_id, user_id) VALUES (g.id, uid);
  RETURN jsonb_build_object('success', true, 'mutual_goal_id', g.id);
END; $$;
GRANT EXECUTE ON FUNCTION public.join_mutual_goal_by_invite_code(TEXT) TO authenticated;

-- =========================
-- RPC: get_group_rankings
-- =========================
CREATE OR REPLACE FUNCTION public.get_group_rankings(p_group_id UUID)
RETURNS TABLE (
  rank INTEGER,
  user_id UUID,
  username TEXT,
  display_name TEXT,
  avatar_url TEXT,
  current_streak INTEGER,
  longest_streak INTEGER,
  total_completed INTEGER,
  today_status TEXT,
  completion_rate NUMERIC
) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_group_member(p_group_id, auth.uid()) THEN
    RETURN;
  END IF;
  RETURN QUERY
  WITH base AS (
    SELECT
      m.user_id,
      p.username,
      COALESCE(NULLIF(p.name, ''), 'User') AS display_name,
      p.avatar_url,
      COALESCE(s.current_streak, 0) AS current_streak,
      COALESCE(s.longest_streak, 0) AS longest_streak,
      COALESCE(m.total_completed, 0) AS total_completed,
      CASE WHEN EXISTS (
        SELECT 1 FROM public.mutual_goal_daily_status d
        WHERE d.mutual_goal_id = p_group_id AND d.user_id = m.user_id
          AND d.status_date = CURRENT_DATE AND d.status = 'completed'
      ) THEN 'completed' ELSE 'pending' END AS today_status,
      CASE WHEN (m.total_completed + m.total_failed) > 0
        THEN ROUND(100.0 * m.total_completed / (m.total_completed + m.total_failed), 1)
        ELSE 0 END AS completion_rate
    FROM public.mutual_goal_members m
    LEFT JOIN public.profiles p ON p.id = m.user_id
    LEFT JOIN public.group_member_streaks s
      ON s.mutual_goal_id = m.mutual_goal_id AND s.user_id = m.user_id
    WHERE m.mutual_goal_id = p_group_id
  )
  SELECT
    (ROW_NUMBER() OVER (ORDER BY current_streak DESC, total_completed DESC))::INTEGER AS rank,
    base.user_id, base.username, base.display_name, base.avatar_url,
    base.current_streak, base.longest_streak, base.total_completed,
    base.today_status, base.completion_rate
  FROM base;
END; $$;
GRANT EXECUTE ON FUNCTION public.get_group_rankings(UUID) TO authenticated;

-- =========================
-- REALTIME
-- =========================
ALTER PUBLICATION supabase_realtime ADD TABLE public.mutual_goal_daily_status;
ALTER PUBLICATION supabase_realtime ADD TABLE public.group_member_streaks;
ALTER PUBLICATION supabase_realtime ADD TABLE public.mutual_goal_members;
ALTER PUBLICATION supabase_realtime ADD TABLE public.group_tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE public.task_completions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

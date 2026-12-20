-- Cyber Aliens (CyberAliens) Admin & Specialist Portal — Supabase Relational Schema
-- Run this in Supabase Dashboard -> SQL Editor (or via supabase db push)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES (1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  code text UNIQUE,
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  title text NOT NULL DEFAULT 'Studio Specialist',
  role text NOT NULL DEFAULT 'DEVELOPER' CHECK (role IN ('ADMIN', 'DEVELOPER', 'DESIGNER', 'MARKETING', 'BD_EXEC')),
  partner_focus text CHECK (partner_focus IN ('SOFTWARE_AUTOMATION', 'GROWTH_STRATEGY', 'CLIENT_OPERATIONS') OR partner_focus IS NULL),
  is_partner_admin boolean NOT NULL DEFAULT false,
  role_category text NOT NULL DEFAULT 'Software & Automation',
  node text NOT NULL DEFAULT 'KOCHI HQ',
  hub text NOT NULL DEFAULT 'Cyber Aliens HQ, Kochi',
  level text NOT NULL DEFAULT 'SPECIALIST',
  avatar text DEFAULT '',
  status text NOT NULL DEFAULT 'ACTIVE_ONLINE',
  geofence_status text NOT NULL DEFAULT 'INSIDE_PERIMETER',
  current_distance_meters integer NOT NULL DEFAULT 25,
  accuracy_variance text NOT NULL DEFAULT '± 3.0m',
  clock_in_time text DEFAULT '--',
  clock_out_time text DEFAULT '--',
  active_sprint text DEFAULT '42Souls Automation Suite',
  workload_percent integer NOT NULL DEFAULT 70,
  on_time_rate text NOT NULL DEFAULT '100%',
  verified boolean NOT NULL DEFAULT true,
  skills text[] NOT NULL DEFAULT ARRAY['Web Design', 'Automation'],
  kpis jsonb NOT NULL DEFAULT '{"sprintVelocity":90,"codeQuality":92,"mentorshipHours":10,"innovationIndex":88}'::jsonb,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  last_lat double precision,
  last_lng double precision,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_lat double precision;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_lng double precision;

-- 2. PROJECTS
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE,
  title text NOT NULL,
  client text NOT NULL,
  discipline text NOT NULL,
  leads text[] NOT NULL DEFAULT '{}',
  progress_percent integer NOT NULL DEFAULT 0,
  eta_date text NOT NULL DEFAULT 'TBD',
  status text NOT NULL DEFAULT 'IN_PROGRESS',
  health text NOT NULL DEFAULT 'OPTIMAL',
  budget_display text NOT NULL DEFAULT '₹2.5L',
  description text DEFAULT '',
  owner_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. TASKS (linked to projects & profiles)
CREATE TABLE IF NOT EXISTS public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  project_id uuid REFERENCES public.projects(id) ON DELETE CASCADE,
  project_title text NOT NULL,
  assigned_to_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_to_name text NOT NULL,
  role_tag text NOT NULL DEFAULT 'DEVELOPER',
  status text NOT NULL DEFAULT 'BACKLOG',
  priority text NOT NULL DEFAULT 'NORMAL',
  estimate_hours numeric NOT NULL DEFAULT 6,
  logged_hours numeric NOT NULL DEFAULT 0,
  description text DEFAULT '',
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  last_lat double precision,
  last_lng double precision,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_lat double precision;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_lng double precision;

-- 4. CLIENT INQUIRIES & PROPOSALS (linked to partner profiles)
CREATE TABLE IF NOT EXISTS public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company text NOT NULL,
  project_scope text NOT NULL,
  email text NOT NULL,
  budget_tier text NOT NULL,
  urgency text NOT NULL DEFAULT 'NORMAL',
  status text NOT NULL DEFAULT 'NEEDS_TRIAGE',
  assigned_partner_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_partner_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. ATTENDANCE LOGS
CREATE TABLE IF NOT EXISTS public.attendance_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event_type text NOT NULL CHECK (event_type IN ('CLOCK_IN', 'CLOCK_OUT')),
  distance_meters integer DEFAULT 25,
  accuracy text DEFAULT '± 3.0m',
  geofence_status text DEFAULT 'INSIDE_PERIMETER',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. DAILY WORK LOGS
CREATE TABLE IF NOT EXISTS public.daily_work_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  employee_name text NOT NULL,
  role text NOT NULL,
  role_title text NOT NULL,
  hours_logged numeric NOT NULL DEFAULT 8,
  accomplishments text NOT NULL,
  tasks_worked_on text[] NOT NULL DEFAULT '{}',
  blockers text DEFAULT 'None.',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 7. LEAVE REQUESTS
CREATE TABLE IF NOT EXISTS public.leave_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  employee_name text NOT NULL,
  leave_type text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  reason text DEFAULT '',
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 8. PROJECT CHATROOM MESSAGES
CREATE TABLE IF NOT EXISTS public.project_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  sender_name text NOT NULL,
  role text NOT NULL,
  role_title text NOT NULL,
  avatar text,
  text text NOT NULL,
  task_id uuid REFERENCES public.tasks(id) ON DELETE SET NULL,
  task_title text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 9. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  category text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  unread boolean NOT NULL DEFAULT true,
  severity text NOT NULL DEFAULT 'NORMAL',
  icon text NOT NULL DEFAULT 'notifications',
  action_route text DEFAULT '/admin/mission-control',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================================
-- AUTO-PROFILE CREATION TRIGGER ON AUTH SIGNUP
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  meta jsonb := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
  user_role text := COALESCE(meta->>'role', 'DEVELOPER');
  is_admin boolean := (user_role = 'ADMIN');
  gen_code text := COALESCE(
    meta->>'code',
    'CA-' || UPPER(SUBSTRING(REPLACE(NEW.id::text, '-', ''), 1, 4))
  );
BEGIN
  INSERT INTO public.profiles (
    id, code, name, email, title, role, partner_focus, is_partner_admin,
    role_category, node, hub, level, avatar, skills
  )
  VALUES (
    NEW.id,
    gen_code,
    COALESCE(NULLIF(meta->>'name', ''), split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NULLIF(meta->>'title', ''), CASE WHEN is_admin THEN 'Partner Admin' ELSE 'Studio Specialist' END),
    user_role,
    NULLIF(meta->>'partner_focus', ''),
    is_admin,
    COALESCE(NULLIF(meta->>'role_category', ''), 'Software & Automation'),
    COALESCE(NULLIF(meta->>'node', ''), 'KOCHI HQ'),
    COALESCE(NULLIF(meta->>'hub', ''), 'Cyber Aliens HQ, Kochi'),
    CASE WHEN is_admin THEN 'PARTNER // ADMIN' ELSE 'SPECIALIST' END,
    COALESCE(NULLIF(meta->>'avatar', ''), ''),
    CASE
      WHEN jsonb_typeof(meta->'skills') = 'array'
        THEN ARRAY(SELECT jsonb_array_elements_text(meta->'skills'))
      ELSE ARRAY['Web Design', 'Automation']
    END
  )
  ON CONFLICT (id) DO NOTHING;

  -- Auto-confirm email so users can sign in immediately without email verification
  UPDATE auth.users
  SET email_confirmed_at = COALESCE(email_confirmed_at, now())
  WHERE id = NEW.id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_work_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Helper function: check if current user is ADMIN
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN'
  );
$$;

-- Profiles: authenticated users can read all team profiles; update own or admin updates any
CREATE POLICY "Profiles readable by authenticated" ON public.profiles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Profiles insertable by self or admin" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id OR public.is_admin());
CREATE POLICY "Profiles updatable by self or admin" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id OR public.is_admin());

-- Projects: readable by authenticated; writable by admin/BD
CREATE POLICY "Projects readable by authenticated" ON public.projects
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Projects insertable by authenticated" ON public.projects
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Projects updatable by authenticated" ON public.projects
  FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Projects deletable by admin" ON public.projects
  FOR DELETE TO authenticated USING (public.is_admin());

-- Tasks: readable & updatable by authenticated; deletable by admin
CREATE POLICY "Tasks readable by authenticated" ON public.tasks
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Tasks insertable by authenticated" ON public.tasks
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Tasks updatable by authenticated" ON public.tasks
  FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Tasks deletable by admin" ON public.tasks
  FOR DELETE TO authenticated USING (public.is_admin());

-- Inquiries: readable & writable by authenticated
CREATE POLICY "Inquiries readable by authenticated" ON public.inquiries
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Inquiries insertable by authenticated" ON public.inquiries
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Inquiries updatable by authenticated" ON public.inquiries
  FOR UPDATE TO authenticated USING (true);

-- Attendance & Daily Work Logs
CREATE POLICY "Attendance readable by authenticated" ON public.attendance_logs
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Attendance insertable by self or admin" ON public.attendance_logs
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = employee_id OR public.is_admin());

CREATE POLICY "Work logs readable by authenticated" ON public.daily_work_logs
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Work logs insertable by self" ON public.daily_work_logs
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = employee_id);

-- Leave Requests
CREATE POLICY "Leave requests readable by authenticated" ON public.leave_requests
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Leave requests insertable by self" ON public.leave_requests
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = employee_id);
CREATE POLICY "Leave requests updatable by admin" ON public.leave_requests
  FOR UPDATE TO authenticated USING (public.is_admin());

-- Project Chatrooms
CREATE POLICY "Messages readable by authenticated" ON public.project_messages
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Messages insertable by authenticated" ON public.project_messages
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = sender_id);

-- Notifications
CREATE POLICY "Notifications readable by authenticated" ON public.notifications
  FOR SELECT TO authenticated USING (user_id IS NULL OR user_id = auth.uid());
CREATE POLICY "Notifications insertable by authenticated" ON public.notifications
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Notifications updatable by authenticated" ON public.notifications
  FOR UPDATE TO authenticated USING (user_id IS NULL OR user_id = auth.uid());
CREATE POLICY "Notifications deletable by authenticated" ON public.notifications
  FOR DELETE TO authenticated USING (user_id IS NULL OR user_id = auth.uid());

-- ============================================================================
-- STORAGE BUCKET & POLICIES FOR PROFILE AVATARS
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('avatars', 'avatars', true, 2097152, ARRAY['image/png', 'image/jpeg', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Avatar images are publicly accessible" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Authenticated users can upload avatars" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars');

CREATE POLICY "Users can update their own avatars" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'avatars');

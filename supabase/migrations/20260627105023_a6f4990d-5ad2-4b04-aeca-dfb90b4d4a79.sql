-- Plans system
CREATE TYPE public.user_plan AS ENUM ('free', 'pro', 'plus');

ALTER TABLE public.profiles
  ADD COLUMN plan public.user_plan NOT NULL DEFAULT 'free',
  ADD COLUMN plan_expires_at timestamptz;

-- Admin can update any profile's plan
CREATE POLICY "Admins update any profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Helper to read effective plan (handles expiry)
CREATE OR REPLACE FUNCTION public.current_plan(_user_id uuid)
RETURNS public.user_plan
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT CASE
    WHEN p.plan = 'free' THEN 'free'::public.user_plan
    WHEN p.plan_expires_at IS NULL OR p.plan_expires_at > now() THEN p.plan
    ELSE 'free'::public.user_plan
  END
  FROM public.profiles p WHERE p.id = _user_id
$$;
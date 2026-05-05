-- ────────────────────────────────────────────────
-- users
-- ────────────────────────────────────────────────
CREATE TYPE public.user_role      AS ENUM ('student', 'parent');
CREATE TYPE public.transport_mode AS ENUM ('car', 'bus', 'walking', 'other');

CREATE TABLE public.users (
  id                   uuid         PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email                text         NOT NULL UNIQUE,
  role                 public.user_role NOT NULL,
  full_name            text,
  grade                int          CHECK (grade BETWEEN 1 AND 13),
  phone                text,
  address_text         text,
  address_lat          numeric(10,7),
  address_lng          numeric(10,7),
  building_name        text,
  flat_number          text,
  transport_default    public.transport_mode,
  display_number       int          UNIQUE,
  onboarding_complete  boolean      NOT NULL DEFAULT false,
  created_at           timestamptz  NOT NULL DEFAULT now()
);

-- Auto-assign a sequential display_number on insert
CREATE SEQUENCE public.users_display_number_seq START 1;

CREATE OR REPLACE FUNCTION public.assign_display_number()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.display_number IS NULL THEN
    NEW.display_number := nextval('public.users_display_number_seq');
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_assign_display_number
  BEFORE INSERT ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.assign_display_number();

-- ────────────────────────────────────────────────
-- RLS: Phase 0 — only what auth needs to work
-- ────────────────────────────────────────────────
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Any authenticated user can read any other user's row
-- (contact-gating via separate contact_requests table is added in Phase 1)
CREATE POLICY "users: authenticated can read public fields"
  ON public.users FOR SELECT
  TO authenticated
  USING (true);

-- Users can only update their own row
CREATE POLICY "users: self update"
  ON public.users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- INSERT is via service role from API routes only — no client-side inserts

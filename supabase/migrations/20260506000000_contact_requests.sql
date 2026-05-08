-- ────────────────────────────────────────────────
-- contact_requests — Phase 1 contact gating
-- ────────────────────────────────────────────────
CREATE TYPE public.contact_status AS ENUM ('pending', 'accepted', 'rejected');

CREATE TABLE public.contact_requests (
  id            uuid            PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id  uuid            NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  target_id     uuid            NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status        public.contact_status NOT NULL DEFAULT 'pending',
  created_at    timestamptz     NOT NULL DEFAULT now(),
  responded_at  timestamptz,
  UNIQUE (requester_id, target_id)
);

-- ────────────────────────────────────────────────
-- RLS for contact_requests
-- ────────────────────────────────────────────────
ALTER TABLE public.contact_requests ENABLE ROW LEVEL SECURITY;

-- Users can see requests they sent or received
CREATE POLICY "contact_requests: own requests"
  ON public.contact_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = target_id);

-- Users can insert requests (only as themselves)
CREATE POLICY "contact_requests: insert own"
  ON public.contact_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = requester_id);

-- Target user can update status (accept/reject)
CREATE POLICY "contact_requests: target can respond"
  ON public.contact_requests FOR UPDATE
  TO authenticated
  USING (auth.uid() = target_id)
  WITH CHECK (auth.uid() = target_id);

-- Also allow users to INSERT their own row in users table (for onboarding)
CREATE POLICY "users: self insert"
  ON public.users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

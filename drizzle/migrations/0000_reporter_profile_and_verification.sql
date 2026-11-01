ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS address text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS verified_at timestamptz;

ALTER TABLE public.complaints ADD COLUMN IF NOT EXISTS reporter_name text;
ALTER TABLE public.complaints ADD COLUMN IF NOT EXISTS reporter_phone text;
ALTER TABLE public.complaints ADD COLUMN IF NOT EXISTS reporter_address text;

CREATE TABLE public.verification_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  email text NOT NULL,
  code_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.verification_codes TO authenticated;
GRANT ALL ON public.verification_codes TO service_role;

ALTER TABLE public.verification_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own verification codes"
  ON public.verification_codes
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

COMMENT ON COLUMN public.complaints.reporter_name IS 'Snapshot of reporter profile name at report time';
COMMENT ON COLUMN public.complaints.reporter_phone IS 'Snapshot of reporter profile phone at report time';
COMMENT ON COLUMN public.complaints.reporter_address IS 'Snapshot of reporter profile address at report time';
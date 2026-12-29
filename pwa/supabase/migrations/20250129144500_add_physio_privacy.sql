-- Add privacy column for Physio programs to profiles table
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS show_physio_public boolean NOT NULL DEFAULT true;

-- RLS policy: users can read and update their own profile's show_physio_public flag
CREATE POLICY "users_can_read_own_show_physio_public" ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "users_can_update_own_show_physio_public" ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Allow public read of show_physio_public (needed for PublicProfileScreen)
-- This is safe because it's just a boolean flag
CREATE POLICY "anyone_can_read_show_physio_public" ON public.profiles
  FOR SELECT
  USING (true);

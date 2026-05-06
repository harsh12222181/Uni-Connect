-- 1. Add Aura to users
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS aura text DEFAULT '';

-- 2. Add Expiry Date and Visibility Tier to referrals
ALTER TABLE public.referrals ADD COLUMN IF NOT EXISTS expiry_date timestamptz DEFAULT NULL;
ALTER TABLE public.referrals ADD COLUMN IF NOT EXISTS visibility_tier text DEFAULT 'public' CHECK (visibility_tier IN ('close_circle', 'circle', 'public'));

-- 3. Add Circle Type, Status, and Message to connections (Mongoose migration)
ALTER TABLE public.connections ADD COLUMN IF NOT EXISTS circle_type text DEFAULT 'circle' CHECK (circle_type IN ('close_circle', 'circle'));
ALTER TABLE public.connections ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected'));
ALTER TABLE public.connections ADD COLUMN IF NOT EXISTS message text DEFAULT '';

-- Drop unique constraint that only allows 1 connection row, so we can track requests directionally (sender, receiver)
-- The unique constraint was unique(user_id, connected_user_id)
-- We will keep it but treat user_id as sender and connected_user_id as receiver
-- Actually let's rename them if needed, but for compatibility we'll use user_id = sender, connected_user_id = receiver.

-- 4. Institutional Verification Trigger
CREATE OR REPLACE FUNCTION public.check_lpu_email()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NEW.email NOT LIKE '%@lpu.in' THEN
    RAISE EXCEPTION 'Only @lpu.in email addresses are allowed';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_email_check ON auth.users;

CREATE TRIGGER on_auth_user_created_email_check
  BEFORE INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.check_lpu_email();

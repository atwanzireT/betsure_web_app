-- Simplify bet_slips for booking-code based slips.
-- Run this in Supabase SQL Editor after reviewing.
-- It backs up the current table first, clears old rows, then removes old fields.

CREATE TABLE IF NOT EXISTS public.bet_slips_backup_2026_06_15 AS
SELECT * FROM public.bet_slips;

-- Avoid deleting match_tips. Any existing tips linked to old bet slips are detached first.
UPDATE public.match_tips
SET bet_slip_id = NULL
WHERE bet_slip_id IS NOT NULL;

TRUNCATE TABLE public.bet_slips RESTART IDENTITY;

ALTER TABLE public.bet_slips
  ADD COLUMN IF NOT EXISTS booking_code varchar(100),
  ADD COLUMN IF NOT EXISTS betting_company varchar(100);

-- If your old column is still named total_odds, convert it to odds.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'bet_slips' AND column_name = 'total_odds'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'bet_slips' AND column_name = 'odds'
  ) THEN
    ALTER TABLE public.bet_slips RENAME COLUMN total_odds TO odds;
  END IF;
END $$;

ALTER TABLE public.bet_slips
  DROP COLUMN IF EXISTS title CASCADE,
  DROP COLUMN IF EXISTS category_id CASCADE,
  DROP COLUMN IF EXISTS analysis_by CASCADE,
  DROP COLUMN IF EXISTS created_by CASCADE;

ALTER TABLE public.bet_slips
  ALTER COLUMN booking_code SET NOT NULL,
  ALTER COLUMN betting_company SET NOT NULL,
  ALTER COLUMN odds SET NOT NULL,
  ALTER COLUMN odds SET DEFAULT 1.00,
  ALTER COLUMN is_paid SET DEFAULT true,
  ALTER COLUMN status SET DEFAULT 'pending',
  ALTER COLUMN slip_date SET DEFAULT CURRENT_DATE,
  ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE public.bet_slips
  DROP CONSTRAINT IF EXISTS bet_slips_status_check,
  DROP CONSTRAINT IF EXISTS bet_slips_company_check,
  ADD CONSTRAINT bet_slips_status_check CHECK (status IN ('pending', 'won', 'lost')),
  ADD CONSTRAINT bet_slips_company_check CHECK (betting_company IN (
    'Betika',
    'BetPawa',
    '1xBet',
    'MelBet',
    'PremierBet',
    'SportyBet',
    'Bet365',
    'Other'
  ));

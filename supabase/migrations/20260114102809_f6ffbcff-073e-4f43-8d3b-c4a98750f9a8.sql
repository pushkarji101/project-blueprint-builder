-- Add start_date and end_date columns to goals table
ALTER TABLE public.goals 
ADD COLUMN IF NOT EXISTS start_date date NOT NULL DEFAULT CURRENT_DATE,
ADD COLUMN IF NOT EXISTS end_date date NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '29 days')::date,
ADD COLUMN IF NOT EXISTS duration_days integer NOT NULL DEFAULT 30;

-- Update existing goals to have proper dates based on created_at
UPDATE public.goals 
SET 
  start_date = created_at::date,
  end_date = (created_at::date + INTERVAL '29 days')::date
WHERE start_date = CURRENT_DATE;
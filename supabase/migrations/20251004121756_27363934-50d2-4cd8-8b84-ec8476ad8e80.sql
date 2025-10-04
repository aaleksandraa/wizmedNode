-- Add slot duration and other service option to doktori table
ALTER TABLE public.doktori 
ADD COLUMN IF NOT EXISTS slot_trajanje_minuti integer DEFAULT 30 CHECK (slot_trajanje_minuti IN (15, 30, 45, 60)),
ADD COLUMN IF NOT EXISTS prihvata_ostalo boolean DEFAULT true;
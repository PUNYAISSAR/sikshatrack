-- Add facial recognition data column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN face_descriptor jsonb;

-- Add comment to explain the column
COMMENT ON COLUMN public.profiles.face_descriptor IS 'Stores facial recognition descriptor data as JSON for attendance verification';
-- Add new columns required for teacher-led student registration
ALTER TABLE profiles
ADD COLUMN roll_number TEXT,
ADD COLUMN class TEXT,
ADD COLUMN section TEXT,
ADD COLUMN parents_phone_number TEXT;

-- Remove the old phone column which is now replaced by parents_phone_number
ALTER TABLE profiles
DROP COLUMN phone;

-- Add constraints to the new columns if necessary (optional)
-- For example, you might want to ensure roll_number and class/section are unique together for a school.
-- ALTER TABLE profiles ADD CONSTRAINT unique_student_in_class UNIQUE (school_code, class, section, roll_number);

-- Add a policy to ensure only authenticated users can see profiles
-- (This might already exist, but it's good practice to confirm)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view profiles" 
ON profiles FOR SELECT 
TO authenticated 
USING (true);

-- Add a policy so teachers can only create students for their own school
-- Note: This requires a way to get the teacher's school_code from their session.
-- This will be handled in the Edge Function logic.
CREATE POLICY "Teachers can insert students for their own school" 
ON profiles FOR INSERT 
TO authenticated 
WITH CHECK (role = 'student' AND school_code = (SELECT school_code FROM profiles WHERE id = auth.uid()));

-- Add a policy so users can update their own profile
CREATE POLICY "Users can update their own profile" 
ON profiles FOR UPDATE 
TO authenticated 
USING (id = auth.uid());

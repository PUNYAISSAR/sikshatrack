
import { createClient } from '@supabase/supabase-js';

// WARNING: Never expose your service role key on the client side.
// This function should only be run in a secure server-side environment.
const applyMigration = async () => {
    const supabaseAdmin = createClient(
        process.env.VITE_SUPABASE_URL || '',
        process.env.SUPABASE_SERVICE_ROLE_KEY || '' // This key must be set in your environment variables
    );

    const migrationSQL = `
        ALTER TABLE profiles
        ADD COLUMN IF NOT EXISTS roll_number TEXT,
        ADD COLUMN IF NOT EXISTS class TEXT,
        ADD COLUMN IF NOT EXISTS section TEXT,
        ADD COLUMN IF NOT EXISTS parents_phone_number TEXT;

        -- Note: Dropping columns can be destructive. Ensure this is what you want.
        -- Consider commenting this out if you are unsure.
        -- ALTER TABLE profiles DROP COLUMN IF EXISTS phone;

        -- Re-enabling RLS is safe to run multiple times
        ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

        -- Drop existing policies before creating them to avoid errors on re-run
        DROP POLICY IF EXISTS "Authenticated users can view profiles" ON profiles;
        CREATE POLICY "Authenticated users can view profiles" 
        ON profiles FOR SELECT 
        TO authenticated 
        USING (true);

        DROP POLICY IF EXISTS "Teachers can insert students for their own school" ON profiles;
        -- The check for this policy will be done in the edge function, 
        -- as we can't reliably get the inserting user's school_code here.
        CREATE POLICY "Teachers can insert students for their own school" 
        ON profiles FOR INSERT 
        TO authenticated 
        WITH CHECK (role = 'student');

        DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
        CREATE POLICY "Users can update their own profile" 
        ON profiles FOR UPDATE 
        TO authenticated 
        USING (id = auth.uid());
    `;

    const { error } = await supabaseAdmin.rpc('execute_sql', { sql: migrationSQL });

    if (error) {
        console.error('Error applying migration:', error);
        return { success: false, error };
    } else {
        console.log('Migration applied successfully.');
        return { success: true };
    }
};

// You would call this function from your backend startup or a manual trigger.
// applyMigration();

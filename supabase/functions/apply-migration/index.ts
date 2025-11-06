
import { createClient } from '@supabase/supabase-js'

// NOTE: This function is for a one-time migration and can be deleted after use.

// The SQL migration commands are embedded here for simplicity and to avoid file system access issues in the Edge Function environment.
const MIGRATION_SQL = `
  ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS roll_number TEXT,
  ADD COLUMN IF NOT EXISTS class TEXT,
  ADD COLUMN IF NOT EXISTS section TEXT,
  ADD COLUMN IF NOT EXISTS parents_phone_number TEXT;

  -- We will handle the column drop separately and carefully. For now, we are just adding columns.
  -- ALTER TABLE profiles DROP COLUMN IF EXISTS phone;

  ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

  DROP POLICY IF EXISTS "Authenticated users can view profiles" ON profiles;
  CREATE POLICY "Authenticated users can view profiles" 
  ON profiles FOR SELECT 
  TO authenticated 
  USING (true);

  DROP POLICY IF EXISTS "Teachers can insert students for their own school" ON profiles;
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

serve(async (req) => {
  try {
    // Create a Supabase client with the service role key
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Execute the raw SQL
    const { error } = await supabaseAdmin.rpc('execute_sql', { sql: MIGRATION_SQL });

    if (error) {
      console.error('Migration failed:', error);
      return new Response(JSON.stringify({ error: `Migration failed: ${error.message}` }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ message: 'Migration applied successfully!' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('An unexpected error occurred:', err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});

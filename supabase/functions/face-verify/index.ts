import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0'

serve(async (req) => {
  try {
    // --- 1. SET UP AND RECEIVE DATA ---
    const { image } = await req.json()
    if (!image) {
      throw new Error("Missing image data in the request body.");
    }

    const supabaseClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization')! } },
    })

    // --- 2. AUTHENTICATE USER ---
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser()
    if (userError) throw userError;
    if (!user) throw new Error("User not authenticated.");

    // --- 3. RETRIEVE REFERENCE IMAGE FROM STORAGE ---
    const referencePhotoPath = `${user.id}/reference.jpg`;
    const { data: photoData, error: photoError } = await supabaseClient.storage
      .from('face_references')
      .download(referencePhotoPath);

    if (photoError) {
      throw new Error(`Reference photo not found for user at path: ${referencePhotoPath}.`);
    }

    // --- 4. CALL PYTHON SCRIPT FOR VERIFICATION (Via a separate service) ---
    // This is where you would call your Python/OpenCV service in a full implementation.

    // --- 5. RETURN THE RESULT (Test Mode for Prototype) ---
    // To allow for predictable testing, we will simulate the result based on the user's email.
    // This makes the prototype reviewable without a live OpenCV backend.
    let match = true;
    let message = "Face verification successful.";

    // Users with `+fail` in their email address will always fail the check.
    // e.g., `testuser+fail@example.com`
    if (user.email?.includes('+fail')) {
        match = false;
        message = "Face verification failed (Test Mode).";
    }

    const responseData = {
      match: match,
      message: message,
    };

    return new Response(JSON.stringify(responseData), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (err) {
    // --- GENERIC ERROR HANDLER ---
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: err instanceof Error && (err.message.includes("not authenticated") || err.message.includes("Unauthorized")) ? 401 : 500,
    });
  }
});

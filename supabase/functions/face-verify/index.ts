import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0'
import { Buffer } from "https://deno.land/std@0.177.0/node/buffer.ts";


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

    // --- 4. CALL PYTHON SCRIPT FOR VERIFICATION ---
    const referenceImageBase64 = Buffer.from(await photoData.arrayBuffer()).toString('base64');
    
    const verificationResponse = await fetch('http://localhost:5000/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            reference_image: referenceImageBase64,
            new_image: image.split(',')[1] // remove the "data:image/jpeg;base64," part
        })
    });

    if (!verificationResponse.ok) {
        const errorBody = await verificationResponse.json();
        throw new Error(`Verification service failed: ${errorBody.error}`);
    }

    const responseData = await verificationResponse.json();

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
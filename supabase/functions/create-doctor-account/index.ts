import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { email, password, ime, prezime, specijalnost, telefon, klinika_id, opis } = await req.json()

    // Create Supabase client with service role key
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Create auth user with confirmed email
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Automatically confirm email
      user_metadata: {
        ime,
        prezime
      }
    })

    if (authError) {
      throw authError
    }

    // Create doctor profile
    const { data: doctorData, error: doctorError } = await supabaseAdmin
      .from('doktori')
      .insert({
        ime,
        prezime,
        email,
        telefon,
        specijalnost,
        klinika_id,
        opis,
        grad: 'Sarajevo', // Default value
        lokacija: 'Klinika'
      })
      .select()
      .single()

    if (doctorError) {
      // If doctor creation fails, delete the auth user
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      throw doctorError
    }

    // Update profile with doctor role (profile is auto-created by handle_new_user trigger)
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .update({
        ime,
        prezime,
        role: 'doctor'
      })
      .eq('user_id', authData.user.id)

    if (profileError) {
      // Cleanup on error
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      await supabaseAdmin.from('doktori').delete().eq('id', doctorData.id)
      throw profileError
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        doctor: doctorData,
        user: authData.user 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})
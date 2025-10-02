import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, password, naziv, telefon, grad, adresa, opis } = await req.json();

    console.log('Creating clinic account for:', email);

    // Create Supabase client with service role key
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // Create the user account
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        ime: naziv,
        prezime: ''
      }
    });

    if (authError) {
      console.error('Auth error:', authError);
      throw authError;
    }

    console.log('User created:', authData.user.id);

    // Create clinic record
    const { data: clinicData, error: clinicError } = await supabaseAdmin
      .from('klinike')
      .insert({
        naziv,
        email,
        telefon,
        grad,
        adresa,
        opis: opis || null,
        aktivan: true
      })
      .select()
      .single();

    if (clinicError) {
      console.error('Clinic creation error:', clinicError);
      // Cleanup: delete the user if clinic creation fails
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      throw clinicError;
    }

    console.log('Clinic created:', clinicData.id);

    // Update profile with admin role (clinics get admin role to manage their data)
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .update({ role: 'admin' })
      .eq('user_id', authData.user.id);

    if (profileError) {
      console.error('Profile update error:', profileError);
      // Cleanup: delete both user and clinic
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      await supabaseAdmin.from('klinike').delete().eq('id', clinicData.id);
      throw profileError;
    }

    console.log('Profile updated successfully');

    return new Response(
      JSON.stringify({
        success: true,
        clinic: clinicData,
        user: authData.user
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error creating clinic account:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});

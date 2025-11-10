import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts'

const ClinicSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(100),
  naziv: z.string().trim().min(1).max(200),
  telefon: z.string().regex(/^[\+]?[0-9\s\-\(\)]+$/).max(20),
  grad: z.string().trim().min(1).max(100),
  adresa: z.string().trim().min(1).max(200),
  opis: z.string().trim().max(1000).optional()
})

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
    // Verify admin authentication
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('Unauthorized: Missing authorization header')
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )

    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      throw new Error('Unauthorized: Invalid token')
    }

    // Verify admin role
    const { data: isAdmin, error: roleError } = await supabaseAdmin
      .rpc('is_admin', { _user_id: user.id })
    
    if (roleError || !isAdmin) {
      throw new Error('Forbidden: Admin access required')
    }

    // Validate input
    const body = await req.json()
    const validatedData = ClinicSchema.parse(body)
    const { email, password, naziv, telefon, grad, adresa, opis } = validatedData

    console.log(`Admin ${user.email} creating clinic account for ${email}`);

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

    // Assign admin role in user_roles table
    const { error: roleInsertError } = await supabaseAdmin
      .from('user_roles')
      .insert({
        user_id: authData.user.id,
        role: 'admin'
      });

    if (roleInsertError) {
      console.error('Role assignment error:', roleInsertError);
      // Cleanup: delete both user and clinic
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      await supabaseAdmin.from('klinike').delete().eq('id', clinicData.id);
      throw roleInsertError;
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

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { z } from 'https://deno.land/x/zod@v3.22.4/mod.ts'

const DoctorSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(100),
  ime: z.string().trim().min(1).max(100),
  prezime: z.string().trim().min(1).max(100),
  telefon: z.string().regex(/^[\+]?[0-9\s\-\(\)]+$/).max(20),
  grad: z.string().trim().min(1).max(100),
  lokacija: z.string().trim().min(1).max(200),
  specijalnost: z.string().trim().min(1).max(100),
  opis: z.string().trim().max(1000).optional()
})

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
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
    const validatedData = DoctorSchema.parse(body)
    const { email, password, ime, prezime, specijalnost, telefon, grad, lokacija, opis } = validatedData

    console.log(`Admin ${user.email} creating doctor account for ${email}`)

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
        grad,
        lokacija,
        opis: opis || null
      })
      .select()
      .single()

    if (doctorError) {
      // If doctor creation fails, delete the auth user
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      throw doctorError
    }

    // Assign doctor role in user_roles table
    const { error: roleAssignError } = await supabaseAdmin
      .from('user_roles')
      .insert({
        user_id: authData.user.id,
        role: 'doctor'
      })

    if (roleAssignError) {
      // Cleanup on error
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      await supabaseAdmin.from('doktori').delete().eq('id', doctorData.id)
      throw roleAssignError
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
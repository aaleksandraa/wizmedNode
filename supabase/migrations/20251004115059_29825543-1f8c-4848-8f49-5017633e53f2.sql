-- Create a SECURITY DEFINER function to safely read the current user's email from auth.users
create or replace function public.current_user_email()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select u.email::text
  from auth.users u
  where u.id = auth.uid()
$$;

-- Update policy on doktori to avoid direct access to auth.users
drop policy if exists "Doctors can update their own profile" on public.doktori;
create policy "Doctors can update their own profile"
on public.doktori
for update
to authenticated
using (
  email is not null and email = public.current_user_email()
)
with check (
  email is not null and email = public.current_user_email()
);

-- Update usluge policies to avoid selecting from auth.users directly
-- Delete
drop policy if exists "Doctors can delete their own services" on public.usluge;
create policy "Doctors can delete their own services"
on public.usluge
for delete
to authenticated
using (
  exists (
    select 1 from public.doktori d
    where d.id = usluge.doktor_id and d.email = public.current_user_email()
  )
);

-- Insert
drop policy if exists "Doctors can insert their own services" on public.usluge;
create policy "Doctors can insert their own services"
on public.usluge
for insert
to authenticated
with check (
  exists (
    select 1 from public.doktori d
    where d.id = usluge.doktor_id and d.email = public.current_user_email()
  )
);

-- Update
drop policy if exists "Doctors can update their own services" on public.usluge;
create policy "Doctors can update their own services"
on public.usluge
for update
to authenticated
using (
  exists (
    select 1 from public.doktori d
    where d.id = usluge.doktor_id and d.email = public.current_user_email()
  )
);

-- Update termini SELECT policy for doctors to avoid selecting from auth.users
-- We drop and recreate the policy keeping the same name if it exists
drop policy if exists "Doctors can view their appointments" on public.termini;
create policy "Doctors can view their appointments"
on public.termini
for select
to authenticated
using (
  -- user must be a doctor per profiles table
  exists (
    select 1 from public.profiles p
    where p.user_id = auth.uid() and p.role = 'doctor'
  )
  and 
  -- the appointment's doktor_id must belong to the doctor whose email matches the current user
  doktor_id in (
    select d.id from public.doktori d
    where d.email = public.current_user_email()
  )
);

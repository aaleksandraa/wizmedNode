-- Create storage buckets for clinic and doctor images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('clinic-images', 'clinic-images', true, 10485760, '{"image/jpeg","image/jpg","image/png","image/webp"}'),
  ('doctor-images', 'doctor-images', true, 10485760, '{"image/jpeg","image/jpg","image/png","image/webp"}');

-- Storage policies for clinic images
CREATE POLICY "Anyone can view clinic images"
ON storage.objects FOR SELECT
USING (bucket_id = 'clinic-images');

CREATE POLICY "Authenticated users can upload clinic images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'clinic-images' AND auth.role() = 'authenticated');

CREATE POLICY "Admins can update clinic images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'clinic-images' AND (
  is_admin(auth.uid()) OR 
  auth.uid()::text = (storage.foldername(name))[1]
));

CREATE POLICY "Admins can delete clinic images"
ON storage.objects FOR DELETE
USING (bucket_id = 'clinic-images' AND is_admin(auth.uid()));

-- Storage policies for doctor images  
CREATE POLICY "Anyone can view doctor images"
ON storage.objects FOR SELECT
USING (bucket_id = 'doctor-images');

CREATE POLICY "Authenticated users can upload doctor images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'doctor-images' AND auth.role() = 'authenticated');

CREATE POLICY "Admins and doctors can update doctor images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'doctor-images' AND (
  is_admin(auth.uid()) OR 
  auth.uid()::text = (storage.foldername(name))[1]
));

CREATE POLICY "Admins can delete doctor images"
ON storage.objects FOR DELETE
USING (bucket_id = 'doctor-images' AND is_admin(auth.uid()));

-- Add working hours to clinics (enhance the existing column)
UPDATE public.klinike 
SET radno_vrijeme = '{
  "ponedeljak": {"open": "08:00", "close": "20:00", "closed": false},
  "utorak": {"open": "08:00", "close": "20:00", "closed": false},
  "sreda": {"open": "08:00", "close": "20:00", "closed": false},
  "četvrtak": {"open": "08:00", "close": "20:00", "closed": false},
  "petak": {"open": "08:00", "close": "20:00", "closed": false},
  "subota": {"open": "09:00", "close": "15:00", "closed": false},
  "nedelja": {"open": "09:00", "close": "15:00", "closed": true}
}'::jsonb
WHERE radno_vrijeme IS NULL OR radno_vrijeme = '{}'::jsonb;
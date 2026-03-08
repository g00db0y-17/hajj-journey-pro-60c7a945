
-- Create storage bucket for site assets (logo, favicon, hero images)
INSERT INTO storage.buckets (id, name, public) VALUES ('site-assets', 'site-assets', true);

-- Allow public read access to site-assets bucket
CREATE POLICY "Public read access for site assets" ON storage.objects
FOR SELECT USING (bucket_id = 'site-assets');

-- Allow authenticated users to upload/update/delete site assets
CREATE POLICY "Authenticated users can upload site assets" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (bucket_id = 'site-assets');

CREATE POLICY "Authenticated users can update site assets" ON storage.objects
FOR UPDATE TO authenticated USING (bucket_id = 'site-assets');

CREATE POLICY "Authenticated users can delete site assets" ON storage.objects
FOR DELETE TO authenticated USING (bucket_id = 'site-assets');

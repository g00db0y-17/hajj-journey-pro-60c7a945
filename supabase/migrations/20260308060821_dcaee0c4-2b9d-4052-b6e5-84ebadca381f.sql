
-- Create packages table
CREATE TABLE public.packages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  price NUMERIC NOT NULL,
  duration TEXT NOT NULL,
  description TEXT NOT NULL,
  facilities TEXT[] NOT NULL DEFAULT '{}',
  featured BOOLEAN NOT NULL DEFAULT false,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;

-- Everyone can read packages
CREATE POLICY "Packages are publicly readable"
  ON public.packages FOR SELECT
  USING (true);

-- Only authenticated users (admin) can manage packages
CREATE POLICY "Authenticated users can insert packages"
  ON public.packages FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update packages"
  ON public.packages FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can delete packages"
  ON public.packages FOR DELETE
  TO authenticated
  USING (true);

-- Create applications table
CREATE TABLE public.applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tracking_id TEXT NOT NULL UNIQUE,
  package_id UUID REFERENCES public.packages(id),
  data JSONB NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Anyone can insert applications (public form)
CREATE POLICY "Anyone can submit applications"
  ON public.applications FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Anyone can read applications by tracking_id (for tracking page)
CREATE POLICY "Anyone can read applications"
  ON public.applications FOR SELECT
  USING (true);

-- Only authenticated users can update applications (admin status changes)
CREATE POLICY "Authenticated users can update applications"
  ON public.applications FOR UPDATE
  TO authenticated
  USING (true);

-- Create settings table
CREATE TABLE public.site_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Settings are publicly readable"
  ON public.site_settings FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Create form_fields table
CREATE TABLE public.form_fields (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  label TEXT NOT NULL,
  type TEXT NOT NULL,
  placeholder TEXT NOT NULL DEFAULT '',
  required BOOLEAN NOT NULL DEFAULT false,
  options TEXT[],
  half_width BOOLEAN NOT NULL DEFAULT false,
  field_order INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE public.form_fields ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Form fields are publicly readable"
  ON public.form_fields FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can manage form fields"
  ON public.form_fields FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Insert default packages
INSERT INTO public.packages (name, price, duration, description, facilities, featured) VALUES
('Economy Hajj Package', 4500, '15 Days', 'An affordable Hajj package with all essential services included. Experience the spiritual journey with comfortable accommodation and guided rituals.', ARRAY['Shared Accommodation', 'Ground Transport', 'Visa Processing', 'Guided Rituals', 'Meals Included', '24/7 Support'], false),
('Premium Hajj Package', 7500, '21 Days', 'Our most popular package offering premium comfort with proximity to the Haram. Includes luxury hotels and personalized guidance throughout your journey.', ARRAY['5-Star Hotel near Haram', 'Private Transport', 'Visa Processing', 'Scholar-Guided Rituals', 'All Meals', 'Ziyarat Tours', 'Laundry Service', '24/7 Dedicated Support'], true),
('VIP Hajj Package', 12000, '25 Days', 'The ultimate luxury Hajj experience. Stay in the finest hotels with direct Haram views, private scholar guidance, and exclusive VIP services.', ARRAY['Suite with Haram View', 'Private Luxury Vehicle', 'Fast-Track Visa', 'Private Scholar Guide', 'Gourmet Dining', 'Full Ziyarat Program', 'Concierge Service', 'Medical Support', 'Premium Gift Package'], false);

-- Insert default form fields
INSERT INTO public.form_fields (label, type, placeholder, required, half_width, field_order) VALUES
('Full Name', 'text', 'Enter your full name', true, true, 1),
('Phone Number', 'tel', '+966 XXX XXX XXXX', true, true, 2),
('Email Address', 'email', 'your@email.com', true, false, 3),
('Passport Number', 'text', 'Passport number', true, true, 4),
('Address', 'textarea', 'Your full address', true, false, 6),
('Passport Copy (Upload)', 'file', '', false, false, 7);

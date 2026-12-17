CREATE TABLE public.partners (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL,
 logo_url text NOT NULL,
 website_url text,
 display_order integer NOT NULL DEFAULT 0,
 is_active boolean NOT NULL DEFAULT true,
 created_by uuid NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT partners_nonempty CHECK (length(trim(name)) > 0 AND length(trim(logo_url)) > 0),
 CONSTRAINT partners_logo_source CHECK (logo_url ~ '^https://' OR logo_url ~ '^/__l5e/assets-v1/'),
 CONSTRAINT partners_website_https CHECK (website_url IS NULL OR website_url ~ '^https://'),
 CONSTRAINT partners_display_order_positive CHECK (display_order >= 0)
);
CREATE INDEX partners_public_order_idx ON public.partners (is_active, display_order, created_at, id);
GRANT SELECT ON public.partners TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partners TO authenticated;
GRANT ALL ON public.partners TO service_role;
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public active partners" ON public.partners FOR SELECT TO anon, authenticated USING (is_active);
CREATE POLICY "Editors read all partners" ON public.partners FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor'));
CREATE POLICY "Editors create partners" ON public.partners FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid() AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor')));
CREATE POLICY "Editors update partners" ON public.partners FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor')) WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor'));
CREATE POLICY "Admins delete partners" ON public.partners FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER partners_updated_at BEFORE UPDATE ON public.partners FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TABLE public.sight_products (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL,
 slug text NOT NULL UNIQUE,
 description text NOT NULL DEFAULT '',
 description_key text,
 image text NOT NULL,
 link text NOT NULL,
 translations jsonb NOT NULL DEFAULT '{}'::jsonb,
 display_order integer NOT NULL DEFAULT 0,
 is_active boolean NOT NULL DEFAULT false,
 created_by uuid NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT sight_products_link_https CHECK (link ~ '^https://'),
 CONSTRAINT sight_products_nonempty CHECK (length(trim(name)) > 0 AND length(trim(image)) > 0)
);
GRANT SELECT ON public.sight_products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sight_products TO authenticated;
GRANT ALL ON public.sight_products TO service_role;
ALTER TABLE public.sight_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public active products" ON public.sight_products FOR SELECT TO anon, authenticated USING (is_active OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor'));
CREATE POLICY "Editors create products" ON public.sight_products FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid() AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor')));
CREATE POLICY "Editors update products" ON public.sight_products FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor')) WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor'));
CREATE POLICY "Admins delete products" ON public.sight_products FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER sight_products_updated_at BEFORE UPDATE ON public.sight_products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
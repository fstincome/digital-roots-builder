CREATE TABLE public.page_content (
 language text NOT NULL CHECK (language IN ('en','fr','sw','de','es','it','ja')),
 key text NOT NULL CHECK (key ~ '^(hero|heroSlides|indexServices|home|cta|services|about|contact|blog|portfolio|bitcoin|academy|footer|newsletter|hosting|team|whoWeAre|process|faq|qr|exchanger|bitlibera|techNews|resources|explore|countries|core|lore|signal|homeCategories|payment)\.[A-Za-z0-9_.]+$'),
 value text NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (language, key)
);
GRANT SELECT ON public.page_content TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.page_content TO authenticated;
GRANT ALL ON public.page_content TO service_role;
ALTER TABLE public.page_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public page content read" ON public.page_content FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Editors manage page content" ON public.page_content FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor')) WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'editor'));
CREATE TRIGGER page_content_updated_at BEFORE UPDATE ON public.page_content FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
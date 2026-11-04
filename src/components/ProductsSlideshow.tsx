import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel';
import { Button } from '@/components/ui/button';
import { assetUrl } from '@/lib/assetUrl';
import { productDescription } from '@/lib/products';

export default function ProductsSlideshow() {
 const { t, i18n } = useTranslation();
 const reducedMotion = useReducedMotion();
 const [api, setApi] = useState<CarouselApi>();
 const [paused, setPaused] = useState(false);
 const [interacting, setInteracting] = useState(false);
 const [selected, setSelected] = useState(0);
 const { data: products = [], isPending, isError, refetch } = useQuery({ queryKey: ['sight-products', 'public'], queryFn: async () => { const { data, error } = await supabase.from('sight_products').select('*').eq('is_active', true).order('display_order').order('created_at'); if (error) throw error; return data; } });
 useEffect(() => {
  if (!api) return;
  const update = () => setSelected(api.selectedScrollSnap());
  api.on('select', update); update();
  return () => { api.off('select', update); };
 }, [api]);
 useEffect(() => {
  if (!api || paused || interacting || reducedMotion || products.length < 2) return;
  const timer = window.setInterval(() => { if (!document.hidden) api.scrollNext(); }, 5000);
  return () => window.clearInterval(timer);
 }, [api, paused, interacting, reducedMotion, products.length]);
 useEffect(() => {
  if (!api || !products.length) return;
  const jump = () => {
   const index = products.findIndex(product => `#${product.slug}` === window.location.hash);
   if (index >= 0) { api.scrollTo(index, true); setPaused(true); document.getElementById('sight-products')?.scrollIntoView({ block: 'start' }); }
  };
  jump(); window.addEventListener('hashchange', jump);
  return () => window.removeEventListener('hashchange', jump);
 }, [api, products]);
 if (!isPending && !isError && !products.length) return null;
 return <section id="sight-products" className="scroll-mt-24 border-y border-border py-16 bg-card/30" aria-label={t('products.title')}>
  <div className="container">
   <div className="flex items-center justify-between gap-4 mb-8">
    <h2 className="font-heading text-3xl font-semibold">{t('products.title')}</h2>
    {products.length > 1 && <div className="flex shrink-0 gap-1">
     <Button variant="outline" size="icon" aria-label={t('products.previous')} title={t('products.previous')} onClick={() => api?.scrollPrev()}><ArrowLeft size={18} /></Button>
     {!reducedMotion && <Button variant="ghost" size="icon" aria-label={t(paused ? 'products.play' : 'products.pause')} title={t(paused ? 'products.play' : 'products.pause')} onClick={() => setPaused(!paused)}>{paused ? <Play size={16} /> : <Pause size={16} />}</Button>}
     <Button variant="outline" size="icon" aria-label={t('products.next')} title={t('products.next')} onClick={() => api?.scrollNext()}><ArrowRight size={18} /></Button>
    </div>}
   </div>
   {isPending ? <p role="status">{t('products.loading')}</p> : isError ? <div role="alert"><p>{t('products.error')}</p><Button variant="outline" onClick={() => refetch()}>{t('products.retry')}</Button></div> : <Carousel opts={{ loop: products.length > 1, align: 'start' }} setApi={setApi} onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocusCapture={() => setInteracting(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setInteracting(false); }}>
    <CarouselContent>
     {products.map((product, index) => <CarouselItem key={product.id} className="md:basis-1/2 xl:basis-1/3" aria-label={`${index + 1} / ${products.length}`}>
      <article id={product.slug} className="h-full overflow-hidden rounded-lg border border-border bg-card flex flex-col">
       <img src={assetUrl(product.image)} alt={product.name} loading="lazy" className="aspect-video w-full object-cover object-top bg-muted" />
       <div className="p-6 flex flex-1 flex-col gap-4">
        <h3 className="text-xl font-heading font-semibold break-words">{product.name}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground flex-1">{productDescription(product, i18n.language, key => String(t(key)))}</p>
        <Button variant="hero" asChild className="self-start"><a href={product.link} target="_blank" rel="noopener noreferrer">{t('products.open')}<ArrowUpRight size={16} className="ml-2" /></a></Button>
       </div>
      </article>
     </CarouselItem>)}
    </CarouselContent>
    <p className="text-center text-sm tabular-nums text-muted-foreground mt-5" aria-live={paused ? 'polite' : 'off'}>{selected + 1} / {products.length}</p>
   </Carousel>}
  </div>
 </section>;
}

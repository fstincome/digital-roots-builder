import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import ImageUpload from '@/components/ImageUpload';
import { articleSlug } from '@/lib/articleEditor';
import { validateProduct } from '@/lib/products';
import { contentLanguages } from '@/lib/pageContent';

export default function ProductEditor() {
 const { id } = useParams();
 const isNew = !id || id === 'new';
 const { user } = useAuth();
 const { t } = useTranslation();
 const navigate = useNavigate();
 const client = useQueryClient();
 const [name, setName] = useState('');
 const [slug, setSlug] = useState('');
 const [image, setImage] = useState('');
 const [link, setLink] = useState('');
 const [descriptions, setDescriptions] = useState<Record<string, string>>({});
 const [language, setLanguage] = useState('fr');
 const [order, setOrder] = useState(0);
 const [active, setActive] = useState(false);
 const [loading, setLoading] = useState(!isNew);
 const [error, setError] = useState('');
 const [saving, setSaving] = useState(false);
 const [uploading, setUploading] = useState(false);
 useEffect(() => {
  if (isNew || !id) return;
  supabase.from('sight_products').select('*').eq('id', id).single().then(({ data, error }) => {
   if (error || !data) setError('Ce produit est introuvable ou inaccessible.');
   else {
    setName(data.name); setSlug(data.slug); setImage(data.image); setLink(data.link); setOrder(data.display_order); setActive(data.is_active);
    const texts: Record<string, string> = { fr: data.description };
    for (const lang of contentLanguages) {
     if (data.description_key) texts[lang] = String(t(data.description_key, { lng: lang }));
     const translations = data.translations;
     if (translations && typeof translations === 'object' && !Array.isArray(translations) && typeof translations[lang] === 'string') texts[lang] = String(translations[lang]);
    }
    setDescriptions(texts);
   }
   setLoading(false);
  });
 }, [id, isNew, t]);
 const save = async () => {
  if (!user || saving || uploading) return;
  const issue = validateProduct(name, image, link);
  if (issue) return toast.error(issue);
  if (!descriptions.fr?.trim()) return toast.error('La description française est requise.');
  if (!Number.isInteger(order) || order < 0) return toast.error('L’ordre doit être un nombre entier positif ou nul.');
  setSaving(true);
  try {
   const payload = { name: name.trim(), slug: slug || articleSlug(name) || `produit-${crypto.randomUUID()}`, image: image.trim(), link: link.trim(), description: descriptions.fr.trim(), description_key: null, translations: descriptions, display_order: order, is_active: active };
   const { error } = isNew ? await supabase.from('sight_products').insert({ ...payload, created_by: user.id }).select('id').single() : await supabase.from('sight_products').update(payload).eq('id', id).select('id').single();
   if (error) throw error;
   await client.invalidateQueries({ queryKey: ['sight-products'] });
   toast.success('Produit enregistré.'); navigate('/dashboard/produits');
  } catch (error) { toast.error(error instanceof Error ? error.message : 'Enregistrement impossible.'); }
  finally { setSaving(false); }
 };
 if (loading) return <p role="status">Chargement…</p>;
 if (error) return <div role="alert">{error}<Button variant="outline" asChild><Link to="/dashboard/produits">Retour</Link></Button></div>;
 return <div className="max-w-3xl space-y-6">
  <div className="flex gap-4 items-center"><Button variant="ghost" size="icon" aria-label="Retour aux produits" asChild><Link to="/dashboard/produits"><ArrowLeft size={20} /></Link></Button><h1 className="text-2xl font-semibold">{isNew ? 'Nouveau produit' : 'Modifier le produit'}</h1></div>
  <form className="space-y-5" onSubmit={e => { e.preventDefault(); void save(); }}>
   <div><Label htmlFor="product-name">Nom</Label><Input id="product-name" value={name} onChange={e => setName(e.target.value)} required /></div>
   <ImageUpload value={image} onChange={setImage} folder="products" onBusyChange={setUploading} />
   <div><Label htmlFor="product-link">Lien du bouton Ouvrir</Label><Input id="product-link" type="url" value={link} onChange={e => setLink(e.target.value)} placeholder="https://…" required /></div>
   <div><Label htmlFor="product-language">Langue de la description</Label><select id="product-language" value={language} onChange={e => setLanguage(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-foreground">{contentLanguages.map(lang => <option key={lang} value={lang}>{({ fr: 'Français', en: 'English', sw: 'Kiswahili', de: 'Deutsch', es: 'Español', it: 'Italiano', ja: '日本語' })[lang]}</option>)}</select></div>
   <div><Label htmlFor="product-description">Description</Label><Textarea id="product-description" rows={5} value={descriptions[language] || ''} onChange={e => setDescriptions({ ...descriptions, [language]: e.target.value })} /></div>
   <div><Label htmlFor="product-order">Ordre d’affichage</Label><Input id="product-order" type="number" min={0} step={1} value={order} onChange={e => setOrder(Number(e.target.value))} /></div>
   <div className="flex items-center gap-3"><Switch id="product-active" checked={active} onCheckedChange={setActive} /><Label htmlFor="product-active">Visible sur le site</Label></div>
   <div className="flex flex-wrap gap-3"><Button variant="hero" type="submit" disabled={saving || uploading}><Save size={16} className="mr-2" />{saving ? 'Enregistrement…' : 'Enregistrer'}</Button><Button variant="outline" asChild><Link to="/dashboard/produits">Annuler</Link></Button></div>
  </form>
 </div>;
}

import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Save, Eye } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import ArticleContentEditor from '@/components/ArticleContentEditor';
import ImageUpload from '@/components/ImageUpload';
import DOMPurify from 'dompurify';
import { articleSlug, publicationDate, validateArticle } from '@/lib/articleEditor';

const ArticleEditor = () => {
 const { id } = useParams();
 const isNew = !id || id === 'new';
 const navigate = useNavigate();
 const { user } = useAuth();
 const { toast } = useToast();
 const [title, setTitle] = useState('');
 const [slug, setSlug] = useState('');
 const [slugEdited, setSlugEdited] = useState(false);
 const [excerpt, setExcerpt] = useState('');
 const [content, setContent] = useState('');
 const [coverImage, setCoverImage] = useState('');
 const [publishedAt, setPublishedAt] = useState<string | null>(null);
 const [categoryId, setCategoryId] = useState('none');
 const [categories, setCategories] = useState<Tables<'categories'>[]>([]);
 const [saving, setSaving] = useState(false);
 const [uploading, setUploading] = useState(false);
 const [loading, setLoading] = useState(true);
 const [loadError, setLoadError] = useState('');
 useEffect(() => {
  let cancelled = false;
  const load = async () => {
   setLoading(true); setLoadError('');
   try {
    const { data, error } = await supabase.from('categories').select('*').eq('type', 'article').order('name');
    if (error) throw error;
    if (cancelled) return;
    setCategories(data || []);
    if (!isNew && id) {
     const { data: article, error } = await supabase.from('articles').select('*').eq('id', id).single();
     if (error || !article) throw new Error('Article introuvable ou inaccessible.');
     if (cancelled) return;
     setTitle(article.title); setSlug(article.slug); setSlugEdited(true); setExcerpt(article.excerpt || '');
     setContent(article.content || ''); setCoverImage(article.cover_image || ''); setCategoryId(article.category_id || 'none'); setPublishedAt(article.published_at);
    }
   } catch (error) { if (!cancelled) setLoadError(error instanceof Error ? error.message : 'Chargement impossible.'); }
   finally { if (!cancelled) setLoading(false); }
  };
  void load(); return () => { cancelled = true; };
 }, [id, isNew]);
 const handleSave = async (status: 'published' | 'draft') => {
  if (!user || saving || uploading || loading || loadError) return;
  const issue = validateArticle(title, slug.trim(), content, status === 'published');
  if (issue) { toast({ title: 'Erreur', description: issue, variant: 'destructive' }); return; }
  setSaving(true);
  try {
   const payload = { title: title.trim(), slug: slug.trim(), excerpt: excerpt.trim(), content: DOMPurify.sanitize(content), cover_image: coverImage.trim() || null, status, category_id: categoryId === 'none' ? null : categoryId, published_at: publicationDate(status, publishedAt, new Date().toISOString()) };
   const { error } = isNew ? await supabase.from('articles').insert({ ...payload, author_id: user.id }).select('id').single() : await supabase.from('articles').update(payload).eq('id', id).select('id').single();
   if (error) { toast({ title: 'Erreur', description: error.code === '23505' ? 'Cette adresse existe déjà. Choisissez une autre adresse.' : error.message, variant: 'destructive' }); return; }
   toast({ title: status === 'published' ? 'Article publié !' : 'Brouillon enregistré !' }); navigate('/dashboard/articles');
  } catch (error) { toast({ title: 'Erreur', description: error instanceof Error ? error.message : 'Enregistrement impossible.', variant: 'destructive' }); }
  finally { setSaving(false); }
 };
 if (loading) return <p role="status">Chargement…</p>;
 if (loadError) return <div role="alert" className="space-y-4"><p>{loadError}</p><Button variant="outline" asChild><Link to="/dashboard/articles">Retour aux articles</Link></Button></div>;
 return <div className="max-w-3xl">
  <div className="flex items-center gap-4 mb-6"><Button variant="ghost" size="icon" aria-label="Retour aux articles" asChild><Link to="/dashboard/articles"><ArrowLeft size={20} /></Link></Button><h1 className="text-2xl font-semibold">{isNew ? 'Nouvel article' : 'Modifier l’article'}</h1></div>
  <div className="space-y-5">
   <div><Label htmlFor="article-title">Titre</Label><Input id="article-title" value={title} onChange={e => { setTitle(e.target.value); if (isNew && !slugEdited) setSlug(articleSlug(e.target.value)); }} /></div>
   <div><Label htmlFor="article-slug">Adresse de l’article</Label><Input id="article-slug" value={slug} onChange={e => { setSlug(e.target.value); setSlugEdited(true); }} className="font-mono text-sm" /></div>
   <div><Label htmlFor="article-category">Catégorie</Label><Select value={categoryId} onValueChange={setCategoryId}><SelectTrigger id="article-category"><SelectValue placeholder="Choisir une catégorie" /></SelectTrigger><SelectContent><SelectItem value="none">Aucune</SelectItem>{categories.map(category => <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>)}</SelectContent></Select></div>
   <ImageUpload value={coverImage} onChange={setCoverImage} folder="articles" onBusyChange={setUploading} />
   <div><Label htmlFor="article-excerpt">Extrait</Label><Textarea id="article-excerpt" value={excerpt} onChange={e => setExcerpt(e.target.value)} rows={2} /></div>
   <Tabs defaultValue="visual">
    <TabsList className="mb-3"><TabsTrigger value="visual">Rédiger</TabsTrigger><TabsTrigger value="html">HTML</TabsTrigger><TabsTrigger value="preview"><Eye size={14} className="mr-2" />Aperçu</TabsTrigger></TabsList>
    <TabsContent value="visual"><ArticleContentEditor value={content} onChange={setContent} /></TabsContent>
    <TabsContent value="html"><Label htmlFor="article-html">Contenu HTML</Label><Textarea id="article-html" value={content} onChange={e => setContent(e.target.value)} rows={15} className="font-mono text-sm" /></TabsContent>
    <TabsContent value="preview"><article className="border-y border-border py-6 space-y-4">{coverImage && <img src={coverImage} alt={title} className="w-full aspect-video object-cover" />}<h2 className="text-2xl break-words">{title}</h2><p className="text-muted-foreground">{excerpt}</p><div className="prose dark:prose-invert max-w-none break-words" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }} /></article></TabsContent>
   </Tabs>
   <div className="flex flex-wrap gap-3 pt-4"><Button variant="hero" onClick={() => handleSave('published')} disabled={saving || uploading}><Save size={16} className="mr-2" />{saving ? 'Enregistrement…' : 'Publier'}</Button><Button variant="outline" onClick={() => handleSave('draft')} disabled={saving || uploading}>Sauvegarder comme brouillon</Button></div>
  </div>
 </div>;
};
export default ArticleEditor;

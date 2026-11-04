import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { assetUrl } from '@/lib/assetUrl';

export default function DashboardProducts() {
 const { isAdmin } = useAuth();
 const client = useQueryClient();
 const [busy, setBusy] = useState<string | null>(null);
 const { data = [], isPending, isError, refetch } = useQuery({ queryKey: ['sight-products', 'admin'], queryFn: async () => { const { data, error } = await supabase.from('sight_products').select('*').order('display_order').order('created_at'); if (error) throw error; return data; } });
 const change = async (id: string, active?: boolean) => {
  if (active === undefined && !window.confirm('Supprimer ce produit ?')) return;
  setBusy(id);
  try {
   const { error } = active === undefined ? await supabase.from('sight_products').delete().eq('id', id) : await supabase.from('sight_products').update({ is_active: active }).eq('id', id);
   if (error) throw error;
   await client.invalidateQueries({ queryKey: ['sight-products'] });
  } catch (error) { toast.error(error instanceof Error ? error.message : 'Modification impossible.'); }
  finally { setBusy(null); }
 };
 return <div className="space-y-6">
  <div className="flex flex-wrap gap-4 items-center justify-between"><h1 className="text-2xl font-semibold">Produits SIGHT</h1><Button variant="hero" asChild><Link to="/dashboard/produits/new"><Plus size={16} className="mr-2" />Nouveau produit</Link></Button></div>
  {isPending ? <p role="status">Chargement…</p> : isError ? <div role="alert">Chargement impossible. <Button variant="outline" onClick={() => refetch()}>Réessayer</Button></div> : data.length === 0 ? <p className="text-muted-foreground">Aucun produit.</p> : <div className="space-y-3">{data.map(product => <div key={product.id} className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-card p-4">
   <img src={assetUrl(product.image)} alt="" className="w-20 aspect-video object-cover rounded-md" />
   <div className="flex-1 min-w-32"><h2 className="font-semibold break-words">{product.name}</h2><span className="text-xs text-muted-foreground">Ordre : {product.display_order}</span></div>
   <Switch aria-label={`Afficher ${product.name}`} checked={product.is_active} disabled={busy === product.id} onCheckedChange={value => change(product.id, value)} />
   <Button variant="ghost" size="icon" title="Modifier" aria-label={`Modifier ${product.name}`} asChild><Link to={`/dashboard/produits/${product.id}`}><Pencil size={16} /></Link></Button>
   {isAdmin && <Button variant="ghost" size="icon" title="Supprimer" aria-label={`Supprimer ${product.name}`} disabled={busy === product.id} onClick={() => change(product.id)}><Trash2 size={16} className="text-destructive" /></Button>}
  </div>)}</div>}
 </div>;
}

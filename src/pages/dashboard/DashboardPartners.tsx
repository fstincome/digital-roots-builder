import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { assetUrl } from "@/lib/assetUrl";
import type { Partner } from "@/lib/partners";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export default function DashboardPartners() {
  const { t } = useTranslation();
  const { isAdmin } = useAuth();
  const client = useQueryClient();
  const { data: partners = [], isPending, isError, refetch } = useQuery({
    queryKey: ["partners", "admin"],
    queryFn: async () => {
      const { data, error } = await supabase.from("partners").select("*").order("display_order").order("created_at").order("id");
      if (error) throw error;
      return data;
    },
  });
  const change = useMutation({
    mutationFn: async ({ id, active }: { id: string; active?: boolean }) => {
      const { error } = active === undefined
        ? await supabase.from("partners").delete().eq("id", id)
        : await supabase.from("partners").update({ is_active: active }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: async () => { await client.invalidateQueries({ queryKey: ["partners"] }); },
    onError: error => toast.error(error instanceof Error ? error.message : "Modification impossible."),
  });
  const requestChange = (partner: Partner, active?: boolean) => {
    if (active === undefined && !window.confirm(`Supprimer ${partner.name} ?`)) return;
    change.mutate({ id: partner.id, active });
  };

  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-2xl font-semibold">{t("partners.adminTitle")}</h1><p className="text-sm text-muted-foreground">Gérez les logos affichés sur la page d’accueil.</p></div>
      <Button variant="hero" asChild><Link to="/dashboard/partenaires/new"><Plus size={16} className="mr-2" />Nouveau partenaire</Link></Button>
    </div>
    {isPending
      ? <p role="status">Chargement…</p>
      : isError
        ? <div role="alert">Chargement impossible. <Button variant="outline" onClick={() => refetch()}>Réessayer</Button></div>
        : partners.length === 0
          ? <div className="rounded-lg border border-dashed border-border p-8 text-center"><p className="text-muted-foreground">Aucun partenaire. Ajoutez le premier logo pour afficher la section sur l’accueil.</p></div>
          : <div className="space-y-3">{partners.map(partner => <div key={partner.id} className="flex flex-wrap items-center gap-4 rounded-lg border border-border bg-card p-4">
            <div className="flex h-16 w-28 shrink-0 items-center justify-center rounded-md border border-border bg-background p-2"><img src={assetUrl(partner.logo_url)} alt="" className="max-h-12 max-w-full object-contain" /></div>
            <div className="min-w-32 flex-1"><h2 className="break-words font-semibold">{partner.name}</h2><span className="text-xs text-muted-foreground">Ordre : {partner.display_order}</span></div>
            <Switch aria-label={`Afficher ${partner.name}`} checked={partner.is_active} disabled={change.isPending && change.variables?.id === partner.id} onCheckedChange={value => requestChange(partner, value)} />
            <Button variant="ghost" size="icon" title="Modifier" aria-label={`Modifier ${partner.name}`} asChild><Link to={`/dashboard/partenaires/${partner.id}`}><Pencil size={16} /></Link></Button>
            {isAdmin && <Button variant="ghost" size="icon" title="Supprimer" aria-label={`Supprimer ${partner.name}`} disabled={change.isPending && change.variables?.id === partner.id} onClick={() => requestChange(partner)}><Trash2 size={16} className="text-destructive" /></Button>}
          </div>)}</div>}
  </div>;
}

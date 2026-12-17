import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import ImageUpload from "@/components/ImageUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { validatePartner } from "@/lib/partners";

export default function PartnerEditor() {
  const { id } = useParams();
  const isNew = !id || id === "new";
  const { user } = useAuth();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [order, setOrder] = useState(0);
  const [active, setActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const detail = useQuery({
    queryKey: ["partners", "admin", id],
    enabled: !isNew && !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from("partners").select("*").eq("id", id!).single();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!detail.data) return;
    setName(detail.data.name);
    setLogoUrl(detail.data.logo_url);
    setWebsiteUrl(detail.data.website_url || "");
    setOrder(detail.data.display_order);
    setActive(detail.data.is_active);
  }, [detail.data]);

  const save = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Votre session a expiré.");
      const issue = validatePartner(name, logoUrl, websiteUrl);
      if (issue) throw new Error(issue);
      if (!Number.isInteger(order) || order < 0) throw new Error("L’ordre doit être un nombre entier positif ou nul.");
      const payload = { name: name.trim(), logo_url: logoUrl.trim(), website_url: websiteUrl.trim() || null, display_order: order, is_active: active };
      const { error } = isNew
        ? await supabase.from("partners").insert({ ...payload, created_by: user.id }).select("id").single()
        : await supabase.from("partners").update(payload).eq("id", id!).select("id").single();
      if (error) throw error;
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["partners"] });
      toast.success("Partenaire enregistré.");
      navigate("/dashboard/partenaires");
    },
    onError: error => toast.error(error instanceof Error ? error.message : "Enregistrement impossible."),
  });

  if (!isNew && detail.isPending) return <p role="status">Chargement…</p>;
  if (!isNew && detail.isError) return <div role="alert" className="space-y-3"><p>Ce partenaire est introuvable ou inaccessible.</p><Button variant="outline" asChild><Link to="/dashboard/partenaires">Retour</Link></Button></div>;

  return <div className="max-w-3xl space-y-6">
    <div className="flex items-center gap-4"><Button variant="ghost" size="icon" aria-label="Retour aux partenaires" asChild><Link to="/dashboard/partenaires"><ArrowLeft size={20} /></Link></Button><h1 className="text-2xl font-semibold">{isNew ? "Nouveau partenaire" : "Modifier le partenaire"}</h1></div>
    <form className="space-y-5" onSubmit={event => { event.preventDefault(); if (!save.isPending && !uploading) save.mutate(); }}>
      <div><Label htmlFor="partner-name">Nom du partenaire</Label><Input id="partner-name" value={name} onChange={event => setName(event.target.value)} required /></div>
      <div><p className="mb-2 text-sm text-muted-foreground">Utilisez de préférence un logo PNG ou WebP avec un fond transparent.</p><ImageUpload value={logoUrl} onChange={setLogoUrl} folder="partners" onBusyChange={setUploading} /></div>
      <div><Label htmlFor="partner-website">Site web (facultatif)</Label><Input id="partner-website" type="url" value={websiteUrl} onChange={event => setWebsiteUrl(event.target.value)} placeholder="https://…" /></div>
      <div><Label htmlFor="partner-order">Ordre d’affichage</Label><Input id="partner-order" type="number" min={0} step={1} value={order} onChange={event => setOrder(Number(event.target.value))} /></div>
      <div className="flex items-center gap-3"><Switch id="partner-active" checked={active} onCheckedChange={setActive} /><Label htmlFor="partner-active">Visible sur la page d’accueil</Label></div>
      <div className="flex flex-wrap gap-3"><Button variant="hero" type="submit" disabled={save.isPending || uploading}><Save size={16} className="mr-2" />{save.isPending ? "Enregistrement…" : "Enregistrer"}</Button><Button variant="outline" asChild><Link to="/dashboard/partenaires">Annuler</Link></Button></div>
    </form>
  </div>;
}

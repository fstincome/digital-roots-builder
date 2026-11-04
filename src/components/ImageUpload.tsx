import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { assetUrl } from "@/lib/assetUrl";

export default function ImageUpload({ value, onChange, folder, disabled = false, onBusyChange }: { value: string; onChange: (value: string) => void; folder: string; disabled?: boolean; onBusyChange?: (busy: boolean) => void }) {
  const [busy, setBusy] = useState(false);
  const upload = async (file: File) => {
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type) || file.size > 10 * 1024 * 1024) { toast.error("Choisissez une image JPG, PNG, WebP ou GIF de moins de 10 Mo."); return; }
    setBusy(true); onBusyChange?.(true);
    try {
      const extension = file.type.split("/")[1];
      const path = `${folder}/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage.from("uploads").upload(path, file);
      if (error) throw error;
      onChange(supabase.storage.from("uploads").getPublicUrl(path).data.publicUrl);
    } catch (error) { toast.error(error instanceof Error ? error.message : "L’image n’a pas pu être envoyée."); }
    finally { setBusy(false); onBusyChange?.(false); }
  };
  return <div className="space-y-3">
    <Label htmlFor={`${folder}-url`}>Image (URL)</Label>
    <Input id={`${folder}-url`} value={value} onChange={e => onChange(e.target.value)} placeholder="https://…" disabled={disabled || busy} />
    <Label htmlFor={`${folder}-file`}>Importer une image</Label>
    <Input id={`${folder}-file`} type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={disabled || busy} onChange={e => { const file = e.target.files?.[0]; if (file) void upload(file); }} />
    {busy && <p role="status" className="text-sm text-muted-foreground">Envoi de l’image…</p>}
    {value && <img src={assetUrl(value)} alt="Aperçu" className="aspect-video w-full max-w-sm rounded-md border border-border object-contain bg-muted" />}
  </div>;
}
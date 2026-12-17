import type { Tables } from "@/integrations/supabase/types";
import { httpsUrl } from "@/lib/products";

export type Partner = Tables<"partners">;

export function validLogoUrl(value: string) {
  return httpsUrl(value) || value.startsWith("/__l5e/assets-v1/");
}

export function validatePartner(name: string, logoUrl: string, websiteUrl: string) {
  if (!name.trim()) return "Le nom du partenaire est requis.";
  if (!validLogoUrl(logoUrl.trim())) return "Ajoutez un logo ou une adresse HTTPS valide.";
  if (websiteUrl.trim() && !httpsUrl(websiteUrl.trim())) return "Le site doit commencer par https://.";
  return null;
}

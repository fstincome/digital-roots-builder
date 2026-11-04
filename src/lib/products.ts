import type { Tables } from "@/integrations/supabase/types";
export type SightProduct = Tables<"sight_products">;
export function httpsUrl(value: string) {
  try { const url = new URL(value); return url.protocol === "https:" && !!url.hostname; } catch { return false; }
}
export function validateProduct(name: string, image: string, link: string) {
  if (!name.trim()) return "Le nom est requis.";
  if (!httpsUrl(image) && !image.startsWith("/__l5e/assets-v1/")) return "Ajoutez une image ou une adresse HTTPS valide.";
  if (!httpsUrl(link)) return "Le lien doit commencer par https://.";
  return null;
}
export function productDescription(product: SightProduct, language: string, translate: (key: string) => string) {
  const translations = product.translations;
  if (translations && typeof translations === "object" && !Array.isArray(translations)) {
    const text = translations[language.split("-")[0]];
    if (typeof text === "string" && text.trim()) return text;
  }
  return product.description_key ? translate(product.description_key) : product.description;
}
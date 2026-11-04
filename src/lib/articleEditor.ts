export function articleSlug(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
export function publicationDate(status: string, previous: string | null, now: string) {
  return status === "published" ? previous || now : previous;
}
export function validateArticle(title: string, slug: string, content: string, published: boolean) {
  if (!title.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return "Le titre et une adresse valide sont requis.";
  if (published && !content.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim()) return "Ajoutez du contenu avant de publier.";
  return null;
}
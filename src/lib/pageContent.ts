export const contentLanguages = ["en", "fr", "sw", "de", "es", "it", "ja"] as const;
export type ContentLanguage = typeof contentLanguages[number];
export interface PageContentRow { language: string; key: string; value: string }
export const editablePages = [
  { id: "home", label: "nav.home", path: "/", sections: ["hero", "heroSlides", "indexServices", "home", "homeCategories", "whoWeAre", "process", "faq", "cta"] },
  { id: "services", label: "nav.services", path: "/services", sections: ["services"] },
  { id: "core", label: "core.name", path: "/services#sight-core", sections: ["core"] },
  { id: "bitlibera", label: "bitlibera.navLabel", path: "/services#bitlibera", sections: ["bitlibera", "exchanger"] },
  { id: "qr", label: "qr.navLabel", path: "/services#qr-tool", sections: ["qr"] },
  { id: "lore", label: "lore.navLabel", path: "/services#sight-lore", sections: ["lore"] },
  { id: "signal", label: "signal.navLabel", path: "/services#sight-signal", sections: ["signal"] },
  { id: "about", label: "nav.about", path: "/a-propos", sections: ["about", "whoWeAre"] },
  { id: "academy", label: "nav.academy", path: "/academie", sections: ["academy"] },
  { id: "hosting", label: "nav.hosting", path: "/hebergement", sections: ["hosting"] },
  { id: "bitcoin", label: "nav.bitcoin", path: "/bitcoin", sections: ["bitcoin", "payment"] },
  { id: "contact", label: "nav.contact", path: "/contact", sections: ["contact"] },
  { id: "blog", label: "nav.blog", path: "/blog", sections: ["blog"] },
  { id: "techNews", label: "nav.techNews", path: "/actualites-tech", sections: ["techNews"] },
  { id: "portfolio", label: "nav.portfolio", path: "/portfolio", sections: ["portfolio"] },
  { id: "team", label: "nav.team", path: "/equipe", sections: ["team"] },
  { id: "resources", label: "resources.title", path: "/ressources", sections: ["resources"] },
  { id: "explore", label: "explore.title", path: "/explorer", sections: ["explore"] },
  { id: "countries", label: "countries.title", path: "/pays", sections: ["countries"] },
  { id: "footer", label: "pageEditor.footer", path: "/", sections: ["footer", "newsletter"] },
] as const;
const allowedSections = new Set<string>(editablePages.flatMap(page => [...page.sections]));
export function isEditableContent(language: string, key: string) {
  return contentLanguages.some(value => value === language) && allowedSections.has(key.split(".")[0]) && /^[A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)+$/.test(key);
}
export function flattenContent(value: unknown, prefix = ""): Record<string, string> {
  if (typeof value === "string") return prefix ? { [prefix]: value } : {};
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(Object.entries(value).flatMap(([key, item]) => Object.entries(flattenContent(item, prefix ? `${prefix}.${key}` : key))));
}
export function expandContent(flat: Record<string, string>) {
  const root: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split(".");
    if (parts.some(part => ["__proto__", "constructor", "prototype"].includes(part))) continue;
    let target = root;
    for (const part of parts.slice(0, -1)) {
      const existing = target[part];
      if (!existing || typeof existing !== "object") target[part] = {};
      target = target[part] as Record<string, unknown>;
    }
    const last = parts.at(-1);
    if (last && !["__proto__", "constructor", "prototype"].includes(last)) target[last] = value;
  }
  return root;
}
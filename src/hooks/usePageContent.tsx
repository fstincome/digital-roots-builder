import { useEffect, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import i18n, { originalTranslations } from "@/i18n";
import { contentLanguages, expandContent, flattenContent, isEditableContent } from "@/lib/pageContent";

export const pageContentQueryKey = ["page-content"];
export function usePageContent() {
  return useQuery({ queryKey: pageContentQueryKey, queryFn: async () => {
    const { data, error } = await supabase.from("page_content").select("language,key,value");
    if (error) throw error;
    return data;
  }, staleTime: 60_000 });
}
export function PageContentProvider({ children }: { children: ReactNode }) {
  const { data } = usePageContent();
  useEffect(() => {
    if (!data) return;
    for (const language of contentLanguages) {
      const flat = flattenContent(originalTranslations[language]);
      for (const row of data) {
        if (row.language === language && isEditableContent(row.language, row.key) && row.key in flat) flat[row.key] = row.value;
      }
      i18n.addResourceBundle(language, "translation", expandContent(flat), true, true);
    }
  }, [data]);
  return <>{children}</>;
}
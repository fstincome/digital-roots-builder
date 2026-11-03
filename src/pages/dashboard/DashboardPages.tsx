import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { ExternalLink, RotateCcw, Save, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { pageContentQueryKey, usePageContent } from "@/hooks/usePageContent";
import { contentLanguages, editablePages, flattenContent, type ContentLanguage } from "@/lib/pageContent";
import { originalTranslations } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";

const languageNames = { en: "English", fr: "Français", sw: "Kiswahili", de: "Deutsch", es: "Español", it: "Italiano", ja: "日本語" };
export default function DashboardPages() {
  const { t } = useTranslation();
  const { isEditor } = useAuth();
  const { toast } = useToast();
  const client = useQueryClient();
  const query = usePageContent();
  const [pageId, setPageId] = useState("home");
  const [language, setLanguage] = useState<ContentLanguage>("fr");
  const [section, setSection] = useState("all");
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const page = editablePages.find(item => item.id === pageId) ?? editablePages[0];
  const originals = useMemo(() => flattenContent(originalTranslations[language]), [language]);
  const baseline = useMemo(() => {
    const values = Object.fromEntries(Object.entries(originals).filter(([key]) => page.sections.some(s => key.startsWith(`${s}.`))));
    for (const row of query.data ?? []) if (row.language === language && row.key in values) values[row.key] = row.value;
    return values;
  }, [originals, page, language, query.data]);
  const dirty = Object.keys(baseline).some(key => draft[key] !== baseline[key]);
  useEffect(() => { setDraft(baseline); }, [baseline]);
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [dirty]);
  const switchView = (action: () => void) => { if (!dirty || window.confirm(t("pageEditor.unsaved"))) action(); };
  const save = async () => {
    if (!isEditor) return;
    const changes = Object.entries(draft).filter(([key, value]) => value !== baseline[key]).map(([key, value]) => ({ language, key, value }));
    if (!changes.length) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("page_content").upsert(changes, { onConflict: "language,key" });
      if (error) throw error;
      await client.invalidateQueries({ queryKey: pageContentQueryKey });
      toast({ title: t("pageEditor.saved") });
    } catch { toast({ title: t("pageEditor.error"), variant: "destructive" }); }
    finally { setSaving(false); }
  };
  const reset = async () => {
    if (!isEditor || !window.confirm(t("pageEditor.confirmReset"))) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("page_content").delete().eq("language", language).in("key", Object.keys(baseline));
      if (error) throw error;
      await client.invalidateQueries({ queryKey: pageContentQueryKey });
      setDraft(Object.fromEntries(Object.keys(baseline).map(key => [key, originals[key]])));
      toast({ title: t("pageEditor.saved") });
    } catch { toast({ title: t("pageEditor.error"), variant: "destructive" }); }
    finally { setSaving(false); }
  };
  const entries = Object.entries(draft).filter(([key, value]) => (section === "all" || key.startsWith(`${section}.`)) && `${key} ${value}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()));
  if (!isEditor) return null;
  return (
    <div className="mx-auto max-w-5xl min-w-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-foreground">{t("pageEditor.title")}</h1>
        <Button variant="outline" asChild><a href={page.path} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4" />{t("pageEditor.preview")}</a></Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3 mb-4">
        <div className="space-y-2"><Label htmlFor="edit-page">{t("pageEditor.page")}</Label><Select value={pageId} disabled={saving} onValueChange={value => switchView(() => { setPageId(value); setSection("all"); })}><SelectTrigger id="edit-page"><SelectValue /></SelectTrigger><SelectContent>{editablePages.map(item => <SelectItem key={item.id} value={item.id}>{t(item.label)}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="edit-language">{t("pageEditor.language")}</Label><Select value={language} disabled={saving} onValueChange={value => switchView(() => setLanguage(value as ContentLanguage))}><SelectTrigger id="edit-language"><SelectValue /></SelectTrigger><SelectContent>{contentLanguages.map(lang => <SelectItem key={lang} value={lang}>{languageNames[lang]}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="edit-section">{t("pageEditor.section")}</Label><Select value={section} onValueChange={setSection}><SelectTrigger id="edit-section"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{t("pageEditor.all")}</SelectItem>{page.sections.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
      </div>
      <div className="relative mb-6"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input className="pl-9" aria-label={t("pageEditor.search")} placeholder={t("pageEditor.search")} value={search} onChange={event => setSearch(event.target.value)} /></div>
      {query.isPending ? <p role="status">{t("pageEditor.loading")}</p> : query.isError ? <div role="alert" className="space-y-3"><p>{t("pageEditor.loadError")}</p><Button onClick={() => query.refetch()}>{t("pageEditor.retry")}</Button></div> : <>
        <div className="divide-y divide-border">
          {entries.map(([key, value]) => <div key={key} className="py-5 space-y-2">
            <div className="flex flex-wrap items-center gap-2"><Label htmlFor={`field-${key}`} className="text-sm break-all">{key}</Label>{value !== originals[key] && <Badge variant="secondary">{t("pageEditor.modified")}</Badge>}</div>
            <Textarea id={`field-${key}`} disabled={saving} value={value} rows={value.length > 150 ? 4 : 2} onChange={event => setDraft(previous => ({ ...previous, [key]: event.target.value }))} />
            {value !== originals[key] && <details className="text-xs text-muted-foreground"><summary className="cursor-pointer">{t("pageEditor.original")}</summary><p className="mt-2 whitespace-pre-wrap">{originals[key]}</p></details>}
          </div>)}
          {!entries.length && <p className="py-8 text-muted-foreground">{t("pageEditor.empty")}</p>}
        </div>
        <div className="sticky bottom-0 flex flex-wrap gap-3 border-t border-border bg-background py-4">
          <Button onClick={save} disabled={saving || !dirty}><Save className="mr-2 h-4 w-4" />{t(saving ? "pageEditor.saving" : "pageEditor.save")}</Button>
          <Button variant="outline" onClick={reset} disabled={saving}><RotateCcw className="mr-2 h-4 w-4" />{t("pageEditor.reset")}</Button>
        </div>
      </>}
    </div>
  );
}
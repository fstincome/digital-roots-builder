import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ExternalLink, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import PageBreadcrumb from "@/components/PageBreadcrumb";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import snapshot from "@/data/countries.json";
import { countryName, filterCountries, type CountrySort } from "@/lib/countryFacts";

export default function Countries() {
  const { t, i18n } = useTranslation();
  const language = i18n.language.split("-")[0];
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("all");
  const [sort, setSort] = useState<CountrySort>("name");
  const countries = useMemo(() => filterCountries(snapshot.countries, search, region, sort, language), [search, region, sort, language]);
  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });
  return <>
    <SEO title={`${t("countries.title")} | SIGHT Africa`} description={t("countries.desc")} />
    <PageBreadcrumb title={t("countries.title")} subtitle={t("countries.desc")} items={[{ label: t("resources.title"), href: "/ressources" }, { label: t("countries.title") }]} />
    <section className="py-12"><div className="container">
      <nav className="flex flex-wrap gap-2 mb-8" aria-label={t("nav.resources")}><Button variant="ghost" asChild><Link to="/ressources">{t("resources.title")}</Link></Button><Button variant="ghost" asChild><Link to="/explorer">{t("explore.title")}</Link></Button><Button variant="secondary" asChild><Link to="/pays" aria-current="page">{t("countries.title")}</Link></Button></nav>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2"><Label htmlFor="country-search">{t("countries.search")}</Label><Input id="country-search" value={search} onChange={event => setSearch(event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="country-region">{t("countries.region")}</Label><Select value={region} onValueChange={setRegion}><SelectTrigger id="country-region"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">{t("countries.all")}</SelectItem>{["Africa", "Americas", "Asia", "Europe", "Oceania", "Antarctic"].map(value => <SelectItem key={value} value={value}>{t(`countries.${value}`)}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-2"><Label htmlFor="country-sort">{t("countries.sort")}</Label><Select value={sort} onValueChange={value => setSort(value as CountrySort)}><SelectTrigger id="country-sort"><SelectValue /></SelectTrigger><SelectContent>{["name", "area", "population"].map(value => <SelectItem key={value} value={value}>{t(`countries.${value}`)}</SelectItem>)}</SelectContent></Select></div>
      </div>
      <div className="flex flex-wrap justify-between items-center gap-3 my-6"><p role="status" className="text-sm text-muted-foreground">{t("countries.results", { count: countries.length })}</p><Button variant="ghost" onClick={() => { setSearch(""); setRegion("all"); setSort("name"); }}><RotateCcw className="mr-2 h-4 w-4" />{t("countries.reset")}</Button></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {countries.map(country => <article key={country.code} className="rounded-lg border border-border bg-card p-5">
          <header className="flex items-center gap-3 mb-4"><span className="text-3xl" aria-hidden="true">{country.flag}</span><div className="min-w-0"><h2 className="font-semibold text-foreground break-words">{countryName(country, language)}</h2><p className="text-xs text-muted-foreground">{t(`countries.${country.region}`)}</p></div></header>
          <dl className="space-y-2 text-sm">{[
            [t("countries.capital"), country.capital.join(", ") || t("countries.unavailable")],
            [t("countries.area"), `${number.format(country.area)} km²`],
            [t("countries.population"), number.format(country.population)],
            [t("countries.density"), country.area > 0 ? `${number.format(country.population / country.area)} ${t("countries.densityUnit")}` : t("countries.unavailable")],
          ].map(([label, value]) => <div key={label} className="flex justify-between gap-3"><dt className="text-muted-foreground">{label}</dt><dd className="text-right text-foreground break-words">{value}</dd></div>)}</dl>
        </article>)}
      </div>
      {!countries.length && <p className="py-12 text-center text-muted-foreground">{t("countries.empty")}</p>}
      <footer className="border-t border-border mt-10 pt-6 text-sm text-muted-foreground space-y-3"><h2 className="font-semibold text-foreground">{t("countries.sources")}</h2><p>{t("countries.note")}</p><p>{t("countries.retrieved", { date: new Intl.DateTimeFormat(language).format(new Date(`${snapshot.retrieved}T12:00:00Z`)) })}</p><div className="flex flex-wrap gap-4">{snapshot.sources.map(url => <a className="inline-flex items-center gap-2 text-primary underline" key={url} href={url} target="_blank" rel="noopener noreferrer">{url.split("/").slice(-2).join("/")}<ExternalLink className="h-3 w-3" /></a>)}<a className="text-primary underline" href="https://thetruesize.com/" target="_blank" rel="noopener noreferrer">The True Size</a></div></footer>
    </div></section>
  </>;
}
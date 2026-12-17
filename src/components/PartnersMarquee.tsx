import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { assetUrl } from "@/lib/assetUrl";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type PublicPartner = {
  id: string;
  name: string;
  logo_url: string;
  website_url: string | null;
};

function PartnerLogo({ partner, hidden, visitLabel }: { partner: PublicPartner; hidden: boolean; visitLabel: string }) {
  const image = <img src={assetUrl(partner.logo_url)} alt={hidden ? "" : partner.name} loading="lazy" className="max-h-14 max-w-full object-contain" />;
  const className = "flex h-24 w-44 sm:w-52 shrink-0 items-center justify-center rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return <li className="shrink-0">
    {partner.website_url
      ? <a href={partner.website_url} target="_blank" rel="noopener noreferrer" aria-label={hidden ? undefined : visitLabel} tabIndex={hidden ? -1 : undefined} className={className}>{image}</a>
      : <div className={className}>{image}</div>}
  </li>;
}

export default function PartnersMarquee() {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const { data: partners = [], isPending, isError, refetch } = useQuery({
    queryKey: ["partners", "public"],
    queryFn: async () => {
      const { data, error } = await supabase.from("partners").select("id, name, logo_url, website_url").eq("is_active", true).order("display_order").order("created_at").order("id");
      if (error) throw error;
      return data;
    },
  });

  if (!isPending && !isError && partners.length === 0) return null;
  const scrolling = !reducedMotion && partners.length > 1;

  return <section id="partenaires" aria-labelledby="partners-title" className="overflow-hidden border-y border-border bg-card/30 py-16">
    <div className="container mb-9 flex flex-wrap items-end justify-between gap-5">
      <div className="max-w-2xl">
        <span className="font-mono text-xs uppercase tracking-widest text-primary">{t("partners.tag")}</span>
        <h2 id="partners-title" className="mt-3 font-heading text-3xl font-semibold md:text-4xl">{t("partners.title")}</h2>
        <p className="mt-3 text-sm text-muted-foreground">{t("partners.description")}</p>
      </div>
      {scrolling && <Button variant="outline" size="icon" aria-label={t(paused ? "partners.play" : "partners.pause")} title={t(paused ? "partners.play" : "partners.pause")} onClick={() => setPaused(value => !value)}>
        {paused ? <Play size={17} /> : <Pause size={17} />}
      </Button>}
    </div>
    {isPending
      ? <p role="status" className="container text-sm text-muted-foreground">{t("partners.loading")}</p>
      : isError
        ? <div role="alert" className="container"><p className="text-sm text-muted-foreground">{t("partners.error")}</p><Button variant="outline" className="mt-3" onClick={() => refetch()}>{t("partners.retry")}</Button></div>
        : <div className={cn("relative", scrolling ? "overflow-hidden" : "overflow-x-auto")} onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocusCapture={() => setInteracting(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false); }}>
          <div className={cn("flex w-max", scrolling && "partner-marquee", scrolling && (paused || interacting) && "partner-marquee-paused")} style={scrolling ? { animationDuration: `${Math.max(24, partners.length * 5)}s` } : undefined}>
            {[0, 1].filter(copy => copy === 0 || scrolling).map(copy => <ul key={copy} aria-hidden={copy === 1 ? true : undefined} className="flex shrink-0 items-center gap-4 pr-4">
              {partners.map(partner => <PartnerLogo key={`${copy}-${partner.id}`} partner={partner} hidden={copy === 1} visitLabel={t("partners.visit", { name: partner.name })} />)}
            </ul>)}
          </div>
          {scrolling && <><div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-background to-transparent" /><div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-background to-transparent" /></>}
        </div>}
  </section>;
}

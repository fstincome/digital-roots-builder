import { Download, Printer, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const DashboardBrochure = () => (
  <div className="mx-auto max-w-6xl space-y-8">
    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">Communication SIGHT AFRICA</p>
        <h1 className="text-3xl font-heading font-bold text-foreground">Dépliant SIGHT AFRICA</h1>
        <p className="mt-3 text-muted-foreground">Software souverain. Formation d’excellence.</p>
      </div>
      <Button asChild size="lg" className="shrink-0">
        <a href="/downloads/sight-africa-depliant.pdf?v=graphic-20261219" download="SIGHT-AFRICA-Depliant-A4.pdf">
          <Download className="mr-2 h-4 w-4" /> Télécharger le PDF
        </a>
      </Button>
    </div>
    <Card>
      <CardContent className="grid gap-6 p-6 sm:grid-cols-2">
        <div className="flex gap-3">
          <FileText className="mt-1 h-5 w-5 shrink-0 text-primary" />
          <div><h2 className="font-semibold">Six faces · Trois volets</h2><p className="mt-1 text-sm text-muted-foreground">Maquette graphique avec photos et formes, sans liens de produits. PDF en français, deux pages A4 paysage (297 × 210 mm). Couverture, services, produits, académie, engagements et contacts.</p></div>
        </div>
        <div className="flex gap-3">
          <Printer className="mt-1 h-5 w-5 shrink-0 text-primary" />
          <div><h2 className="font-semibold">Conseils d’impression</h2><p className="mt-1 text-sm text-muted-foreground">Imprimez à 100 %, en paysage, recto verso avec retournement sur le bord court. Pli roulé : rabattez le volet « Notre engagement », puis la couverture. Faites un essai sur une feuille avant le tirage.</p><p className="mt-2 text-xs text-muted-foreground">Sans fond perdu ni traits de coupe. Une imprimante sans impression bord à bord laissera une marge blanche.</p></div>
        </div>
      </CardContent>
    </Card>
    {[
      { title: "Recto · Faces extérieures", description: "À gauche : Notre engagement (volet rentrant) · Au centre : Contact · À droite : Couverture", image: "/downloads/sight-africa-recto.png?v=graphic-20261219", alt: "Recto du dépliant SIGHT AFRICA : engagements, contact et couverture" },
      { title: "Verso · Faces intérieures", description: "À gauche : Services · Au centre : Produits SIGHT · À droite : Académie SIGHT", image: "/downloads/sight-africa-verso.png?v=graphic-20261219", alt: "Verso du dépliant SIGHT AFRICA : services, produits et formations" },
    ].map(side => (
      <section key={side.title} className="space-y-3">
        <h2 className="text-xl font-heading font-semibold">{side.title}</h2>
        <p className="text-sm text-muted-foreground">{side.description}</p>
        <img src={side.image} alt={side.alt} width={1600} height={1132} className="h-auto w-full rounded-xl border border-border shadow-lg" />
      </section>
    ))}
    <p className="text-sm text-muted-foreground">Les photos sont des illustrations générées, et ne représentent pas l’équipe SIGHT AFRICA. Version institutionnelle fixe : le PDF ne se met pas à jour automatiquement lorsque les contenus du site sont modifiés.</p>
  </div>
);

export default DashboardBrochure;
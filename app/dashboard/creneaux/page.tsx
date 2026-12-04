import { GUTTER } from "@/components/styles";
import CapacityGrid from "./CapacityGrid";

export default function SlotsPage() {
  return (
    // Same left edge as the header and the service page.
    <main className={`mx-auto max-w-6xl pt-6 ${GUTTER}`}>
      <div className="max-w-4xl">
        <h1 className="text-3xl font-black tracking-[-0.035em] md:text-5xl">
          Capacités
        </h1>
        <p className="text-muted-foreground mt-3 max-w-[60ch]">
          Couverts par créneau, pour la semaine type. 0 ferme le créneau, chaque
          semaine. Baisser une capacité n’annule aucune réservation.
        </p>
        <CapacityGrid />
      </div>
    </main>
  );
}

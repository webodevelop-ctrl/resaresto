import { GUTTER } from "@/components/styles";
import ServiceDay from "./ServiceDay";
import Team from "./Team";

export default function DashboardPage() {
  return (
    // Room under the last content while the result bar is shown.
    <main
      className={`mx-auto max-w-6xl pt-6 pb-16 has-data-result-bar:pb-40 ${GUTTER}`}
    >
      <ServiceDay />
      <Team />
    </main>
  );
}

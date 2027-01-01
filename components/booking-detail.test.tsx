import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Lang } from "@/lib/i18n";
import { BookingDetail } from "./booking-detail";

function render(lang?: Lang): string {
  return renderToStaticMarkup(
    <BookingDetail
      lang={lang}
      title="Titre"
      booking={{
        date: "2026-01-15",
        time: "20:00",
        partySize: 4,
        name: "Camille Exemple",
      }}
    >
      {null}
    </BookingDetail>,
  );
}

describe("BookingDetail", () => {
  it("is in French by default", () => {
    const html = render();
    expect(html).toContain("jeudi 15\u00a0janvier");
    expect(html).toContain("à\u00a020h00");
    expect(html).toContain("Une table pour 4 personnes.");
    expect(html).toContain("Adresse");
  });

  it("is in English on an English page", () => {
    const html = render("en");
    expect(html).toContain("Thursday 15\u00a0January");
    expect(html).toContain("at\u00a08:00 pm");
    expect(html).toContain("A table for 4 guests.");
    expect(html).toContain("Address");
    expect(html).not.toContain("Adresse");
  });
});

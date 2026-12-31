import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CapacityGauge from "./CapacityGauge";

function render(booked: number, capacity: number): string {
  return renderToStaticMarkup(
    <CapacityGauge booked={booked} capacity={capacity} />,
  );
}

describe("CapacityGauge", () => {
  it.each([
    { booked: 0, capacity: 10, label: "10 places restantes", width: 0 },
    { booked: 6, capacity: 10, label: "4 places restantes", width: 60 },
    { booked: 9, capacity: 10, label: "1 place restante", width: 90 },
    { booked: 10, capacity: 10, label: "Complet", width: 100 },
  ])(
    "shows $booked of $capacity covers",
    ({ booked, capacity, label, width }) => {
      const html = render(booked, capacity);

      expect(html).toContain(`${booked} / ${capacity} couverts`);
      expect(html).toContain(`>${label}<`);
      expect(html).toContain(`width:${width}%`);
    },
  );

  it("stays full, never negative, when the capacity drops below the bookings", () => {
    const html = render(8, 6);

    expect(html).toContain("8 / 6 couverts");
    expect(html).toContain(">Complet<");
    expect(html).toContain("width:100%");
  });

  it("says a slot with no capacity cannot be booked", () => {
    const html = render(0, 0);

    expect(html).toContain(">Non réservable<");
    expect(html).not.toContain("NaN");
  });

  it("passes className to the root element", () => {
    const html = renderToStaticMarkup(
      <CapacityGauge booked={2} capacity={10} className="mt-4" />,
    );

    expect(html).toMatch(/^<span class="[^"]*\bmt-4\b/);
  });
});

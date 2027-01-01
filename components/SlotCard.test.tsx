import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Button } from "@/components/ui/button";
import { reservation } from "./reservation-fixture";
import SlotCard, { type SlotReservation } from "./SlotCard";

type ButtonProps = ComponentProps<typeof Button>;

// There is no DOM here: record the props of each real button, to click it.
const buttons = vi.hoisted(() => [] as unknown[]);

vi.mock("@/components/ui/button", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("@/components/ui/button")>();
  return {
    ...original,
    Button: (props: ButtonProps) => {
      buttons.push(props);
      return <original.Button {...props} />;
    },
  };
});

const onStatusChange = vi.fn();
const onConfirmingChange = vi.fn();

function render(
  reservations: SlotReservation[],
  props: Partial<ComponentProps<typeof SlotCard>> = {},
) {
  return renderToStaticMarkup(
    <SlotCard
      time="20:00"
      capacity={10}
      reservations={reservations}
      isOpen
      onToggle={() => {}}
      onStatusChange={onStatusChange}
      onConfirmingChange={onConfirmingChange}
      {...props}
    />,
  );
}

beforeEach(() => {
  buttons.length = 0;
  onStatusChange.mockReset();
  onConfirmingChange.mockReset();
});

describe("SlotCard", () => {
  it("shows the time, the gauge and the reservation", () => {
    const html = render([reservation({ note: "Près de la fenêtre" })]);

    expect(html).toContain("20h00");
    expect(html).toContain("4 / 10 couverts");
    expect(html).toContain("Camille Exemple");
    expect(html).toMatch(/4 <abbr title="personnes"/);
    expect(html).toContain('href="tel:0199000001"');
    expect(html).toContain("Près de la fenêtre");
  });

  it.each([
    new Date("2027-01-12T22:30:00Z"),
    // As sent by the API.
    "2027-01-12T22:30:00Z",
  ])("shows when the reservation was received: %o", (createdAt) => {
    expect(render([reservation({ createdAt })])).toContain(
      "Reçue le 12 janvier à 23h30",
    );
  });

  it("counts absent customers but not cancelled reservations", () => {
    const html = render([
      reservation({ id: 1, partySize: 2, status: "arrived" }),
      reservation({ id: 2, partySize: 3, status: "no_show" }),
      reservation({ id: 3, partySize: 4, status: "cancelled" }),
    ]);

    expect(html).toContain("5 / 10 couverts");
  });

  it("says when there is no reservation", () => {
    const html = render([]);

    expect(html).toContain("Aucune réservation");
    expect(html).toContain("0 / 10 couverts");
    expect(buttons).toHaveLength(0);
  });

  it("hides the reservations when folded", () => {
    const html = render([reservation()], { isOpen: false });

    expect(html).toContain('aria-expanded="false"');
    expect(html).toMatch(/<div id="[^"]+" hidden="">/);
  });
});

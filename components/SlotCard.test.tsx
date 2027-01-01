import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Button } from "@/components/ui/button";
import type { ReservationStatus } from "@/lib/reservations";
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

function reservation(overrides: Partial<SlotReservation> = {}) {
  return {
    id: 1,
    name: "Camille Exemple",
    partySize: 4,
    phone: "01 99 00 00 01",
    note: null,
    status: "booked",
    createdAt: new Date("2027-01-12T22:30:00Z"),
    ...overrides,
  } satisfies SlotReservation;
}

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

function getButton(label: string): ButtonProps {
  const button = (buttons as ButtonProps[]).find(
    ({ children }) => children === label,
  );
  if (!button) throw new Error(`No button "${label}"`);
  return button;
}

function click(label: string) {
  getButton(label).onClick?.({} as never);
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

  it.each<[ReservationStatus, string, ReservationStatus]>([
    ["booked", "Arrivé", "arrived"],
    ["booked", "Absent", "no_show"],
    ["arrived", "Absent", "no_show"],
    ["no_show", "Arrivé", "arrived"],
    ["arrived", "Arrivé", "booked"],
    ["no_show", "Absent", "booked"],
  ])("from %s, %s asks for %s", (status, label, expected) => {
    render([reservation({ id: 7, status })]);

    expect(getButton(label).disabled).toBe(false);
    click(label);

    expect(onStatusChange).toHaveBeenCalledExactlyOnceWith(7, expected);
  });

  it.each<[ReservationStatus, boolean, boolean]>([
    ["booked", false, false],
    ["arrived", true, false],
    ["no_show", false, true],
  ])("shows the status %s on the buttons", (status, arrived, absent) => {
    render([reservation({ status })]);

    expect(getButton("Arrivé")["aria-pressed"]).toBe(arrived);
    expect(getButton("Absent")["aria-pressed"]).toBe(absent);
    expect(
      (buttons as ButtonProps[]).some(({ children }) => children === "Annuler"),
    ).toBe(status === "booked");
  });

  it("asks to confirm before cancelling", () => {
    render([reservation({ id: 7 })]);
    click("Annuler");
    expect(onConfirmingChange).toHaveBeenCalledExactlyOnceWith(7);
    expect(onStatusChange).not.toHaveBeenCalled();

    render([reservation({ id: 7 })], { confirmingId: 7 });
    click("Non, garder");
    expect(onConfirmingChange).toHaveBeenLastCalledWith(null);
    click("Oui, annuler");
    expect(onStatusChange).toHaveBeenCalledExactlyOnceWith(7, "cancelled");
  });

  it("hides the reservations when folded", () => {
    const html = render([reservation()], { isOpen: false });

    expect(html).toContain('aria-expanded="false"');
    expect(html).toMatch(/<div id="[^"]+" hidden="">/);
  });

  it("shows why a change failed, on its reservation", () => {
    const html = render([reservation({ id: 1 }), reservation({ id: 2 })], {
      failure: { id: 2, message: "Réessayez." },
    });

    expect(html.match(/role="alert"/g)).toHaveLength(1);
    expect(html).toContain("Réessayez.");
  });

  it("offers no action on a cancelled reservation", () => {
    const html = render([reservation({ status: "cancelled" })]);

    expect(html).toContain(">Annulée<");
    expect(buttons).toHaveLength(0);
  });

  it("disables only the buttons of a reservation being saved", () => {
    render([reservation({ id: 1 }), reservation({ id: 2 })], {
      pendingIds: [2],
    });

    expect((buttons as ButtonProps[]).map(({ disabled }) => disabled)).toEqual([
      false,
      false,
      false,
      true,
      true,
      true,
    ]);
  });
});

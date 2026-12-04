import { isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { Reservation } from "@/lib/reservations/repository";
import SlotCard from "./SlotCard";

const TODAY = "2026-12-04";

const reservation = (changes: Partial<Reservation> = {}): Reservation => ({
  id: 1,
  date: TODAY,
  time: "20:00",
  partySize: 4,
  name: "Camille Martin",
  email: null,
  phone: "01 99 00 56 78",
  note: null,
  source: "phone",
  status: "confirmed",
  ...changes,
});

const props = (reservations: Reservation[]) => ({
  time: "20:00",
  capacity: 10,
  reservations,
  today: TODAY,
  onStatusChange: vi.fn(),
});

const render = (reservations: Reservation[]) =>
  renderToStaticMarkup(<SlotCard {...props(reservations)} />)
    // React separates adjacent text nodes with comments.
    .replaceAll("<!-- -->", "");

const buttonLabels = (html: string) =>
  [...html.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map(
    (match) => match[1],
  );

type ButtonProps = { onClick: () => void; children: ReactNode };

/** SlotCard has no hooks, so its element tree can be read directly. */
function findButtons(node: ReactNode): ButtonProps[] {
  if (Array.isArray(node)) return node.flatMap(findButtons);
  if (!isValidElement<ButtonProps>(node)) return [];
  if (node.type === "button") return [node.props];
  return findButtons(node.props.children);
}

describe("SlotCard", () => {
  it("shows the time, the gauge and the reservation details", () => {
    const html = render([reservation({ note: "Près de la fenêtre" })]);
    expect(html).toContain("20h00");
    expect(html).toContain("4 / 10 couverts");
    expect(html).toContain("Camille Martin");
    expect(html).toContain("4 couverts");
    expect(html).toContain("Confirmée");
    expect(html).toContain('href="tel:0199005678"');
    expect(html).toContain("Près de la fenêtre");
  });

  it("does not count cancelled reservations, but counts no-shows", () => {
    const html = render([
      reservation({ id: 1, partySize: 4, status: "cancelled" }),
      reservation({ id: 2, partySize: 3, status: "no_show" }),
      reservation({ id: 3, partySize: 1, status: "arrived" }),
    ]);
    expect(html).toContain("4 / 10 couverts");
  });

  it("offers the three actions on a confirmed reservation of the day", () => {
    const html = render([reservation()]);
    expect(buttonLabels(html)).toEqual(["Arrivé", "Absent", "Annuler"]);
    expect(html).toContain('aria-label="Annuler : Camille Martin"');
  });

  it("only offers to cancel a future reservation", () => {
    const html = render([reservation({ date: "2026-12-05" })]);
    expect(buttonLabels(html)).toEqual(["Annuler"]);
  });

  it.each(["arrived", "no_show", "cancelled"] as const)(
    "only offers a correction, if any, on a %s reservation",
    (status) => {
      const labels = buttonLabels(render([reservation({ status })]));
      expect(labels).toEqual(
        status === "cancelled" ? [] : ["Remettre en confirmée"],
      );
    },
  );

  it("asks to confirm a cancellation in place of the actions", () => {
    const item = reservation();
    const input = {
      ...props([item]),
      confirmingId: item.id,
      onConfirmCancel: vi.fn(),
      onKeep: vi.fn(),
    };
    expect(buttonLabels(renderToStaticMarkup(<SlotCard {...input} />))).toEqual(
      ["Oui, annuler", "Garder"],
    );
    findButtons(SlotCard(input)).forEach((button) => button.onClick());
    expect(input.onConfirmCancel).toHaveBeenCalledWith(item);
    expect(input.onKeep).toHaveBeenCalledWith(item);
    expect(input.onStatusChange).not.toHaveBeenCalled();
  });

  it("reports the reservation and the requested status", () => {
    const item = reservation();
    const input = props([item]);
    findButtons(SlotCard(input)).forEach((button) => button.onClick());
    expect(input.onStatusChange.mock.calls).toEqual([
      [item, "arrived"],
      [item, "no_show"],
      [item, "cancelled"],
    ]);
  });

  it("says when there is no reservation", () => {
    const html = render([]);
    expect(html).toContain("Aucune réservation.");
    expect(html).toContain("0 / 10 couverts");
  });
});

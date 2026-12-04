import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CapacityGauge from "./CapacityGauge";

function render(booked: number, capacity: number) {
  const html = renderToStaticMarkup(
    <CapacityGauge booked={booked} capacity={capacity} />,
  );
  // React separates adjacent text nodes with comments.
  return html.replaceAll("<!-- -->", "");
}

describe("CapacityGauge", () => {
  it("shows the booked covers over the capacity", () => {
    const html = render(6, 10);
    expect(html).toContain("6 / 10 couverts");
    expect(html).toContain("width:60%");
    expect(html).not.toContain("Complet");
    expect(html).not.toContain("Fermé");
  });

  it("is empty when nothing is booked", () => {
    expect(render(0, 10)).toContain("width:0%");
  });

  it("says when the slot is full", () => {
    const html = render(10, 10);
    expect(html).toContain("Complet");
    expect(html).toContain("width:100%");
  });

  it("caps the bar when the capacity was lowered below the booked covers", () => {
    const html = render(12, 10);
    expect(html).toContain("12 / 10 couverts");
    expect(html).toContain("Complet");
    expect(html).toContain("width:100%");
  });

  it("says when the slot is closed", () => {
    const html = render(0, 0);
    expect(html).toContain("Fermé");
    expect(html).toContain("width:0%");
    expect(html).not.toContain("Complet");
  });
});

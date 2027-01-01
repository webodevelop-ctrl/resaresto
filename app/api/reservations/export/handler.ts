import { withSession } from "@/lib/auth";
import { isDay } from "@/lib/dates";
import type { listReservations, Reservation } from "@/lib/reservations";

type ExportDependencies = { listReservations: typeof listReservations };

// Excel in French expects semicolons, and the mark to read accents in UTF-8.
const SEPARATOR = ";";
const BYTE_ORDER_MARK = "\uFEFF";

const HEADER = ["Heure", "Personnes", "Nom", "E-mail", "Téléphone"];

function quote(value: string): string {
  return /[";\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

/**
 * Anyone can book under the name "=1+1": a spreadsheet must not run it. Nor
 * "Zoé,=1+1": one that splits on commas starts a new cell there, and quoting
 * the value doesn't prevent it, as the quote is then in the middle of a cell.
 */
function neutralize(value: string): string {
  return value.replace(/(^|[,;\t\r\n])([\s"]*)(?=[=+\-@＝＋－＠])/g, "$1$2'");
}

function toRow(reservation: Reservation): string[] {
  return [
    reservation.time,
    String(reservation.partySize),
    neutralize(reservation.name),
    neutralize(reservation.email ?? ""),
    // Kept as is: only digits and separators, often after a "+".
    reservation.phone,
  ];
}

export function createExportHandler({ listReservations }: ExportDependencies) {
  return withSession(async (request) => {
    const date = request.nextUrl.searchParams.get("date");
    if (!isDay(date)) {
      return Response.json(
        { error: "Indiquez une date au format AAAA-MM-JJ." },
        { status: 400 },
      );
    }
    // Without a status column, a cancelled reservation would look expected.
    const reservations = (await listReservations(date)).filter(
      ({ status }) => status !== "cancelled",
    );
    const lines = [HEADER, ...reservations.map(toRow)].map(
      (row) => row.map(quote).join(SEPARATOR) + "\r\n",
    );
    return new Response(BYTE_ORDER_MARK + lines.join(""), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="reservations-${date}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  });
}

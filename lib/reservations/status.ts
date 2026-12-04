export const STATUSES = [
  "confirmed",
  "cancelled",
  "arrived",
  "no_show",
] as const;

export type Status = (typeof STATUSES)[number];

const TRANSITIONS: Record<Status, readonly Status[]> = {
  confirmed: ["arrived", "no_show", "cancelled"],
  arrived: ["confirmed"],
  no_show: ["confirmed"],
  cancelled: [],
};

export const isStatus = (value: unknown): value is Status =>
  STATUSES.includes(value as Status);

/** Returns why the status cannot change, or null. */
export function transitionError(
  from: Status,
  to: Status,
  date: string,
  today: string,
): string | null {
  if (!TRANSITIONS[from].includes(to)) {
    return "Ce changement de statut n'est pas autorisé.";
  }
  return null;
}

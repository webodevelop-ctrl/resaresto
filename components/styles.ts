// Class names shared by the staff screens (DESIGN.md, "Espace personnel").
const BUTTON =
  "inline-flex min-h-12 items-center justify-center gap-2 font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export const BUTTON_PRIMARY = `${BUTTON} bg-primary text-primary-foreground px-7 enabled:hover:bg-[oklch(0.4_0.23_264)]`;
export const BUTTON_SECONDARY = `${BUTTON} bg-foreground/10 px-5 enabled:hover:bg-foreground/20`;
export const BUTTON_ICON = `${BUTTON} bg-foreground/10 w-12 enabled:hover:bg-foreground/20`;

export const LINK =
  "inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4";

// 16px text keeps iOS from zooming on focus.
export const FIELD =
  "border-muted-foreground bg-background block min-h-12 w-full border px-3 text-base font-normal";

export const GUTTER = "px-5 sm:px-8 lg:px-12";

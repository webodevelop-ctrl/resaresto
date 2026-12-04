import Link from "next/link";
import { GUTTER } from "@/components/styles";
import { restaurant } from "@/lib/restaurant";

/** Header of the booking pages: the name, and the phone at every width. */
export default function ClientHeader() {
  return (
    <header
      className={`bg-background sticky top-0 z-40 flex h-16 items-center justify-between gap-4 md:h-20 ${GUTTER}`}
    >
      <Link
        href="/"
        className="inline-flex min-h-11 items-center text-xl font-black tracking-[-0.03em] whitespace-nowrap"
      >
        {restaurant.name}
      </Link>
      <a
        href={restaurant.phoneHref}
        aria-label={`Appeler le ${restaurant.phone}`}
        className="inline-flex min-h-11 items-center font-medium tabular-nums underline-offset-4 hover:underline"
      >
        {restaurant.phone}
      </a>
    </header>
  );
}

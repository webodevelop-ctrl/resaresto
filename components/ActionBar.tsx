"use client";

import { useEffect, useState, type ReactNode } from "react";

// Height of the bar: a target hidden behind it does not count as visible.
const BAR_HEIGHT = "80px";

// Phone-only bar fixed at the bottom. It steps aside while the page's own
// booking button is on screen, so that only one is ever shown.
export function ActionBar({
  hideWhenVisible,
  children,
}: {
  hideWhenVisible: string;
  children: ReactNode;
}) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const target = document.getElementById(hideWhenVisible);
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => setHidden(entry.isIntersecting),
      { rootMargin: `0px 0px -${BAR_HEIGHT} 0px` },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hideWhenVisible]);

  return (
    <nav
      aria-label="Réserver ou appeler"
      className={`bg-background fixed inset-x-0 bottom-0 z-40 flex gap-2 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden ${hidden ? "invisible" : ""}`}
    >
      {children}
    </nav>
  );
}

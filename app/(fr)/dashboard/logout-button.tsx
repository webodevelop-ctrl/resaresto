"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const [state, setState] = useState<"idle" | "pending" | "failed">("idle");

  async function handleClick() {
    setState("pending");
    const response = await fetch("/api/auth", { method: "DELETE" }).catch(
      () => null,
    );
    // 401: the session had already expired.
    if (response?.ok || response?.status === 401) {
      // Full page load, to drop the team pages cached by the router.
      window.location.replace("/login");
      return;
    }
    setState("failed");
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {state === "failed" && (
        <p role="alert" className="text-sm text-destructive">
          La déconnexion a échoué. Réessayez.
        </p>
      )}
      <Button
        variant="outline"
        onClick={handleClick}
        disabled={state === "pending"}
        className="h-11 px-4 text-base"
      >
        Se déconnecter
      </Button>
    </div>
  );
}

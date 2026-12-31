"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const UNEXPECTED_ERROR = "La connexion a échoué. Réessayez dans un instant.";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      if (response.ok) {
        // Stay pending until the dashboard replaces this page.
        router.replace("/dashboard");
        return;
      }
      const body = await response.json().catch(() => null);
      setError(body?.error ?? UNEXPECTED_ERROR);
    } catch {
      setError(UNEXPECTED_ERROR);
    }
    setPending(false);
  }

  return (
    // method="post": submitted before hydration, a GET form would put the
    // password in the URL.
    <form method="post" onSubmit={handleSubmit}>
      <FieldGroup>
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <Field>
          <FieldLabel htmlFor="email" className="text-base">
            E-mail
          </FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            className="h-12 md:text-base"
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password" className="text-base">
            Mot de passe
          </FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            className="h-12 md:text-base"
            required
          />
        </Field>
        <Button
          type="submit"
          disabled={pending}
          className="h-14 text-lg font-semibold"
        >
          {pending ? "Connexion…" : "Se connecter"}
        </Button>
      </FieldGroup>
    </form>
  );
}

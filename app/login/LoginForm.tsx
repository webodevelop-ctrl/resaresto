"use client";

import { type FormEvent, useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import { BUTTON_PRIMARY, FIELD } from "@/components/styles";
import { api } from "@/lib/dashboard/api";

export default function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    const result = await api("/api/auth", {
      method: "POST",
      body: { email: form.get("email"), password: form.get("password") },
    });
    // A full load, so that the server sees the new session cookie.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (result.ok) return window.location.assign("/dashboard");
    setError(result.error);
    setPending(false);
  }

  return (
    // "post" keeps the password out of the URL before the script has loaded.
    <form method="post" onSubmit={submit} className="mt-10 space-y-5">
      <label className="block font-medium">
        E-mail
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          className={`mt-2 ${FIELD}`}
        />
      </label>
      <label className="block font-medium">
        Mot de passe
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={`mt-2 ${FIELD}`}
        />
      </label>
      <ErrorMessage message={error} />
      <button
        type="submit"
        disabled={pending}
        className={`w-full ${BUTTON_PRIMARY}`}
      >
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}

"use client";

import { ChevronDown } from "lucide-react";
import { type FormEvent, useState } from "react";
import ErrorMessage from "@/components/ErrorMessage";
import { BUTTON_PRIMARY, FIELD } from "@/components/styles";
import { api } from "@/lib/dashboard/api";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  validateNewUser,
} from "@/lib/users/validation";

type Member = { id: number; email: string };

export default function Team() {
  const [members, setMembers] = useState<Member[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function load() {
    const result = await api<{ users: Member[] }>("/api/users");
    if (result.ok) setMembers(result.data.users);
    setLoadError(result.ok ? null : result.error);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const body = {
      email: values.get("email"),
      password: values.get("password"),
    };
    setMessage("");
    const checked = validateNewUser(body);
    if (!checked.ok) return setError(checked.error);

    setPending(true);
    setError(null);
    const result = await api("/api/users", { method: "POST", body });
    if (result.ok) {
      form.reset();
      setMessage(`${checked.value.email} peut maintenant se connecter.`);
      await load();
    } else {
      setError(result.error);
    }
    setPending(false);
  }

  return (
    <details
      className="group mt-24"
      onToggle={(event) => {
        if (event.currentTarget.open) void load();
      }}
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 text-2xl font-extrabold [&::-webkit-details-marker]:hidden">
        Équipe
        <ChevronDown
          aria-hidden="true"
          className="size-6 group-open:rotate-180"
        />
      </summary>

      <div className="mt-4 grid items-start gap-10 md:grid-cols-2">
        <div>
          <ErrorMessage message={loadError} />
          {members ? (
            <ul className="space-y-2">
              {members.map((member) => (
                <li key={member.id} className="break-all">
                  {member.email}
                </li>
              ))}
            </ul>
          ) : (
            !loadError && <p className="text-muted-foreground">Chargement…</p>
          )}
        </div>

        <form
          method="post"
          noValidate
          onSubmit={submit}
          aria-labelledby="add-member"
          className="max-w-sm space-y-4"
        >
          <h3 id="add-member" className="text-xl font-extrabold">
            Ajouter un collègue
          </h3>
          <label className="block font-medium">
            E-mail
            <input
              name="email"
              type="email"
              autoComplete="off"
              className={`mt-2 ${FIELD}`}
            />
          </label>
          <div>
            <label className="block font-medium">
              Mot de passe initial
              <input
                name="password"
                type="password"
                autoComplete="new-password"
                maxLength={PASSWORD_MAX_LENGTH}
                aria-describedby="password-hint"
                className={`mt-2 ${FIELD}`}
              />
            </label>
            <p
              id="password-hint"
              className="text-muted-foreground mt-1 text-sm"
            >
              {PASSWORD_MIN_LENGTH} caractères au moins. Il ne pourra pas être
              changé ensuite.
            </p>
          </div>
          <ErrorMessage message={error} />
          <p role="status" className="font-extrabold break-words empty:hidden">
            {message}
          </p>
          <button type="submit" disabled={pending} className={BUTTON_PRIMARY}>
            {pending ? "Ajout…" : "Ajouter au personnel"}
          </button>
        </form>
      </div>
    </details>
  );
}

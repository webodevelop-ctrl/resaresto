"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { callApi, type ApiFailure } from "@/lib/api-client";
import {
  focusFirstError,
  FormDialog,
  FormField,
  INPUT_CLASSES,
} from "./form-controls";

export function AddColleagueDialog({ onClose }: { onClose: () => void }) {
  const [failure, setFailure] = useState<ApiFailure | null>(null);
  const [pending, setPending] = useState(false);
  const [addedEmail, setAddedEmail] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setPending(true);
    setFailure(null);
    const result = await callApi<{ email: string }>("/api/users", {
      method: "POST",
      body: { email: data.get("email"), password: data.get("password") },
    });
    setPending(false);
    if (result.ok) {
      setAddedEmail(result.data.email);
    } else {
      setFailure(result);
      focusFirstError(form);
    }
  }

  return (
    <FormDialog title="Ajouter un collègue" onClose={onClose}>
      {addedEmail ? (
        <div className="flex flex-col gap-6">
          <p role="status" className="text-lg wrap-anywhere">
            Le compte de {addedEmail} est créé. Transmettez-lui son mot de
            passe.
          </p>
          <Button
            autoFocus
            onClick={onClose}
            className="h-14 text-lg font-semibold"
          >
            Terminer
          </Button>
        </div>
      ) : (
        <form method="post" noValidate onSubmit={handleSubmit}>
          <FieldGroup>
            <FormField
              name="email"
              label="E-mail"
              error={failure?.fields.email}
            >
              {(control) => (
                <Input
                  {...control}
                  type="email"
                  autoComplete="off"
                  className={INPUT_CLASSES}
                />
              )}
            </FormField>
            {/* Shown as typed: it has to be passed on to the colleague. */}
            <FormField
              name="password"
              label="Mot de passe initial"
              hint="12 caractères au moins, à transmettre à votre collègue."
              error={failure?.fields.password}
            >
              {(control) => (
                <Input
                  {...control}
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  className={INPUT_CLASSES}
                />
              )}
            </FormField>
            {failure && Object.keys(failure.fields).length === 0 && (
              <p role="alert" className="text-destructive">
                {failure.error}
              </p>
            )}
            <Button
              type="submit"
              disabled={pending}
              className="h-14 text-lg font-semibold"
            >
              {pending ? "Création…" : "Créer le compte"}
            </Button>
          </FieldGroup>
        </form>
      )}
    </FormDialog>
  );
}

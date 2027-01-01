"use client";

import { ChevronDown, X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/** The main action of a team page: stuck to the bottom on a phone. */
export const PAGE_ACTION_CLASSES =
  "fixed inset-x-0 bottom-0 z-10 h-auto min-h-16 rounded-none border-0 pb-[env(safe-area-inset-bottom)] text-lg font-semibold hover:bg-[color-mix(in_oklch,var(--primary),black_15%)] focus-visible:ring-white focus-visible:ring-inset disabled:bg-[color-mix(in_oklch,var(--primary),white_50%)] disabled:opacity-100 md:static md:min-h-12 md:rounded-lg md:px-6 md:pb-0 md:focus-visible:ring-ring/50 md:focus-visible:ring-offset-0";

export const INPUT_CLASSES = "h-12 md:text-base";

/** A form over the page: the whole screen on a phone, a box beyond. */
export function FormDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<Element | null>(null);

  useEffect(() => {
    openerRef.current ??= document.activeElement;
    dialogRef.current?.showModal();
    return () => {
      if (openerRef.current instanceof HTMLElement) openerRef.current.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-background p-4 text-foreground backdrop:bg-black/35 md:m-auto md:h-fit md:max-h-[calc(100dvh-4rem)] md:max-w-lg md:rounded-xl md:p-8"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <h2 id={titleId} className="pt-1.5 text-3xl display">
          {title}
        </h2>
        <Button
          variant="ghost"
          aria-label="Fermer"
          onClick={() => dialogRef.current?.close()}
          className="-mr-2 size-11"
        >
          <X aria-hidden="true" className="size-6" />
        </Button>
      </div>
      {children}
    </dialog>
  );
}

type ControlProps = {
  id: string;
  name: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
};

export function FormField({
  name,
  label,
  hint,
  error,
  className,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: (control: ControlProps) => ReactNode;
}) {
  const id = useId();
  const message = error ?? hint;
  return (
    <Field className={className}>
      <FieldLabel htmlFor={id} className="text-base">
        {label}
      </FieldLabel>
      {children({
        id,
        name,
        "aria-invalid": error !== undefined,
        "aria-describedby": message ? `${id}-message` : undefined,
      })}
      {error ? (
        <FieldError id={`${id}-message`}>{error}</FieldError>
      ) : (
        hint && (
          <p id={`${id}-message`} className="text-sm text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </Field>
  );
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        className={cn(
          "w-full appearance-none rounded-lg border border-input bg-background pr-10 pl-2.5 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
          INPUT_CLASSES,
          className,
        )}
        {...props}
      />
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}

/** To call once the errors are on screen. */
export function focusFirstError(form: HTMLFormElement) {
  requestAnimationFrame(() =>
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
  );
}

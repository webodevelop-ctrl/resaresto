import { CircleAlert } from "lucide-react";

/** Always in the page, so that screen readers hear the message appear. */
export default function ErrorMessage({ message }: { message: string | null }) {
  return (
    <div role="alert">
      {message && (
        <p className="flex items-start gap-2 font-medium">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          {message}
        </p>
      )}
    </div>
  );
}

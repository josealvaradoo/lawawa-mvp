export interface FormErrorItem {
  id: string;
  label: string;
  message: string;
}

export interface FormErrorSummaryProps {
  errors: FormErrorItem[];
}

export function FormErrorSummary({ errors }: FormErrorSummaryProps) {
  if (errors.length === 0) return null;

  return (
    <div
      className="rounded-control border border-status-incident-text bg-status-incident-bg px-3 py-2 text-sm text-status-incident-text"
      role="alert"
      aria-labelledby="form-error-summary-title"
    >
      <p id="form-error-summary-title" className="font-semibold">Revisa los campos marcados:</p>
      <ul className="mt-1 list-inside list-disc space-y-0.5">
        {errors.map((error) => (
          <li key={error.id}>
            <a
              className="underline"
              href={`#${error.id}`}
              onClick={(event) => {
                event.preventDefault();
                document.getElementById(error.id)?.focus();
              }}
            >
              {error.label}: {error.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  error?: string;
};

export function AuthField({ id, label, error, className = "", ...input }: Props) {
  return (
    <div className="flex flex-col gap-space-xs">
      <label htmlFor={id} className="font-label-meta text-label-meta uppercase tracking-wider text-outline">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-11 w-full rounded-lg bg-surface-container px-space-md font-body-md text-body-md text-on-surface outline-none transition-colors placeholder:text-outline focus:bg-surface-container-high focus-visible:ring-1 focus-visible:ring-primary-container ${
          error ? "ring-1 ring-error" : ""
        } ${className}`}
        {...input}
      />
      {error && (
        <p id={`${id}-error`} className="font-body-sm text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}

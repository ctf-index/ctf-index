import type { ReactNode } from "react";

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

/** Centered card used by the sign-in and sign-up pages. */
export function AuthCard({ title, subtitle, children }: Props) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-margin py-space-xl">
      <div className="w-full max-w-sm">
        <div className="mb-space-lg flex items-center gap-space-sm">
          <span className="font-headline-sm text-headline-sm font-semibold tracking-tight text-on-surface">CTF Index</span>
          <span className="rounded border border-outline-variant/60 bg-surface-container-high px-1.5 py-0.5 font-label-meta text-label-meta uppercase text-primary">
            ADMIN
          </span>
        </div>

        <div className="rounded-xl bg-surface-container-low p-space-lg shadow-sm md:p-space-xl">
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-semibold tracking-tight text-on-surface md:font-headline-lg md:text-headline-lg">
            {title}
          </h1>
          <p className="mt-1 mb-space-lg font-body-md text-body-md text-on-surface-variant">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

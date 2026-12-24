import type { ReactNode } from "react";
import { PublicHeader } from "./PublicHeader";
import { PublicBottomNav } from "./PublicBottomNav";

export function PublicShell({ children }: { children: ReactNode }) {
  const yearNumber = Number(new Intl.DateTimeFormat('en', { year: 'numeric' }).format(new Date()));
  return (
    <>
      <PublicHeader />
      <main className="flex min-h-screen w-full flex-col pt-14 pb-16 md:pb-0">
        <div className="flex-1">{children}</div>
        <footer className="w-full bg-surface-container-lowest py-space-xl md:py-space-lg">
          <div className="mx-auto flex max-w-340 items-center justify-center px-margin text-center lg:px-margin-lg">
            <p className="font-label-meta text-label-meta tracking-wider text-outline select-none">
              © {yearNumber} CTF Index · Curated links to third-party writeups
            </p>
          </div>
        </footer>
      </main>
      <PublicBottomNav />
    </>
  );
}

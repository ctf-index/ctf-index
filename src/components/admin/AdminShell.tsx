"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AdminSidebar } from "./AdminSidebar";
import { AdminTopBar } from "./AdminTopBar";

/** Pages inside /admin that should render without the console chrome. */
const BARE_PATHS = ["/admin/sign-in", "/admin/sign-up"];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the drawer after navigating
  useEffect(() => setMenuOpen(false), [pathname]);

  // Lock page scroll while the drawer is open; Escape closes it
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  if (BARE_PATHS.some((p) => pathname.startsWith(p))) return <>{children}</>;

  return (
    <div className="min-h-screen bg-surface">
      <AdminTopBar menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} />
      <AdminSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="flex min-h-screen flex-col bg-surface md:pl-64">
        <main className="mx-auto w-full max-w-340 flex-1 px-margin pt-14 pb-8 md:p-gutter-lg md:pt-7">
          {children}
        </main>
      </div>
    </div>
  );
}

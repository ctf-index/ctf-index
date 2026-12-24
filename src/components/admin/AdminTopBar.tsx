"use client";

import { MenuIcon } from "../icons";
import { AdminBadge } from "./AdminSidebar";

/** Mobile-only top bar with the hamburger that opens the drawer. */
export function AdminTopBar({ onOpenMenu, menuOpen }: { onOpenMenu: () => void; menuOpen: boolean }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-surface/80 pt-[env(safe-area-inset-top,0px)] shadow-[0_1px_8px_rgba(0,0,0,0.25)] backdrop-blur-xl md:hidden">
      <div className="flex h-14 items-center gap-space-sm px-margin">
        <button
          type="button"
          aria-label="Open sidebar navigation"
          aria-expanded={menuOpen}
          aria-controls="admin-sidebar"
          onClick={onOpenMenu}
          className="-ml-2 flex h-11 w-11 items-center justify-center text-on-surface transition-colors hover:text-primary focus:outline-none"
        >
          <MenuIcon size={24} />
        </button>
        <div className="flex items-center gap-space-xs">
          <span className="font-headline-sm text-headline-sm font-semibold tracking-tight text-on-surface">CTF Index</span>
          <AdminBadge />
        </div>
      </div>
    </header>
  );
}

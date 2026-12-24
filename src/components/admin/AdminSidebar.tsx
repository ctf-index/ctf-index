"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { CloseIcon, LogoutIcon, PersonIcon } from "../icons";
import { isNavActive, visibleNav } from "./nav";

export function AdminBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`rounded bg-primary-container/15 px-1.5 py-0.5 font-label-meta text-[10px] font-semibold uppercase tracking-wider text-primary-container md:border md:border-outline-variant/60 md:bg-surface-container-high md:text-label-meta md:font-medium md:text-primary ${className}`}
    >
      ADMIN
    </span>
  );
}

/** Reads the username from the NextAuth session. Adjust if your session shape differs. */
export function useAdminName() {
  const { data } = useSession();
  const user = data?.user as { username?: string; name?: string | null; email?: string | null } | undefined;
  return user?.username ?? user?.name ?? user?.email ?? "Admin";
}

/** Reads invite permission from the session. Defaults to false until it's added there (see note below). */
export function useAdminCanInvite() {
  const { data } = useSession();  
  const user = data?.user as { canInvite?: boolean } | undefined;
  return user?.canInvite === true;
}

const handleSignOut = () => signOut({ callbackUrl: "/admin/sign-in" });

type Props = {
  open: boolean;
  onClose: () => void;
};

/**
 * Fixed 256px sidebar from md up; slide-in drawer (opened by the hamburger) below md.
 */
export function AdminSidebar({ open, onClose }: Props) {
  const pathname = usePathname();
  const username = useAdminName();
  const canInvite = useAdminCanInvite();
  const nav = visibleNav(canInvite);

  return (
    <>
      {/* Drawer backdrop (mobile only) */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-45 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ease-in-out md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        id="admin-sidebar"
        aria-label="Admin navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col justify-between border-r border-outline-variant/30 bg-surface-container-lowest transition-transform duration-300 ease-in-out md:w-64 md:max-w-none md:translate-x-0 md:border-outline-variant/40 md:duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-outline-variant/20 px-4 pt-[env(safe-area-inset-top,0px)] md:border-outline-variant/30 md:pt-0">
            <div className="flex items-center gap-2">
              <span className="font-headline-sm text-headline-sm font-bold tracking-tight text-on-surface md:font-semibold">
                CTF Index
              </span>
              <AdminBadge />
            </div>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={onClose}
              className="-mr-2 flex h-11 w-11 items-center justify-center text-on-surface-variant transition-colors hover:text-on-surface focus:outline-none md:hidden"
            >
              <CloseIcon size={22} />
            </button>
          </div>

          <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-3 pt-4 md:gap-1 md:p-2 md:pt-4">
            {nav.map((item) => {
              const active = isNavActive(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 font-body-md text-body-md transition-colors md:gap-2 md:rounded md:px-2 md:py-2 md:font-body-sm md:text-body-sm ${
                    active
                      ? "border-l-2 border-primary-container bg-primary-container/10 font-semibold text-primary-container md:border-l-0 md:bg-primary-container md:font-medium md:text-on-primary-container"
                      : "font-medium text-secondary hover:bg-surface-container hover:text-on-surface md:font-normal md:text-on-surface-variant md:hover:bg-surface-container-high"
                  }`}
                >
                  <item.Icon className="h-5 w-5 shrink-0 md:h-4.5 md:w-4.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Mobile footer: pulsing dot, username, sign out */}
        <div className="flex items-center justify-between border-t border-outline-variant/30 bg-surface-container-low/60 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
          <div className="flex min-w-0 items-center">
            <div className="mr-2.5 h-2 w-2 shrink-0 animate-pulse rounded-full bg-primary-container" />
            <span className="truncate font-label-code text-label-code font-medium text-on-surface/90">{username}</span>
          </div>
          <button
            type="button"
            aria-label="Sign out"
            onClick={handleSignOut}
            className="-mr-2 flex h-11 w-11 items-center justify-center text-on-surface-variant/60 transition-colors hover:text-on-surface focus:outline-none"
          >
            <LogoutIcon size={20} />
          </button>
        </div>

        {/* Desktop footer: avatar, username, sign out */}
        <div className="hidden border-t border-outline-variant/30 bg-surface-container-low/50 p-2 md:block">
          <div className="flex items-center justify-between px-1 py-1">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary">
                <PersonIcon size={18} className="text-on-primary" />
              </div>
              <span className="truncate font-label-code text-label-code text-on-surface">{username}</span>
            </div>
            <button
              type="button"
              title="Sign out"
              aria-label="Sign out"
              onClick={handleSignOut}
              className="rounded p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-error"
            >
              <LogoutIcon size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

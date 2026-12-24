"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const PUBLIC_NAV = [
  { label: "Home", href: "/" },
  { label: "Search", href: "/search" },
] as const;

export function isNavActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function PublicHeader() {
  const pathname = usePathname();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.35)]">
      <div className="mx-auto flex h-14 max-w-340 items-center px-margin lg:px-margin-lg">
        <div className="flex items-center gap-space-lg">
          <Link href="/" className="group flex items-center gap-space-sm">
            <span className="font-headline-sm text-headline-sm tracking-tight text-on-surface">CTF Index</span>
            <span className="h-1.5 w-1.5 rounded-full bg-primary-container transition-transform group-hover:scale-125" />
          </Link>

          {/* Desktop nav; mobile uses the bottom tab bar */}
          <nav className="hidden items-center gap-space-md md:flex">
            {PUBLIC_NAV.map(({ label, href }) => {
              const active = isNavActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "font-label-button text-label-button px-space-md py-space-sm transition-colors bg-surface-container text-primary border-b border-primary-container"
                      : "font-label-button text-label-button px-space-md py-space-sm transition-colors text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
                  }
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}

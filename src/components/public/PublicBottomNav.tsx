"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, SearchIcon } from "../icons";
import { isNavActive } from "./PublicHeader";

const TABS = [
  { label: "Home", href: "/", Icon: HomeIcon },
  { label: "Search", href: "/search", Icon: SearchIcon },
];

/** Mobile-only tab bar (hidden from md up). */
export function PublicBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 z-50 w-full bg-surface-container-lowest/90 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-1px_12px_rgba(0,0,0,0.45)] backdrop-blur-xl md:hidden">
      <div className="grid h-16 grid-cols-2 px-space-md">
        {TABS.map(({ label, href, Icon }) => {
          const active = isNavActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 flex-col items-center justify-center gap-space-xs transition-colors ${
                active ? "font-medium text-primary" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <Icon size={22} />
              <span className="font-label-button text-label-button">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

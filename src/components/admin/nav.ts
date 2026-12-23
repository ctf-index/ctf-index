import type { ComponentType } from "react";
import {
  ExploreIcon,
  FlagIcon,
  GridViewIcon,
  LabelIcon,
  LibraryBooksIcon,
  PersonAddIcon,
  RateReviewIcon,
  VitalSignsIcon,
  type IconProps,
} from "../icons";

export type AdminNavItem = {
  label: string;
  href: string;
  Icon: ComponentType<IconProps>;
  /** Only highlight on an exact path match (e.g. Review Detail must not highlight Review Queue). */
  exact?: boolean;
  /** Shown only when the signed-in admin has invite permission. */
  requiresInvitePermission?: boolean;
};

/** Single source of truth for the admin sidebar / drawer. Order and icons follow the design spec. */
export const ADMIN_NAV: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin", Icon: GridViewIcon, exact: true },
  { label: "Discover", href: "/admin/discover", Icon: ExploreIcon },
  { label: "Review Queue", href: "/admin/review", Icon: RateReviewIcon, exact: true },
  { label: "Published", href: "/admin/published", Icon: LibraryBooksIcon },
  { label: "Link Health", href: "/admin/link-health", Icon: VitalSignsIcon },
  { label: "Categories", href: "/admin/categories", Icon: LabelIcon },
  { label: "Reports", href: "/admin/reports", Icon: FlagIcon },
  {
    label: "Invite Admin",
    href: "/admin/invite",
    Icon: PersonAddIcon,
    requiresInvitePermission: true,
  },
];

/** Items visible to this admin: everyone sees the base nav, invite-only items need canInvite. */
export function visibleNav(canInvite: boolean) {
  return ADMIN_NAV.filter((item) => !item.requiresInvitePermission || canInvite);
}

export function isNavActive(pathname: string, item: AdminNavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

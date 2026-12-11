import type { Permission } from "@/core/auth/types";
import type { IconName } from "../ui/Icon";

export type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  /** Hidden unless the user holds this permission. */
  permission?: Permission;
  /** Hidden unless the user has one of these roles (for endpoints the backend limits by role). */
  roles?: readonly string[];
  /** Highlight only on an exact path match (for section roots). */
  exact?: boolean;
};

export type NavSection = { title?: string; items: NavItem[] };

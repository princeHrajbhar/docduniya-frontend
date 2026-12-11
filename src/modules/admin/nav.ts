import { CLINICAL_ADMIN_ROLES, PERMISSIONS } from "@/core/auth/types";
import type { NavSection } from "@/components/layout/nav.types";

const clinical = { roles: CLINICAL_ADMIN_ROLES };

export const adminNav: NavSection[] = [
  { items: [{ href: "/admin", label: "Overview", icon: "dashboard", exact: true }] },
  {
    title: "Clinical",
    items: [
      { href: "/admin/appointments", label: "Appointments", icon: "calendar", ...clinical },
      { href: "/admin/doctors", label: "Doctors", icon: "stethoscope", ...clinical },
      { href: "/admin/patients", label: "Patients", icon: "pulse", ...clinical },
      { href: "/admin/records", label: "Health records", icon: "clipboard", ...clinical },
      { href: "/admin/reviews", label: "Reviews", icon: "star", ...clinical },
    ],
  },
  {
    title: "Organizations",
    items: [
      { href: "/admin/organizations", label: "Organizations", icon: "building", ...clinical },
      { href: "/admin/memberships", label: "Memberships", icon: "link", ...clinical },
      { href: "/admin/schedules", label: "Schedules", icon: "clock", ...clinical },
    ],
  },
  {
    title: "Management",
    items: [
      { href: "/admin/users", label: "Users", icon: "users", permission: PERMISSIONS.USERS_MANAGE },
      { href: "/admin/files", label: "File manager", icon: "folder", permission: PERMISSIONS.FILES_MANAGE },
    ],
  },
  {
    title: "Security",
    items: [
      { href: "/admin/roles", label: "Roles & permissions", icon: "key", permission: PERMISSIONS.ROLES_MANAGE },
      { href: "/admin/security", label: "IP blocking", icon: "shield", permission: PERMISSIONS.SECURITY_MANAGE },
    ],
  },
  { title: "Account", items: [{ href: "/admin/account", label: "Account & security", icon: "lock" }] },
];

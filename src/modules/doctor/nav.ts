import type { NavSection } from "@/components/layout/nav.types";

export const doctorNav: NavSection[] = [
  { items: [{ href: "/doctor", label: "Dashboard", icon: "dashboard", exact: true }] },
  {
    title: "Practice",
    items: [
      { href: "/doctor/appointments", label: "Appointments", icon: "calendar" },
      { href: "/doctor/availability", label: "Availability", icon: "clock" },
      { href: "/doctor/reviews", label: "Reviews", icon: "star" },
      { href: "/doctor/profile", label: "My profile", icon: "user" },
    ],
  },
  {
    title: "Organizations",
    items: [
      { href: "/doctor/organizations", label: "My organizations", icon: "building" },
      { href: "/doctor/memberships", label: "Where I practise", icon: "link" },
    ],
  },
  { title: "Account", items: [{ href: "/doctor/account", label: "Account & security", icon: "lock" }] },
];

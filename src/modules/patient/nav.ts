import type { NavSection } from "@/components/layout/nav.types";

export const patientNav: NavSection[] = [
  { items: [{ href: "/patient", label: "My profile", icon: "user", exact: true }] },
  {
    title: "Care",
    items: [
      { href: "/patient/book", label: "Book appointment", icon: "search" },
      { href: "/patient/appointments", label: "My appointments", icon: "calendar" },
      { href: "/patient/health-records", label: "Health records", icon: "clipboard" },
      { href: "/patient/reviews", label: "My reviews", icon: "star" },
    ],
  },
  { title: "Account", items: [{ href: "/patient/account", label: "Account & security", icon: "lock" }] },
];

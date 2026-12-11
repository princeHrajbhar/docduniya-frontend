import Link from "next/link";
import type { SignupPortal } from "@/core/auth/portals";
import { cn } from "@/components/ui/cn";

/** Patient / Doctor switch on the public sign-in and sign-up pages. */
export function PortalSwitch({ active, mode }: { active: SignupPortal; mode: "login" | "register" }) {
  const items: Array<{ portal: SignupPortal; label: string }> = [
    { portal: "patient", label: "I'm a patient" },
    { portal: "doctor", label: "I'm a doctor" },
  ];
  return (
    <nav aria-label="Account type" className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
      {items.map((item) => (
        <Link
          key={item.portal}
          href={`/${mode}/${item.portal}`}
          aria-current={active === item.portal ? "page" : undefined}
          className={cn(
            "rounded-lg px-3 py-2 text-center text-sm font-medium transition",
            active === item.portal ? "bg-white text-teal-700 shadow-sm" : "text-slate-600 hover:text-slate-900",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

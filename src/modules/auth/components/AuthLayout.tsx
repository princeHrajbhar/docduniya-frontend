import Link from "next/link";
import type { ReactNode } from "react";

const points = [
  { icon: "🛡️", text: "Bank-grade security with encrypted sessions" },
  { icon: "✅", text: "Verified doctors and private health records" },
  { icon: "⚡", text: "Book, manage and follow up in minutes" },
];

/** Split-screen shell for every auth page. The brand panel hides on small screens. */
export function AuthLayout({ title, subtitle, children, footer }: { title: string; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-teal-600 via-teal-700 to-cyan-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <Link href="/" className="relative flex items-center gap-2 text-xl font-bold">
          <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-xl bg-white text-lg text-teal-700">✚</span>
          DocDuniya
        </Link>
        <div className="relative">
          <h2 className="text-4xl font-extrabold leading-tight">Healthcare that&apos;s simple, secure and personal.</h2>
          <ul className="mt-8 space-y-4">
            {points.map((p) => (
              <li key={p.text} className="flex items-center gap-3 text-teal-50">
                <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">{p.icon}</span>
                {p.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-teal-100">© 2026 DocDuniya. All rights reserved.</p>
      </aside>

      <main className="flex flex-col justify-center px-4 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-8 flex items-center gap-2 text-xl font-bold text-slate-900 lg:hidden">
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-xl bg-teal-600 text-lg text-white">✚</span>
            Doc<span className="-ml-2 text-teal-600">Duniya</span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-slate-600 sm:text-base">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-sm text-slate-600">{footer}</div>}
        </div>
      </main>
    </div>
  );
}

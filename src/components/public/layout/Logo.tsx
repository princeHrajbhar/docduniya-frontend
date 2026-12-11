import Link from "next/link";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2 text-xl font-bold" aria-label="DocDuniya home">
      <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-xl bg-teal-600 text-lg text-white">
        ✚
      </span>
      <span className={light ? "text-white" : "text-slate-900"}>
        Doc<span className={light ? "text-teal-300" : "text-teal-600"}>Duniya</span>
      </span>
    </Link>
  );
}

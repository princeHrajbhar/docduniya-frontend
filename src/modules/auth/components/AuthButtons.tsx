import Link from "next/link";

export function AuthButtons() {
  return (
    <div className="flex items-center gap-2">
      <Link href="/login" className="rounded-xl px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">
        Login
      </Link>
      <Link href="/signup" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
        Sign Up
      </Link>
    </div>
  );
}

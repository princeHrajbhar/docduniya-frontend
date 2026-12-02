import { Suspense } from "react";
import { Skeleton } from "@/shared/components/ui/primitives";
import { LoginForm } from "./LoginForm";

type Search = Promise<Record<string, string | string[] | undefined>>;
type Area = "any" | "patient" | "doctor" | "admin";

export function AuthFallback() {
  return (
    <div className="w-full max-w-lg space-y-4" aria-busy="true">
      <Skeleton className="h-10 w-1/2 opacity-20" />
      <Skeleton className="h-12 w-full opacity-20" />
      <Skeleton className="h-12 w-full opacity-20" />
    </div>
  );
}

/** Login screens read ?next= and notices from the URL, so they render per request. */
export function LoginPage({ area, searchParams }: { area: Area; searchParams: Search }) {
  return (
    <Suspense fallback={<AuthFallback />}>
      <LoginWithParams area={area} searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginWithParams({ area, searchParams }: { area: Area; searchParams: Search }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  const notice = sp.expired ? "expired" : sp.reset ? "reset" : undefined;
  return <LoginForm area={area} next={next} notice={notice} />;
}

"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { PORTAL_HOME, PORTAL_LABELS, routes, type Portal } from "@/core/auth/portals";
import { selectSessionStatus } from "@/core/auth/sessionSlice";
import { useNotify } from "@/core/notifications/useNotify";
import { useAppSelector } from "@/core/store/hooks";
import { FullPageLoader } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import { useMeQuery } from "../api";

type AuthGateProps = {
  /** Required portal; omit for pages any signed-in user may see. */
  portal?: Portal;
  children: ReactNode;
  /** Render even when the user must change their password (the change-password page). */
  allowPasswordChange?: boolean;
};

/**
 * Renders children only for a signed-in user of the given portal. Every protected layout is
 * wrapped in one. This is UX, not the security boundary: the backend authorises every request.
 */
export function AuthGate({ portal, children, allowPasswordChange = false }: AuthGateProps) {
  const router = useRouter();
  const pathname = usePathname();
  const notify = useNotify();
  const status = useAppSelector(selectSessionStatus);
  const { data: user, error, isError, refetch } = useMeQuery(undefined, { skip: status === "signedOut" || status === "expired" });

  const unauthenticated = status === "signedOut" || status === "expired" || (isError && (error as { status?: number })?.status === 401);
  const wrongPortal = Boolean(user && portal && user.portal !== portal);
  const mustChange = Boolean(user?.mustChangePassword && !allowPasswordChange);

  useEffect(() => {
    if (unauthenticated) {
      // Come back here after signing in, unless the user chose to sign out.
      router.replace(routes.login(portal ?? "patient", { next: status === "signedOut" || !portal ? undefined : pathname }));
    } else if (user && portal && wrongPortal) {
      notify.warning(`That area is for ${PORTAL_LABELS[portal].toLowerCase()} accounts`, "We've taken you to your own dashboard.");
      router.replace(PORTAL_HOME[user.portal]);
    } else if (mustChange) {
      router.replace(routes.changePassword);
    }
  }, [unauthenticated, wrongPortal, mustChange, user, portal, pathname, router, status, notify]);

  if (user && !wrongPortal && !mustChange) return <>{children}</>;
  if (isError && !unauthenticated) return <ErrorState error={error} onRetry={refetch} title="We couldn't load your account" className="min-h-[60vh] justify-center" />;
  return <FullPageLoader label="Checking your session" />;
}

"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { routes, type Portal } from "@/core/auth/portals";
import { signedOut } from "@/core/auth/session.events";
import { useNotify } from "@/core/notifications/useNotify";
import { useAppDispatch } from "@/core/store/hooks";
import { useLogoutAllMutation, useLogoutMutation } from "../api";

/** Signs out (this device or every device), clears cached data and returns to the login. */
export function useSignOut(portal: Portal) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const notify = useNotify();
  const [logout] = useLogoutMutation();
  const [logoutAll] = useLogoutAllMutation();
  const [pending, setPending] = useState(false);

  const finish = useCallback(
    (message: string) => {
      router.replace(routes.login(portal));
      dispatch(signedOut({ origin: "local" }));
      notify.success(message);
    },
    [dispatch, notify, portal, router],
  );

  const signOut = useCallback(async () => {
    setPending(true);
    // Even if the server call fails, the local session is cleared; cookies expire on their own.
    await logout().unwrap().catch(() => undefined);
    finish("You've been signed out");
    setPending(false);
  }, [finish, logout]);

  const signOutEverywhere = useCallback(async () => {
    setPending(true);
    try {
      await logoutAll().unwrap();
      finish("Signed out of all devices");
    } catch (error) {
      notify.error(error, "Couldn't sign out of all devices");
    } finally {
      setPending(false);
    }
  }, [finish, logoutAll, notify]);

  return { signOut, signOutEverywhere, pending };
}

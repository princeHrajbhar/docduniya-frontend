"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { baseApi } from "@/core/api/baseApi";
import { PORTAL_HOME, routes, type Portal } from "@/core/auth/portals";
import { safeNextPath } from "@/core/security/redirect";
import { useAppDispatch } from "@/core/store/hooks";
import { authApi } from "../api";

/**
 * After the backend has set the session cookies: drop any cached data from a previous
 * session, load the user and send them to the right place.
 */
export function useCompleteSignIn() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  return useCallback(
    async (portal: Portal, next?: string | null) => {
      dispatch(baseApi.util.resetApiState());
      const user = await dispatch(authApi.endpoints.me.initiate(undefined, { forceRefetch: true })).unwrap();
      if (user.mustChangePassword) {
        router.replace(routes.changePassword);
        return user;
      }
      const home = PORTAL_HOME[user.portal];
      router.replace(user.portal === portal ? safeNextPath(next, portal, home) : home);
      router.refresh();
      return user;
    },
    [dispatch, router],
  );
}

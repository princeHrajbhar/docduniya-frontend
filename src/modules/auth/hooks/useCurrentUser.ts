"use client";

import { selectCurrentUser } from "@/core/auth/sessionSlice";
import { can, type Permission } from "@/core/auth/types";
import { useAppSelector } from "@/core/store/hooks";

export function useCurrentUser() {
  return useAppSelector(selectCurrentUser);
}

export function usePermission(permission: Permission): boolean {
  return can(useCurrentUser(), permission);
}

export function useHasRole(roles: readonly string[]): boolean {
  const user = useCurrentUser();
  return Boolean(user && roles.includes(user.role));
}

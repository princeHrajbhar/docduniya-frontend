"use client";

import type { ReactNode } from "react";
import type { Permission } from "@/core/auth/types";
import { AccessDenied } from "@/components/ui/States";
import { usePermission } from "../hooks/useCurrentUser";

/** Page-level permission check. The backend enforces the same permission on its endpoints. */
export function RequirePermission({ permission, children }: { permission: Permission; children: ReactNode }) {
  return usePermission(permission) ? <>{children}</> : <AccessDenied />;
}

/** Inline variant: renders children only when allowed (for buttons, menu items, widgets). */
export function Can({ permission, children, fallback = null }: { permission: Permission; children: ReactNode; fallback?: ReactNode }) {
  return usePermission(permission) ? <>{children}</> : <>{fallback}</>;
}

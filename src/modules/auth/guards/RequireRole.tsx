"use client";

import type { ReactNode } from "react";
import { CLINICAL_ADMIN_ROLES } from "@/core/auth/types";
import { AccessDenied } from "@/components/ui/States";
import { useHasRole } from "../hooks/useCurrentUser";

/** Page-level role check for endpoints the backend restricts by exact role. */
export function RequireRole({ roles = CLINICAL_ADMIN_ROLES, children }: { roles?: readonly string[]; children: ReactNode }) {
  return useHasRole(roles) ? <>{children}</> : <AccessDenied message="Only administrators can open this section." />;
}

import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { requireSession } from "@/shared/lib/session";
import type { Role } from "@/shared/types/auth";
import { StoreProvider } from "@/store/StoreProvider";
import { WorkspaceShell } from "./components/WorkspaceShell";

/** Sidebar + top bar workspace shared by the admin, doctor and patient areas. */
export function DashboardShell({ role, children }: { role: Role; children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen flex-1 bg-brand-50" aria-busy="true" />}>
      <SessionShell role={role}>{children}</SessionShell>
    </Suspense>
  );
}

async function SessionShell({ role, children }: { role: Role; children: ReactNode }) {
  const session = await requireSession(role);
  // Doctors and patients finish registration before they get a workspace.
  if ((role === "doctor" && !session.doctorId) || (role === "patient" && !session.patientId)) redirect(`/onboarding/${role}`);
  return (
    <StoreProvider session={session}>
      <WorkspaceShell role={role} name={session.name} email={session.email} accountRole={session.accountRole ?? role} permissions={session.permissions ?? []}>
        {/* Screens read the URL, so they render inside their own boundary. */}
        <Suspense>{children}</Suspense>
      </WorkspaceShell>
    </StoreProvider>
  );
}

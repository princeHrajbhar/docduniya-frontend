import { Suspense, type ReactNode } from "react";
import { requireSession } from "@/shared/lib/session";
import type { Role } from "@/shared/types/auth";
import { StoreProvider } from "@/store/StoreProvider";
import { ProfileGate } from "./components/ProfileGate";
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
  // New doctors and patients get the dashboard at once and create their profile inside it.
  const needsProfile = (role === "doctor" && !session.doctorId) || (role === "patient" && !session.patientId);
  return (
    // Keyed so the store is rebuilt once the profile exists.
    <StoreProvider key={needsProfile ? "new" : "ready"} session={session}>
      <WorkspaceShell role={role} name={session.name} email={session.email} accountRole={session.accountRole ?? role} permissions={session.permissions ?? []}>
        {/* Screens read the URL, so they render inside their own boundary. */}
        <Suspense>
          {needsProfile ? <ProfileGate role={role} email={session.email}>{children}</ProfileGate> : children}
        </Suspense>
      </WorkspaceShell>
    </StoreProvider>
  );
}

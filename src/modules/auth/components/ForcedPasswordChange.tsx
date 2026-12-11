"use client";

import { useRouter } from "next/navigation";
import { PORTAL_HOME } from "@/core/auth/portals";
import { useAppDispatch } from "@/core/store/hooks";
import { authApi } from "../api";
import { AuthGate } from "../guards/AuthGate";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { AuthLayout } from "./AuthLayout";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { FormAlert } from "./FormAlert";

/** Shown when an account must replace a temporary password before using the app. */
export function ForcedPasswordChange() {
  return (
    <AuthGate allowPasswordChange>
      <Content />
    </AuthGate>
  );
}

function Content() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useCurrentUser();

  const onChanged = async () => {
    const fresh = await dispatch(authApi.endpoints.me.initiate(undefined, { forceRefetch: true })).unwrap().catch(() => null);
    router.replace(PORTAL_HOME[(fresh ?? user)?.portal ?? "patient"]);
  };

  return (
    <AuthLayout title="Change your password" subtitle={user?.email}>
      {user?.mustChangePassword && (
        <div className="mb-6">
          <FormAlert tone="info">Your account was set up with a temporary password. Choose your own password to continue.</FormAlert>
        </div>
      )}
      <ChangePasswordForm onChanged={onChanged} />
    </AuthLayout>
  );
}

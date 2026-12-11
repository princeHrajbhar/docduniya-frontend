import type { Metadata } from "next";
import { AuthLayout } from "@/modules/auth/components/AuthLayout";
import { ResetPasswordForm } from "@/modules/auth/components/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set a new password – DocDuniya",
  // The URL carries a one-time token: never send it to other sites.
  referrer: "no-referrer",
};

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const query = await searchParams;
  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong password you haven't used before.">
      <ResetPasswordForm token={first(query.token)} email={first(query.email).trim().toLowerCase()} />
    </AuthLayout>
  );
}

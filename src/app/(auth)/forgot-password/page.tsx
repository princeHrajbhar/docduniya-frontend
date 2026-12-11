import type { Metadata } from "next";
import Link from "next/link";
import { isPortal, routes } from "@/core/auth/portals";
import { AuthLayout } from "@/modules/auth/components/AuthLayout";
import { ForgotPasswordForm } from "@/modules/auth/components/ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot password – DocDuniya" };

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/forgot-password">) {
  const portalParam = (await searchParams).portal;
  const portal = isPortal(portalParam) ? portalParam : "patient";
  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your account email and we'll send you a secure link to reset it."
      footer={<Link href={routes.login(portal)} className="font-semibold text-teal-700 hover:underline">Back to sign in</Link>}
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}

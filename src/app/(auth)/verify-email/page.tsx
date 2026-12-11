import type { Metadata } from "next";
import Link from "next/link";
import { isPortal, routes } from "@/core/auth/portals";
import { ButtonLink } from "@/components/ui/Button";
import { AuthLayout } from "@/modules/auth/components/AuthLayout";
import { FormAlert } from "@/modules/auth/components/FormAlert";
import { VerifyEmailForm } from "@/modules/auth/components/VerifyEmailForm";

export const metadata: Metadata = { title: "Verify your email – DocDuniya" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  const query = await searchParams;
  const email = first(query.email).trim().toLowerCase();
  const portalParam = first(query.portal);
  const portal = isPortal(portalParam) ? portalParam : "patient";
  const justSent = first(query.sent) === "1";
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;

  return (
    <AuthLayout
      title="Verify your email"
      subtitle={
        validEmail ? (
          justSent ? (
            <>Enter the 6-digit code we sent to <strong className="break-all text-slate-900">{email}</strong>. It&apos;s valid for 5 minutes.</>
          ) : (
            <>Your account <strong className="break-all text-slate-900">{email}</strong> isn&apos;t verified yet. Send yourself a code, then enter it below.</>
          )
        ) : undefined
      }
      footer={<Link href={routes.login(portal)} className="font-semibold text-teal-700 hover:underline">Back to sign in</Link>}
    >
      {validEmail ? (
        <VerifyEmailForm email={email} portal={portal} justSent={justSent} />
      ) : (
        <div className="space-y-5">
          <FormAlert>This verification link is missing an email address. Sign in again to get a new code.</FormAlert>
          <ButtonLink href={routes.login(portal)} size="lg" className="w-full">Go to sign in</ButtonLink>
        </div>
      )}
    </AuthLayout>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isPortal, routes, type Portal } from "@/core/auth/portals";
import { AuthLayout } from "@/modules/auth/components/AuthLayout";
import { LoginForm } from "@/modules/auth/components/LoginForm";
import { PortalSwitch } from "@/modules/auth/components/PortalSwitch";

const copy: Record<Portal, { title: string; subtitle: string }> = {
  patient: { title: "Welcome back", subtitle: "Sign in to book appointments and manage your health profile." },
  doctor: { title: "Doctor sign in", subtitle: "Manage your practice, appointments and patient reviews." },
  admin: { title: "Staff sign in", subtitle: "Restricted to authorised DocDuniya staff. All activity is logged." },
};

export const metadata: Metadata = { title: "Sign in – DocDuniya" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function LoginPage({ params, searchParams }: PageProps<"/login/[portal]">) {
  const { portal } = await params;
  if (!isPortal(portal)) notFound();
  const query = await searchParams;

  return (
    <AuthLayout
      title={copy[portal].title}
      subtitle={copy[portal].subtitle}
      footer={
        portal !== "admin" && (
          <>
            New to DocDuniya?{" "}
            <Link href={routes.register(portal)} className="font-semibold text-teal-700 hover:underline">Create an account</Link>
          </>
        )
      }
    >
      {portal !== "admin" && <PortalSwitch active={portal} mode="login" />}
      <LoginForm portal={portal} next={first(query.next)} initialEmail={first(query.email)} />
    </AuthLayout>
  );
}

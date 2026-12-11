import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isSignupPortal, routes } from "@/core/auth/portals";
import { AuthLayout } from "@/modules/auth/components/AuthLayout";
import { PortalSwitch } from "@/modules/auth/components/PortalSwitch";
import { RegisterForm } from "@/modules/auth/components/RegisterForm";

export const metadata: Metadata = { title: "Create account – DocDuniya" };

export default async function RegisterPage({ params }: PageProps<"/register/[portal]">) {
  const { portal } = await params;
  // Admin accounts are only created by a super-admin, never through public sign-up.
  if (!isSignupPortal(portal)) notFound();

  return (
    <AuthLayout
      title={portal === "doctor" ? "Join as a doctor" : "Create your account"}
      subtitle={portal === "doctor" ? "Reach more patients and manage your practice in one place." : "Book trusted doctors and keep your health records in one place."}
      footer={
        <>
          Already have an account?{" "}
          <Link href={routes.login(portal)} className="font-semibold text-teal-700 hover:underline">Sign in</Link>
        </>
      }
    >
      <PortalSwitch active={portal} mode="register" />
      <RegisterForm portal={portal} />
    </AuthLayout>
  );
}

import type { Metadata } from "next";
import { ForcedPasswordChange } from "@/modules/auth/components/ForcedPasswordChange";

export const metadata: Metadata = { title: "Change your password – DocDuniya", robots: { index: false, follow: false } };

export default function ChangePasswordPage() {
  return <ForcedPasswordChange />;
}

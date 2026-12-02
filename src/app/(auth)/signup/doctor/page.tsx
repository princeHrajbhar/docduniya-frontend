import { SignupForm } from "@/modules/auth/components/SignupForm";

export const metadata = { title: "Doctor registration – DocDuniya" };

export default function DoctorSignupPage() {
  return <SignupForm kind="doctor" />;
}

import { SignupForm } from "@/modules/auth/components/SignupForm";

export const metadata = { title: "Patient registration – DocDuniya" };

export default function PatientSignupPage() {
  return <SignupForm kind="patient" />;
}

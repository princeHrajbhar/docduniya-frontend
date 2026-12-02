import { LoginPage } from "@/modules/auth/components/LoginPage";

export const metadata = { title: "Patient sign in – DocDuniya" };

export default function PatientLoginPage({ searchParams }: PageProps<"/login/patient">) {
  return <LoginPage area="patient" searchParams={searchParams} />;
}

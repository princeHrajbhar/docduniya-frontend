import { LoginPage } from "@/modules/auth/components/LoginPage";

export const metadata = { title: "Admin sign in – DocDuniya" };

export default function AdminLoginPage({ searchParams }: PageProps<"/login/admin">) {
  return <LoginPage area="admin" searchParams={searchParams} />;
}

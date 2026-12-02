import { LoginPage } from "@/modules/auth/components/LoginPage";

export const metadata = { title: "Sign in – DocDuniya" };

export default function SignInPage({ searchParams }: PageProps<"/login">) {
  return <LoginPage area="any" searchParams={searchParams} />;
}

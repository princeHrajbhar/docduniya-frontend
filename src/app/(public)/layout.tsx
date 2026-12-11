import { SiteFooter } from "@/components/public/layout/SiteFooter";
import { SiteHeader } from "@/components/public/layout/SiteHeader";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}

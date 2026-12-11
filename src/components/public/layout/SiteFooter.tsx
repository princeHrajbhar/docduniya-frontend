import Link from "next/link";
import { footerLinks, siteConfig } from "../data/site";
import { Container } from "../ui/Container";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="bg-slate-900 text-sm text-slate-400">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo light />
          <p className="mt-4 max-w-xs">{siteConfig.tagline} In-clinic visits and video consultations, all in one place.</p>
        </div>

        {footerLinks.map((group) => (
          <div key={group.title}>
            <p className="font-semibold text-white">{group.title}</p>
            <ul className="mt-4 space-y-2">
              {group.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <p className="font-semibold text-white">Get in touch</p>
          <ul className="mt-4 space-y-2">
            <li>
              <a href={`mailto:${siteConfig.email}`} className="break-all transition-colors hover:text-white">
                {siteConfig.email}
              </a>
            </li>
            <li>
              <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`} className="transition-colors hover:text-white">
                {siteConfig.phone}
              </a>
            </li>
            <li>{siteConfig.hours}</li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-slate-800">
        <Container className="flex flex-col items-center justify-between gap-2 py-6 text-center sm:flex-row sm:text-left">
          <p>© 2026 {siteConfig.name}. All rights reserved.</p>
          <p>Made with care in India 🇮🇳</p>
        </Container>
      </div>
    </footer>
  );
}

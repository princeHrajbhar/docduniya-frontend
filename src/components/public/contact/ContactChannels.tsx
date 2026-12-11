import { siteConfig } from "../data/site";
import { Container } from "../ui/Container";

const channels = [
  { icon: "📞", title: "Call us", value: siteConfig.phone, note: siteConfig.hours, href: `tel:${siteConfig.phone.replace(/\s/g, "")}` },
  { icon: "✉️", title: "Email us", value: siteConfig.email, note: "We reply within 2 working hours", href: `mailto:${siteConfig.email}` },
  { icon: "💬", title: "WhatsApp", value: siteConfig.whatsapp, note: "Chat with our care team", href: `https://wa.me/${siteConfig.whatsapp.replace(/\D/g, "")}` },
  { icon: "📍", title: "Visit us", value: "Bengaluru head office", note: "Prestige Tech Park, ORR", href: "#offices" },
];

/** 2. Quick ways to reach us, overlapping the hero. */
export function ContactChannels() {
  return (
    <section aria-label="Ways to reach us" className="relative z-10 -mt-10 sm:-mt-12">
      <Container className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {channels.map((c) => (
          <a
            key={c.title}
            href={c.href}
            className="group rounded-2xl bg-white p-6 shadow-lg ring-1 ring-slate-200 transition hover:-translate-y-1 hover:ring-teal-300"
          >
            <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-xl bg-teal-50 text-2xl">{c.icon}</span>
            <h2 className="mt-4 font-semibold text-slate-900">{c.title}</h2>
            <p className="mt-1 break-words font-medium text-teal-700 group-hover:underline">{c.value}</p>
            <p className="mt-1 text-sm text-slate-500">{c.note}</p>
          </a>
        ))}
      </Container>
    </section>
  );
}

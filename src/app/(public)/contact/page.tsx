import type { Metadata } from "next";
import { ContactChannels } from "@/components/public/contact/ContactChannels";
import { ContactCta } from "@/components/public/contact/ContactCta";
import { ContactFaq } from "@/components/public/contact/ContactFaq";
import { ContactFormSection } from "@/components/public/contact/ContactFormSection";
import { ContactHero } from "@/components/public/contact/ContactHero";
import { ContactMap } from "@/components/public/contact/ContactMap";
import { ContactOffices } from "@/components/public/contact/ContactOffices";
import { ContactSupportHours } from "@/components/public/contact/ContactSupportHours";

export const metadata: Metadata = {
  title: "Contact Us – DocDuniya",
  description: "Get in touch with the DocDuniya care team by phone, email, WhatsApp or the contact form.",
};

export default function ContactPage() {
  return (
    <>
      <ContactHero />
      <ContactChannels />
      <ContactFormSection />
      <ContactOffices />
      <ContactMap />
      <ContactSupportHours />
      <ContactFaq />
      <ContactCta />
    </>
  );
}

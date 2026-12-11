import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "./Container";

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumb: string;
  children?: ReactNode;
};

/** Banner at the top of inner pages (About, Contact, Find a Doctor). */
export function PageHero({ eyebrow, title, description, breadcrumb, children }: Props) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-teal-600 via-teal-700 to-cyan-900 text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl" />
      <Container className="relative py-14 sm:py-20">
        <nav aria-label="Breadcrumb" className="text-sm text-teal-100">
          <Link href="/" className="hover:text-white">Home</Link>
          <span className="mx-2" aria-hidden="true">/</span>
          <span aria-current="page" className="text-white">{breadcrumb}</span>
        </nav>
        <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-cyan-200">{eyebrow}</p>
        <h1 className="mt-2 max-w-3xl text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-base text-teal-50/90 sm:text-lg">{description}</p>
        {children}
      </Container>
    </section>
  );
}

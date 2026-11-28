import type { Metadata } from "next";
import { LegalPage } from "@/components/shop/legal-page";
import { siteConfig } from "@/lib/content";

const page = siteConfig.legal.terms;

export const metadata: Metadata = {
  title: page.title,
  alternates: { canonical: "/terms" },
};

export default function Page() {
  return <LegalPage title={page.title} sections={page.sections} />;
}

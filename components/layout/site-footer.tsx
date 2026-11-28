import Link from "next/link";
import { toJalaali } from "jalaali-js";
import { FaWhatsapp, FaInstagram, FaTelegram } from "react-icons/fa";
import { Logo } from "@/components/shared/logo";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { siteConfig } from "@/lib/content";
import { toPersianDigits } from "@/lib/format";

function Column({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div className="flex flex-col gap-2 lg:col-span-2">
      <span className="mb-1 text-xs font-medium text-body">{title}</span>
      {links.map((l) => (
        <Link key={l.href + l.label} href={l.href} className="text-[13px] text-ink-soft hover:underline">
          {l.label}
        </Link>
      ))}
    </div>
  );
}

export function SiteFooter() {
  const year = toJalaali(new Date()).jy;
  const { contact, social, nav, site, home } = siteConfig;

  const socialLinks = [
    { href: social.instagram, label: "اینستاگرام", Icon: FaInstagram },
    { href: social.telegram, label: "تلگرام", Icon: FaTelegram },
    { href: social.whatsapp, label: "واتساپ", Icon: FaWhatsapp },
  ].filter((s) => s.href);

  return (
    <footer className="border-t border-line bg-sand">
      <div className="mx-auto grid w-full max-w-[1280px] gap-8 px-4 py-8 lg:grid-cols-12 lg:gap-6 lg:px-8">
        <div className="flex flex-col gap-3 lg:col-span-4">
          <Logo />
          <p className="max-w-xs text-[13px] leading-7 text-body">{site.shortDescription}</p>
          {socialLinks.length > 0 && (
            <div className="flex gap-2">
              {socialLinks.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-sm border border-line text-ink-soft transition-colors hover:border-ink"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          )}
        </div>

        <Column title="فروشگاه" links={nav.footerShop} />
        <Column title="خدمات مشتریان" links={nav.footerCare} />

        <div className="flex flex-col gap-3 lg:col-span-4">
          <span className="text-xs font-medium text-body">{home.newsletter.title}</span>
          <p className="text-[13px] text-body">{home.newsletter.text}</p>
          <NewsletterForm placeholder={home.newsletter.placeholder} cta={home.newsletter.cta} />
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4 text-xs text-body lg:px-8">
          <span>
            © {toPersianDigits(year)} {site.name}. تمامی حقوق محفوظ است.
          </span>
          <span className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {nav.footerCompany.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-ink-soft hover:underline">
                {l.label}
              </Link>
            ))}
            <a href={contact.phoneHref} dir="ltr" className="hover:text-ink-soft">
              {contact.phone}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}

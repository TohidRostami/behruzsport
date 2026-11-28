import { FaWhatsapp } from "react-icons/fa";
import { siteConfig } from "@/lib/content";

/** Floating support link. Shown only when a WhatsApp number is set in content/site-config.json. */
export function WhatsAppButton() {
  const number = siteConfig.contact.whatsapp.replace(/\D/g, "");
  if (!number) return null;

  const message = `سلام، سوالی درباره‌ی محصولات ${siteConfig.site.name} دارم.`;
  const href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="پشتیبانی در واتساپ"
      title="سوالی دارید؟ در واتساپ بپرسید"
      className="fixed bottom-4 left-4 z-40 flex size-12 items-center justify-center rounded-sm border border-line bg-white text-ink transition-colors duration-[120ms] hover:border-ink hover:bg-ink hover:text-white"
    >
      <FaWhatsapp size={24} />
    </a>
  );
}

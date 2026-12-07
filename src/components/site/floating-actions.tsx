import { MessageCircle, Phone, CalendarCheck } from "lucide-react";
import Link from "next/link";
import { getSettings } from "@/cms/public";

/** Desktop: floating WhatsApp button. Mobile: sticky bottom bar with Call, WhatsApp, Book. */
export async function FloatingActions() {
  const s = await getSettings();
  const wa = `https://wa.me/${s.contact.whatsapp}?text=${encodeURIComponent(s.contact.whatsappMessage)}`;
  return (
    <>
      <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" data-track="whatsapp_float"
        className="fixed bottom-6 right-6 z-40 hidden size-14 place-items-center rounded-full bg-[#128C4A] text-white shadow-lift transition-transform duration-300 hover:scale-110 md:grid">
        <MessageCircle size={26} aria-hidden />
      </a>
      <nav aria-label="Quick contact" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid grid-cols-3">
          <li><a href={`tel:${s.contact.phoneTel}`} data-track="mobilebar_call" className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-bold text-ink"><Phone size={20} aria-hidden />Call</a></li>
          <li><a href={wa} target="_blank" rel="noopener noreferrer" data-track="mobilebar_whatsapp" className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-bold text-[#0f7a41]"><MessageCircle size={20} aria-hidden />WhatsApp</a></li>
          <li><Link href="/contact" data-track="mobilebar_book" className="flex min-h-14 flex-col items-center justify-center gap-0.5 bg-brand-deep text-xs font-bold text-white"><CalendarCheck size={20} aria-hidden />Book repair</Link></li>
        </ul>
      </nav>
    </>
  );
}

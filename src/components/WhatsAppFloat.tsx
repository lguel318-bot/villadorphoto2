import { MessageCircle } from 'lucide-react';
import { STUDIO_CONTACT } from '../data/studio';

interface WhatsAppFloatProps {
  liftForPrivacyBar?: boolean;
  whatsappNumber?: string;
}

export function WhatsAppFloat({
  liftForPrivacyBar = false,
  whatsappNumber = STUDIO_CONTACT.whatsappNumber,
}: WhatsAppFloatProps) {
  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Olá, Giovanna! Gostaria de consultar disponibilidade e orçamento da Villardo Photo.'
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar pelo WhatsApp"
      title="Falar no WhatsApp"
      className={`fixed right-5 z-30 inline-flex h-12 w-12 items-center justify-center bg-[#1B1A18] text-[#EDE9E3] border border-[#EDE9E3]/20 shadow-[0_6px_20px_rgba(27,26,24,0.28)] hover:bg-[#34302B] hover:scale-[1.04] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#1F1D1A] focus-visible:outline-offset-2 ${
        liftForPrivacyBar ? 'bottom-44 sm:bottom-24' : 'bottom-24'
      }`}
    >
      <MessageCircle className="w-5 h-5 stroke-[1.6]" aria-hidden="true" />
    </a>
  );
}

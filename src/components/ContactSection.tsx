import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Copy, Instagram, Mail, MessageCircle, Phone } from 'lucide-react';

import type { LegalTab } from './LegalModal';
import type { SiteConfig } from '../lib/siteStore';

interface ContactSectionProps {
  config: SiteConfig;
  selectedService: string;
  onServiceChange: (service: string) => void;
  onOpenLegal: (tab: LegalTab) => void;
  onRecordInquiry: (data: {
    name: string;
    email: string;
    phone: string;
    service: string;
    eventDate: string;
    location: string;
    message: string;
  }) => void;
}

interface InquirySubmission {
  name: string;
  email: string;
  phone: string;
  service: string;
  eventDate: string;
  location: string;
  message: string;
  createdAt: string;
}

const STORAGE_KEY = 'villardo_photo_last_inquiry';

export function ContactSection({
  config,
  selectedService,
  onServiceChange,
  onOpenLegal,
  onRecordInquiry,
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [submitted, setSubmitted] = useState<InquirySubmission | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as InquirySubmission) : null;
    } catch {
      return null;
    }
  });

  const handleCopy = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setCopiedField(null);
    }
  };

  const buildSummaryText = (data: {
    name: string;
    email: string;
    phone: string;
    service: string;
    eventDate: string;
    location: string;
    message: string;
  }) => {
    const lines = [
      `Olá, Giovanna! Gostaria de conversar sobre fotografia com a Villardo Photo.`,
      ``,
      `Nome: ${data.name}`,
      `E-mail: ${data.email}`,
      data.phone ? `Telefone/WhatsApp: ${data.phone}` : '',
      `Serviço de interesse: ${data.service}`,
      data.eventDate ? `Data prevista: ${data.eventDate}` : '',
      data.location ? `Local/Cidade: ${data.location}` : '',
      data.message ? `Detalhes: ${data.message}` : '',
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim()) {
      setErrorMsg('Informe seu nome e e-mail.');
      return;
    }
    if (!acceptedPrivacy) {
      setErrorMsg('Confirme que leu a Política de Privacidade.');
      return;
    }
    setErrorMsg('');

    const payload: InquirySubmission = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      service:
        selectedService || config.services[0]?.inquiryValue || 'Casamento Completo',
      eventDate: eventDate.trim(),
      location: location.trim(),
      message: message.trim(),
      createdAt: new Date().toLocaleDateString('pt-BR'),
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }

    onRecordInquiry({
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      service: payload.service,
      eventDate: payload.eventDate,
      location: payload.location,
      message: payload.message,
    });

    setSubmitted(payload);
  };

  const activeMailtoHref = (data: InquirySubmission) => {
    const subject = encodeURIComponent(
      `Orçamento ${config.brandName} — ${data.service} (${data.name})`
    );
    const body = encodeURIComponent(buildSummaryText(data));
    return `mailto:${config.email}?subject=${subject}&body=${body}`;
  };

  const activeWhatsappHref = (data: InquirySubmission) => {
    const text = encodeURIComponent(buildSummaryText(data));
    return `https://wa.me/${config.whatsappNumber}?text=${text}`;
  };

  return (
    <section
      id="contato"
      aria-labelledby="contato-heading"
      className="px-5 sm:px-8 lg:px-12 py-16 md:py-24 border-t border-[#1F1D1A]/12"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left: Direct contact info */}
        <div className="lg:col-span-5">
          <p className="text-[12px] tracking-[0.14em] text-[#5C564E] mb-2 tabular-nums">
            06 · Contato
          </p>
          <h2
            id="contato-heading"
            className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-normal text-[#1F1D1A]"
          >
            Fale conosco
          </h2>

          <div className="mt-8 border-t border-[#1F1D1A]/12 divide-y divide-[#1F1D1A]/12">
            {/* Email */}
            <div className="py-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="block text-[12px] text-[#5C564E] mb-1">E-mail</span>
                <a
                  href={`mailto:${config.email}`}
                  className="inline-flex items-center gap-2 text-[15px] text-[#1F1D1A] hover:opacity-70 transition-opacity break-all"
                >
                  <Mail className="w-4 h-4 shrink-0 text-[#5C564E]" aria-hidden="true" />
                  <span>{config.email}</span>
                </a>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(config.email, 'email')}
                aria-label="Copiar e-mail de contato"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] tracking-[0.06em] border border-[#1F1D1A]/16 text-[#1F1D1A] hover:bg-[#1F1D1A]/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedField === 'email' ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>

            {/* Phone / WhatsApp */}
            <div className="py-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="block text-[12px] text-[#5C564E] mb-1">
                  WhatsApp
                </span>
                <a
                  href={`tel:${config.phoneRaw}`}
                  className="inline-flex items-center gap-2 text-[15px] text-[#1F1D1A] hover:opacity-70 transition-opacity tabular-nums"
                >
                  <Phone className="w-4 h-4 shrink-0 text-[#5C564E]" aria-hidden="true" />
                  <span>{config.phoneDisplay}</span>
                </a>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(config.phoneDisplay, 'phone')}
                aria-label="Copiar número de telefone"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] tracking-[0.06em] border border-[#1F1D1A]/16 text-[#1F1D1A] hover:bg-[#1F1D1A]/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedField === 'phone' ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>

            {/* Instagram */}
            <div className="py-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="block text-[12px] text-[#5C564E] mb-1">
                  Instagram
                </span>
                <a
                  href={config.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[15px] text-[#1F1D1A] hover:opacity-70 transition-opacity"
                >
                  <Instagram className="w-4 h-4 shrink-0 text-[#5C564E]" aria-hidden="true" />
                  <span>{config.handle}</span>
                </a>
              </div>
              <a
                href={config.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] tracking-[0.06em] border border-[#1F1D1A]/16 text-[#1F1D1A] hover:bg-[#1F1D1A]/5 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Abrir</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-7">
            <a
              href={`https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(
                `Olá! Gostaria de um orçamento da ${config.brandName}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3 text-[12px] font-medium tracking-[0.08em] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chamar no WhatsApp</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Right: Inquiry Form */}
        <div className="lg:col-span-7 bg-[#F4F1EC] border border-[#1F1D1A]/12 p-6 sm:p-8">
          {submitted ? (
            <div className="flex flex-col gap-5 py-4">
              <h3 className="font-serif text-[30px] leading-[1.12] text-[#1F1D1A]">
                Obrigada, {submitted.name.split(' ')[0]}.
              </h3>
              <p className="text-[14.5px] text-[#4C4740]">
                Mensagem pronta para <strong>{submitted.service}</strong>.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={activeWhatsappHref(submitted)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 text-[12px] font-medium tracking-[0.08em] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={activeMailtoHref(submitted)}
                  className="inline-flex items-center gap-2 px-6 py-3 text-[12px] font-medium tracking-[0.08em] border border-[#1F1D1A] text-[#1F1D1A] hover:bg-[#1F1D1A]/6 transition-colors whitespace-nowrap"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>E-mail</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => setSubmitted(null)}
                className="self-start mt-2 text-[12.5px] text-[#5C564E] underline underline-offset-4 hover:text-[#1F1D1A] cursor-pointer"
              >
                Nova mensagem
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-[12px] text-[#3B3732] mb-1.5">
                    Nome *
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] placeholder:text-[#5C564E]/65 focus:outline-none focus:border-[#1F1D1A] transition-colors"
                  />
                </label>

                <label className="block">
                  <span className="block text-[12px] text-[#3B3732] mb-1.5">
                    E-mail *
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@email.com"
                    className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] placeholder:text-[#5C564E]/65 focus:outline-none focus:border-[#1F1D1A] transition-colors"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-[12px] text-[#3B3732] mb-1.5">
                    Serviço
                  </span>
                  <select
                    value={selectedService}
                    onChange={(e) => onServiceChange(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A] transition-colors"
                  >
                    {config.services.map((service) => (
                      <option key={service.id} value={service.inquiryValue}>
                        {service.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block text-[12px] text-[#3B3732] mb-1.5">
                    Data prevista
                  </span>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A] transition-colors tabular-nums"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-[12px] text-[#3B3732] mb-1.5">
                    WhatsApp
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(24) 99999-9999"
                    className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] placeholder:text-[#5C564E]/65 focus:outline-none focus:border-[#1F1D1A] transition-colors tabular-nums"
                  />
                </label>

                <label className="block">
                  <span className="block text-[12px] text-[#3B3732] mb-1.5">
                    Local
                  </span>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Cidade"
                    className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] placeholder:text-[#5C564E]/65 focus:outline-none focus:border-[#1F1D1A] transition-colors"
                  />
                </label>
              </div>

              <label className="block">
                <span className="block text-[12px] text-[#3B3732] mb-1.5">
                  Mensagem
                </span>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Opcional"
                  className="w-full p-3 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] placeholder:text-[#5C564E]/65 focus:outline-none focus:border-[#1F1D1A] transition-colors resize-none"
                />
              </label>

              <label className="flex items-start gap-2.5 text-[12px] leading-snug text-[#4C4740] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={acceptedPrivacy}
                  onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#1F1D1A] shrink-0 cursor-pointer"
                />
                <span>
                  Li e concordo com a{' '}
                  <button
                    type="button"
                    onClick={() => onOpenLegal('privacidade')}
                    className="underline underline-offset-2 text-[#1F1D1A] hover:opacity-70 cursor-pointer"
                  >
                    Política de Privacidade
                  </button>{' '}
                  e os{' '}
                  <button
                    type="button"
                    onClick={() => onOpenLegal('termos')}
                    className="underline underline-offset-2 text-[#1F1D1A] hover:opacity-70 cursor-pointer"
                  >
                    Termos de Uso
                  </button>{' '}
                  (LGPD).
                </span>
              </label>

              {errorMsg && (
                <p role="alert" className="text-[13px] text-[#8B2E24]">
                  {errorMsg}
                </p>
              )}

              <div className="pt-1 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3 text-[12px] font-medium tracking-[0.08em] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Enviar</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

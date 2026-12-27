import { useState } from 'react';
import { Mail, MessageCircle, Trash2 } from 'lucide-react';
import type { InquiryRecord, InquiryStatus } from '../../lib/siteStore';

interface AdminInquiriesTabProps {
  inquiries: InquiryRecord[];
  onUpdateStatus: (id: string, status: InquiryStatus) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onDelete: (id: string) => void;
}

const STATUS_LABELS: Record<InquiryStatus, string> = {
  novo: 'Novo',
  respondido: 'Respondido',
  fechado: 'Fechado',
};

const FILTERS: { id: 'todos' | InquiryStatus; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'novo', label: 'Novos' },
  { id: 'respondido', label: 'Respondidos' },
  { id: 'fechado', label: 'Fechados' },
];

export function AdminInquiriesTab({
  inquiries,
  onUpdateStatus,
  onUpdateNotes,
  onDelete,
}: AdminInquiriesTabProps) {
  const [filter, setFilter] = useState<'todos' | InquiryStatus>('todos');

  const visible =
    filter === 'todos'
      ? inquiries
      : inquiries.filter((item) => item.status === filter);

  const buildWhatsappReply = (item: InquiryRecord) => {
    const cleanPhone = item.phone.replace(/\D/g, '');
    const number = cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
    const text = encodeURIComponent(
      `Olá, ${item.name}! Aqui é a Giovanna da Villardo Photo. Recebi seu contato sobre ${item.service}${
        item.eventDate ? ` (${item.eventDate})` : ''
      }. Podemos conversar?`
    );
    return cleanPhone.length >= 10 ? `https://wa.me/${number}?text=${text}` : null;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 border-b border-[#1F1D1A]/12 pb-3">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-3.5 py-1.5 text-[12px] transition-colors cursor-pointer whitespace-nowrap ${
              filter === f.id
                ? 'bg-[#1F1D1A] text-[#F4F1EC]'
                : 'text-[#5C564E] hover:bg-[#1F1D1A]/6 hover:text-[#1F1D1A]'
            }`}
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto text-[12px] text-[#5C564E] tabular-nums">
          {visible.length} {visible.length === 1 ? 'registro' : 'registros'}
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="py-16 px-6 text-center bg-[#F4F1EC] border border-[#1F1D1A]/12">
          <p className="font-serif text-2xl text-[#1F1D1A]">
            Nenhuma mensagem registrada
          </p>
          <p className="mt-2 text-[13.5px] text-[#5C564E]">
            Quando um cliente enviar o formulário na página inicial, o pedido aparece aqui automaticamente.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((item) => {
            const waHref = buildWhatsappReply(item);
            return (
              <article
                key={item.id}
                className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-[24px] leading-tight text-[#1F1D1A]">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-[12.5px] text-[#5C564E] tabular-nums">
                      {item.service}
                      {item.eventDate ? ` · ${item.eventDate}` : ''}
                      {item.location ? ` · ${item.location}` : ''} ·{' '}
                      {item.createdAt}
                    </p>
                    <p className="mt-1 text-[13px] text-[#3B3732] tabular-nums">
                      {item.email}
                      {item.phone ? ` · ${item.phone}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Status de ${item.name}`}
                      value={item.status}
                      onChange={(e) =>
                        onUpdateStatus(item.id, e.target.value as InquiryStatus)
                      }
                      className="h-9 px-3 bg-[#EDE9E3] border border-[#1F1D1A]/18 text-[12px] text-[#1F1D1A] focus:outline-none"
                    >
                      {(Object.keys(STATUS_LABELS) as InquiryStatus[]).map(
                        (st) => (
                          <option key={st} value={st}>
                            {STATUS_LABELS[st]}
                          </option>
                        )
                      )}
                    </select>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Excluir mensagem de ${item.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center border border-[#1F1D1A]/16 text-[#1F1D1A] hover:bg-[#8B2E24] hover:border-[#8B2E24] hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {item.message && (
                  <p className="text-[13.5px] leading-relaxed text-[#4C4740] border-t border-[#1F1D1A]/10 pt-3">
                    {item.message}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-[#1F1D1A]/10">
                  <input
                    type="text"
                    value={item.notes ?? ''}
                    onChange={(e) => onUpdateNotes(item.id, e.target.value)}
                    placeholder="Anotação interna (ex.: proposta enviada)"
                    className="flex-1 h-9 px-3 bg-[#EDE9E3]/60 border border-[#1F1D1A]/14 text-[12.5px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 text-[12px] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                    <a
                      href={`mailto:${item.email}?subject=${encodeURIComponent(
                        `Villardo Photo — ${item.service}`
                      )}`}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 text-[12px] border border-[#1F1D1A]/20 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 whitespace-nowrap"
                    >
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>E-mail</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useRef, useState, type ChangeEvent } from 'react';
import { Check, Plus, Trash2, Upload } from 'lucide-react';
import type { SiteConfig } from '../../lib/siteStore';
import { compressImageFile } from '../../lib/albumStore';

interface AdminContentTabProps {
  config: SiteConfig;
  onSaveConfig: (config: SiteConfig) => void;
}

type ContentSubTab = 'capa' | 'sobre' | 'servicos' | 'depoimentos' | 'faq';

const SUB_TABS: { id: ContentSubTab; label: string }[] = [
  { id: 'capa', label: 'Capa & Hero' },
  { id: 'sobre', label: 'Sobre' },
  { id: 'servicos', label: 'Serviços' },
  { id: 'depoimentos', label: 'Depoimentos' },
  { id: 'faq', label: 'Dúvidas (FAQ)' },
];

export function AdminContentTab({ config, onSaveConfig }: AdminContentTabProps) {
  const [subTab, setSubTab] = useState<ContentSubTab>('capa');
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [savedFlag, setSavedFlag] = useState(false);

  const heroFileRef = useRef<HTMLInputElement>(null);
  const panoramaFileRef = useRef<HTMLInputElement>(null);
  const aboutFileRef = useRef<HTMLInputElement>(null);

  const commit = (next: SiteConfig) => {
    setDraft(next);
    onSaveConfig(next);
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1800);
  };

  const handleImagePick = async (
    event: ChangeEvent<HTMLInputElement>,
    field: 'heroImage' | 'panoramaImage' | 'aboutImage'
  ) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const compressed = await compressImageFile(file, 1800);
      commit({ ...draft, [field]: compressed });
    } catch {
      // Ignore invalid image
    }
    event.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F1D1A]/12 pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {SUB_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-1.5 text-[12px] transition-colors whitespace-nowrap cursor-pointer ${
                subTab === t.id
                  ? 'bg-[#1F1D1A] text-[#F4F1EC]'
                  : 'text-[#5C564E] hover:bg-[#1F1D1A]/6 hover:text-[#1F1D1A]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => commit(draft)}
          className="inline-flex items-center gap-1.5 px-5 py-2 text-[12px] font-medium tracking-[0.06em] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] transition-colors whitespace-nowrap cursor-pointer"
        >
          {savedFlag && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>{savedFlag ? 'Salvo' : 'Salvar alterações'}</span>
        </button>
      </div>

      {/* Capa & Hero */}
      {subTab === 'capa' && (
        <div className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-6 space-y-6">
          <label className="block max-w-md">
            <span className="block text-[12px] text-[#3B3732] mb-1.5">
              Subtítulo da capa
            </span>
            <input
              type="text"
              value={draft.heroSubtitle}
              onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
              className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <span className="block text-[12px] text-[#3B3732]">
                Foto principal (Hero)
              </span>
              <div className="aspect-[4/3] bg-[#DDD7CD] border border-[#1F1D1A]/12 overflow-hidden">
                <img
                  src={draft.heroImage}
                  alt="Foto principal"
                  className="w-full h-full object-cover"
                />
              </div>
              <input
                ref={heroFileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void handleImagePick(e, 'heroImage')}
              />
              <button
                type="button"
                onClick={() => heroFileRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 text-[12px] border border-[#1F1D1A]/20 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Trocar foto principal</span>
              </button>
            </div>

            <div className="space-y-3">
              <span className="block text-[12px] text-[#3B3732]">
                Foto panorâmica (abaixo da capa)
              </span>
              <div className="aspect-[4/3] bg-[#DDD7CD] border border-[#1F1D1A]/12 overflow-hidden">
                <img
                  src={draft.panoramaImage}
                  alt="Foto panorâmica"
                  className="w-full h-full object-cover"
                />
              </div>
              <input
                ref={panoramaFileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void handleImagePick(e, 'panoramaImage')}
              />
              <button
                type="button"
                onClick={() => panoramaFileRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 text-[12px] border border-[#1F1D1A]/20 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Trocar foto panorâmica</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sobre */}
      {subTab === 'sobre' && (
        <div className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            <span className="block text-[12px] text-[#3B3732]">Foto do casal</span>
            <div className="aspect-[4/5] bg-[#DDD7CD] border border-[#1F1D1A]/12 overflow-hidden">
              <img
                src={draft.aboutImage}
                alt="Foto do casal"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <input
              ref={aboutFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleImagePick(e, 'aboutImage')}
            />
            <button
              type="button"
              onClick={() => aboutFileRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 text-[12px] border border-[#1F1D1A]/20 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Trocar foto</span>
            </button>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <label className="block">
              <span className="block text-[12px] text-[#3B3732] mb-1.5">
                Título
              </span>
              <input
                type="text"
                value={draft.aboutHeading}
                onChange={(e) =>
                  setDraft({ ...draft, aboutHeading: e.target.value })
                }
                className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
              />
            </label>

            <label className="block">
              <span className="block text-[12px] text-[#3B3732] mb-1.5">
                Parágrafo 1
              </span>
              <textarea
                rows={5}
                value={draft.aboutParagraph1}
                onChange={(e) =>
                  setDraft({ ...draft, aboutParagraph1: e.target.value })
                }
                className="w-full p-3 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
              />
            </label>

            <label className="block">
              <span className="block text-[12px] text-[#3B3732] mb-1.5">
                Parágrafo 2
              </span>
              <textarea
                rows={3}
                value={draft.aboutParagraph2}
                onChange={(e) =>
                  setDraft({ ...draft, aboutParagraph2: e.target.value })
                }
                className="w-full p-3 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
              />
            </label>

            <label className="block">
              <span className="block text-[12px] text-[#3B3732] mb-1.5">
                Frase final em destaque
              </span>
              <input
                type="text"
                value={draft.aboutClosingQuote}
                onChange={(e) =>
                  setDraft({ ...draft, aboutClosingQuote: e.target.value })
                }
                className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
              />
            </label>
          </div>
        </div>
      )}

      {/* Serviços */}
      {subTab === 'servicos' && (
        <div className="space-y-4">
          {draft.services.map((service, index) => (
            <div
              key={service.id}
              className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-[12px] tracking-[0.12em] text-[#5C564E] tabular-nums">
                  Serviço {String(index + 1).padStart(2, '0')}
                </span>
                {draft.services.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        services: draft.services.filter((s) => s.id !== service.id),
                      })
                    }
                    className="inline-flex items-center gap-1 text-[12px] text-[#8B2E24] hover:opacity-75 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remover</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={service.title}
                  onChange={(e) => {
                    const next = [...draft.services];
                    next[index] = {
                      ...service,
                      title: e.target.value,
                      inquiryValue: e.target.value,
                    };
                    setDraft({ ...draft, services: next });
                  }}
                  placeholder="Título"
                  className="h-10 px-3 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
                />
                <input
                  type="text"
                  value={service.investmentNote}
                  onChange={(e) => {
                    const next = [...draft.services];
                    next[index] = { ...service, investmentNote: e.target.value };
                    setDraft({ ...draft, services: next });
                  }}
                  placeholder="Nota (ex.: Sob consulta)"
                  className="h-10 px-3 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
                />
              </div>

              <input
                type="text"
                value={service.summary}
                onChange={(e) => {
                  const next = [...draft.services];
                  next[index] = { ...service, summary: e.target.value };
                  setDraft({ ...draft, services: next });
                }}
                placeholder="Resumo curto"
                className="w-full h-10 px-3 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
              />

              <input
                type="text"
                value={service.details.join(' · ')}
                onChange={(e) => {
                  const next = [...draft.services];
                  next[index] = {
                    ...service,
                    details: e.target.value
                      .split('·')
                      .map((part) => part.trim())
                      .filter(Boolean),
                  };
                  setDraft({ ...draft, services: next });
                }}
                placeholder="Itens separados por · (ex.: 8–12h · Prévia 72h)"
                className="w-full h-10 px-3 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[13px] text-[#5C564E]"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                services: [
                  ...draft.services,
                  {
                    id: `srv-${Date.now()}`,
                    number: String(draft.services.length + 1).padStart(2, '0'),
                    title: 'Novo serviço',
                    summary: 'Descrição curta.',
                    details: ['Sob consulta'],
                    investmentNote: 'Sob consulta',
                    inquiryValue: 'Novo serviço',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 text-[12px] border border-[#1F1D1A]/20 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Adicionar serviço</span>
          </button>
        </div>
      )}

      {/* Depoimentos */}
      {subTab === 'depoimentos' && (
        <div className="space-y-4">
          {draft.testimonials.map((t, index) => (
            <div
              key={t.id}
              className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-[#5C564E] tabular-nums">
                  Depoimento {index + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      testimonials: draft.testimonials.filter((x) => x.id !== t.id),
                    })
                  }
                  className="text-[#8B2E24] hover:opacity-75 cursor-pointer"
                  aria-label="Remover depoimento"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <textarea
                rows={2}
                value={t.quote}
                onChange={(e) => {
                  const next = [...draft.testimonials];
                  next[index] = { ...t, quote: e.target.value };
                  setDraft({ ...draft, testimonials: next });
                }}
                className="w-full p-3 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={t.names}
                  onChange={(e) => {
                    const next = [...draft.testimonials];
                    next[index] = { ...t, names: e.target.value };
                    setDraft({ ...draft, testimonials: next });
                  }}
                  placeholder="Nome do casal"
                  className="h-10 px-3 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[13px]"
                />
                <input
                  type="text"
                  value={t.eventDetail}
                  onChange={(e) => {
                    const next = [...draft.testimonials];
                    next[index] = { ...t, eventDetail: e.target.value };
                    setDraft({ ...draft, testimonials: next });
                  }}
                  placeholder="Cidade · Ano"
                  className="h-10 px-3 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[13px]"
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                testimonials: [
                  ...draft.testimonials,
                  {
                    id: `t-${Date.now()}`,
                    quote: 'Depoimento do casal.',
                    names: 'Nome & Nome',
                    eventDetail: 'Petrópolis · 2026',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 text-[12px] border border-[#1F1D1A]/20 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Adicionar depoimento</span>
          </button>
        </div>
      )}

      {/* FAQ */}
      {subTab === 'faq' && (
        <div className="space-y-4">
          {draft.faqs.map((faq, index) => (
            <div
              key={faq.id}
              className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-[#5C564E] tabular-nums">
                  Pergunta {index + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      faqs: draft.faqs.filter((x) => x.id !== faq.id),
                    })
                  }
                  className="text-[#8B2E24] hover:opacity-75 cursor-pointer"
                  aria-label="Remover pergunta"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <input
                type="text"
                value={faq.question}
                onChange={(e) => {
                  const next = [...draft.faqs];
                  next[index] = { ...faq, question: e.target.value };
                  setDraft({ ...draft, faqs: next });
                }}
                placeholder="Pergunta"
                className="w-full h-10 px-3 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px]"
              />
              <textarea
                rows={2}
                value={faq.answer}
                onChange={(e) => {
                  const next = [...draft.faqs];
                  next[index] = { ...faq, answer: e.target.value };
                  setDraft({ ...draft, faqs: next });
                }}
                placeholder="Resposta"
                className="w-full p-3 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[13.5px]"
              />
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              setDraft({
                ...draft,
                faqs: [
                  ...draft.faqs,
                  {
                    id: `faq-${Date.now()}`,
                    question: 'Nova pergunta?',
                    answer: 'Resposta curta.',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 text-[12px] border border-[#1F1D1A]/20 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Adicionar pergunta</span>
          </button>
        </div>
      )}
    </div>
  );
}

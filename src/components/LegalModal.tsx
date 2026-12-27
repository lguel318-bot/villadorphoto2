import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { STUDIO_CONTACT } from '../data/studio';
import type { SiteConfig } from '../lib/siteStore';

export type LegalTab = 'privacidade' | 'termos' | 'cookies';

interface LegalModalProps {
  activeTab: LegalTab | null;
  config?: SiteConfig;
  onChangeTab: (tab: LegalTab) => void;
  onClose: () => void;
  onClearLocalData: () => void;
}

const TABS: { id: LegalTab; label: string }[] = [
  { id: 'privacidade', label: 'Privacidade (LGPD)' },
  { id: 'termos', label: 'Termos & Direitos' },
  { id: 'cookies', label: 'Cookies' },
];

export function LegalModal({
  activeTab,
  config,
  onChangeTab,
  onClose,
  onClearLocalData,
}: LegalModalProps) {
  const [clearedFeedback, setClearedFeedback] = useState(false);
  const contactEmail = config?.email || STUDIO_CONTACT.email;
  const contactPhone = config?.phoneDisplay || STUDIO_CONTACT.phoneDisplay;
  const contactRegion = config?.region || STUDIO_CONTACT.region;

  useEffect(() => {
    if (!activeTab) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeTab, onClose]);

  if (!activeTab) return null;

  const handleClear = () => {
    onClearLocalData();
    setClearedFeedback(true);
    window.setTimeout(() => setClearedFeedback(false), 2500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Informações legais da Villardo Photo"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151412]/70 backdrop-blur-xs p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-2xl max-h-[86vh] bg-[#F4F1EC] border border-[#1F1D1A]/15 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#1F1D1A]/12">
          <div>
            <p className="text-[11px] tracking-[0.14em] text-[#5C564E]">
              Conformidade · Brasil
            </p>
            <h2 className="font-serif text-[26px] leading-tight text-[#1F1D1A]">
              Informações Legais
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela legal"
            className="inline-flex h-9 w-9 items-center justify-center text-[#1F1D1A] hover:bg-[#1F1D1A]/8 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Seções legais"
          className="flex flex-wrap items-center gap-1 px-6 pt-3 border-b border-[#1F1D1A]/12"
        >
          {TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onChangeTab(tab.id)}
                className={`px-3 py-2.5 text-[12px] tracking-[0.04em] border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'border-[#1F1D1A] text-[#1F1D1A] font-medium'
                    : 'border-transparent text-[#5C564E] hover:text-[#1F1D1A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="px-6 py-6 overflow-y-auto space-y-5 text-[13.5px] leading-[1.7] text-[#3B3732]">
          {activeTab === 'privacidade' && (
            <>
              <section>
                <h3 className="font-serif text-[20px] text-[#1F1D1A] mb-1">
                  Política de Privacidade — LGPD (Lei nº 13.709/2018)
                </h3>
                <p>
                  A <strong>{STUDIO_CONTACT.brandName}</strong> respeita a sua privacidade e trata dados pessoais apenas para responder solicitações de orçamento e executar serviços fotográficos (art. 7º, V da LGPD).
                </p>
              </section>

              <section>
                <h4 className="font-medium text-[#1F1D1A] mb-1">Dados coletados</h4>
                <p>
                  Nome, e-mail, telefone/WhatsApp, data prevista, cidade e mensagem opcional preenchidos voluntariamente no formulário de contato.
                </p>
              </section>

              <section>
                <h4 className="font-medium text-[#1F1D1A] mb-1">
                  Compartilhamento e armazenamento
                </h4>
                <p>
                  Não vendemos nem compartilhamos seus dados com terceiros para fins publicitários. Ao preparar uma solicitação, os dados ficam salvos localmente apenas no seu próprio navegador para facilitar o envio por WhatsApp ou e-mail.
                </p>
              </section>

              <section>
                <h4 className="font-medium text-[#1F1D1A] mb-1">
                  Seus direitos (art. 18 da LGPD)
                </h4>
                <p>
                  Você pode solicitar confirmação, acesso, correção, anonimização ou exclusão dos seus dados a qualquer momento pelo canal do controlador:
                </p>
                <p className="mt-2 text-[#1F1D1A] tabular-nums">
                  {contactEmail} · {contactPhone}
                </p>
              </section>
            </>
          )}

          {activeTab === 'termos' && (
            <>
              <section>
                <h3 className="font-serif text-[20px] text-[#1F1D1A] mb-1">
                  Termos de Uso & Direitos Autorais
                </h3>
                <p>
                  Todas as fotografias, textos e identidade visual exibidos neste site são protegidos pela <strong>Lei de Direitos Autorais (Lei nº 9.610/1998)</strong>. É proibida a reprodução, cópia, edição ou uso comercial sem autorização prévia por escrito.
                </p>
              </section>

              <section>
                <h4 className="font-medium text-[#1F1D1A] mb-1">
                  Direito de imagem
                </h4>
                <p>
                  Caso você apareça em alguma fotografia do portfólio e deseje solicitar revisão ou retirada de exibição, entre em contato pelo e-mail{' '}
                  <a
                    href={`mailto:${contactEmail}`}
                    className="underline underline-offset-4 text-[#1F1D1A]"
                  >
                    {contactEmail}
                  </a>
                  .
                </p>
              </section>

              <section>
                <h4 className="font-medium text-[#1F1D1A] mb-1">
                  Atendimento e contratação (CDC / Decreto nº 7.962/2013)
                </h4>
                <p>
                  Orçamentos enviados pelo site não constituem reserva automática de data. Valores, prazos, condições de pagamento e política de cancelamento são formalizados em proposta e contrato assinado entre as partes.
                </p>
                <p className="mt-2 text-[#1F1D1A] tabular-nums">
                  Atendimento: {contactEmail} · {contactPhone} · {contactRegion}
                </p>
                {(config?.legalName || config?.cnpj || config?.businessAddress) && (
                  <p className="mt-2 text-[#3B3732] tabular-nums">
                    {[config.legalName, config.cnpj ? `CNPJ/CPF: ${config.cnpj}` : '', config.businessAddress]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </section>
            </>
          )}

          {activeTab === 'cookies' && (
            <>
              <section>
                <h3 className="font-serif text-[20px] text-[#1F1D1A] mb-1">
                  Cookies & Armazenamento Local
                </h3>
                <p>
                  Este site não utiliza cookies de rastreamento, anúncios ou análise comportamental de terceiros.
                </p>
              </section>

              <section>
                <h4 className="font-medium text-[#1F1D1A] mb-1">
                  Apenas armazenamento essencial
                </h4>
                <p>
                  Utilizamos somente o armazenamento local do seu navegador (<code>localStorage</code>) para lembrar a sua preferência deste aviso de privacidade e guardar temporariamente a última solicitação preparada no formulário de contato.
                </p>
              </section>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-2 px-4 py-2 text-[12px] tracking-[0.06em] border border-[#1F1D1A]/25 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {clearedFeedback
                      ? 'Dados locais apagados'
                      : 'Apagar dados salvos neste navegador'}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#1F1D1A]/12 bg-[#EDE9E3] flex items-center justify-between text-[11.5px] text-[#5C564E]">
          <span>Atualizado em dezembro de 2026</span>
          <button
            type="button"
            onClick={onClose}
            className="text-[#1F1D1A] font-medium hover:opacity-70 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

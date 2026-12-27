import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Settings,
} from 'lucide-react';
import type { AlbumItem } from '../data/studio';
import type { AdminAuthMode } from '../lib/adminAuth';
import {
  downloadBackupJson,
  type InquiryRecord,
  type InquiryStatus,
  type SiteConfig,
  type StudioBackup,
} from '../lib/siteStore';
import { AdminAlbumsTab } from './admin/AdminAlbumsTab';
import { AdminContentTab } from './admin/AdminContentTab';
import { AdminInquiriesTab } from './admin/AdminInquiriesTab';
import { AdminSettingsTab } from './admin/AdminSettingsTab';

type AdminTab = 'resumo' | 'albuns' | 'conteudo' | 'mensagens' | 'config';

interface AdminDashboardProps {
  config: SiteConfig;
  albums: AlbumItem[];
  inquiries: InquiryRecord[];
  authToken: string;
  authMode: AdminAuthMode;
  onTokenChange: (token: string) => void;
  onLogout: () => void;
  onClose: () => void;
  onSaveConfig: (config: SiteConfig) => void;
  onSaveAlbums: (albums: AlbumItem[]) => Promise<void>;
  onResetAlbums: () => Promise<void>;
  onUpdateInquiryStatus: (id: string, status: InquiryStatus) => void;
  onUpdateInquiryNotes: (id: string, notes: string) => void;
  onDeleteInquiry: (id: string) => void;
  onImportBackup: (backup: StudioBackup) => Promise<void>;
  onResetAll: () => Promise<void>;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'resumo', label: 'Visão Geral', icon: LayoutDashboard },
  { id: 'albuns', label: 'Álbuns & Fotos', icon: Images },
  { id: 'conteudo', label: 'Serviços & Textos', icon: FileText },
  { id: 'mensagens', label: 'Orçamentos', icon: Inbox },
  { id: 'config', label: 'Configurações', icon: Settings },
];

export function AdminDashboard({
  config,
  albums,
  inquiries,
  authToken,
  authMode,
  onTokenChange,
  onLogout,
  onClose,
  onSaveConfig,
  onSaveAlbums,
  onResetAlbums,
  onUpdateInquiryStatus,
  onUpdateInquiryNotes,
  onDeleteInquiry,
  onImportBackup,
  onResetAll,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('resumo');

  const totalPhotos = albums.reduce((sum, a) => sum + a.photos.length, 0);
  const newInquiriesCount = inquiries.filter((i) => i.status === 'novo').length;

  const activeNav = NAV_ITEMS.find((i) => i.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#EDE9E3] text-[#1F1D1A] flex flex-col lg:flex-row">
      {/* Obsidian Sidebar */}
      <aside className="lg:w-[250px] shrink-0 bg-[#1B1A18] text-[#EDE9E3] flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#EDE9E3]/10">
        <div>
          <div className="px-6 py-6 border-b border-[#EDE9E3]/10 flex items-center justify-between lg:block">
            <span className="font-serif text-[24px] leading-none text-[#F4F1EC] block">
              {config.brandName}
            </span>
            <span className="text-[11px] tracking-[0.14em] text-[#EDE9E3]/55 mt-1 block">
              Painel Administrativo
            </span>
          </div>

          <nav
            aria-label="Menu administrativo"
            className="flex lg:flex-col overflow-x-auto px-3 py-3 lg:py-5 gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-[13px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#EDE9E3] text-[#1B1A18] font-medium'
                      : 'text-[#EDE9E3]/75 hover:bg-[#EDE9E3]/10 hover:text-[#F4F1EC]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 stroke-[1.6]" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'mensagens' && newInquiriesCount > 0 && (
                    <span
                      className={`text-[11px] tabular-nums ${
                        isActive ? 'text-[#1B1A18]' : 'text-[#EDE9E3]/80'
                      }`}
                    >
                      {newInquiriesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-5 border-t border-[#EDE9E3]/10 space-y-2.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[12px] tracking-[0.06em] border border-[#EDE9E3]/25 text-[#EDE9E3] hover:bg-[#EDE9E3]/10 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ver site e sair</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-[11.5px] tracking-[0.06em] text-[#EDE9E3]/70 hover:text-[#F4F1EC] hover:bg-[#EDE9E3]/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bloquear painel</span>
          </button>
          <p className="text-[11px] text-[#EDE9E3]/45 leading-relaxed pt-1">
            Painel protegido por senha. Conteúdo salvo localmente neste navegador.
          </p>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-5 sm:px-8 border-b border-[#1F1D1A]/12 bg-[#F4F1EC] flex items-center justify-between gap-4">
          <h1 className="font-serif text-[26px] leading-none text-[#1F1D1A]">
            {activeNav.label}
          </h1>

          <div className="lg:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={onLogout}
              aria-label="Bloquear painel"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] border border-[#1F1D1A]/20 text-[#1F1D1A] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sair</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] bg-[#1F1D1A] text-[#F4F1EC] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ver site</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full">
          {activeTab === 'resumo' && (
            <div className="space-y-8">
              {/* Hairline KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-5">
                  <span className="block text-[12px] text-[#5C564E]">
                    Álbuns publicados
                  </span>
                  <span className="mt-2 block font-serif text-[38px] leading-none text-[#1F1D1A] tabular-nums">
                    {albums.length}
                  </span>
                </div>

                <div className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-5">
                  <span className="block text-[12px] text-[#5C564E]">
                    Fotos na galeria
                  </span>
                  <span className="mt-2 block font-serif text-[38px] leading-none text-[#1F1D1A] tabular-nums">
                    {totalPhotos}
                  </span>
                </div>

                <div className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-5">
                  <span className="block text-[12px] text-[#5C564E]">
                    Orçamentos novos
                  </span>
                  <span className="mt-2 block font-serif text-[38px] leading-none text-[#1F1D1A] tabular-nums">
                    {newInquiriesCount}
                  </span>
                </div>

                <div className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-5">
                  <span className="block text-[12px] text-[#5C564E]">
                    Serviços ativos
                  </span>
                  <span className="mt-2 block font-serif text-[38px] leading-none text-[#1F1D1A] tabular-nums">
                    {config.services.length}
                  </span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('albuns')}
                  className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-5 text-left hover:border-[#1F1D1A]/35 transition-colors flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <span className="font-serif text-[22px] text-[#1F1D1A] block">
                      Gerenciar álbuns
                    </span>
                    <span className="text-[12px] text-[#5C564E]">
                      Subir fotos reais e capas
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#5C564E]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('conteudo')}
                  className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-5 text-left hover:border-[#1F1D1A]/35 transition-colors flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <span className="font-serif text-[22px] text-[#1F1D1A] block">
                      Editar textos
                    </span>
                    <span className="text-[12px] text-[#5C564E]">
                      Capa, Sobre, serviços e FAQ
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#5C564E]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => downloadBackupJson({ config, albums, inquiries })}
                  className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-5 text-left hover:border-[#1F1D1A]/35 transition-colors flex items-center justify-between cursor-pointer"
                >
                  <div>
                    <span className="font-serif text-[22px] text-[#1F1D1A] block">
                      Exportar backup
                    </span>
                    <span className="text-[12px] text-[#5C564E]">
                      Baixar arquivo JSON
                    </span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#5C564E]" aria-hidden="true" />
                </button>
              </div>

              {/* Recent Inquiries Preview */}
              <div className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-[24px] text-[#1F1D1A]">
                    Últimos orçamentos
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('mensagens')}
                    className="text-[12px] text-[#5C564E] hover:text-[#1F1D1A] cursor-pointer"
                  >
                    Ver todos
                  </button>
                </div>

                {inquiries.length === 0 ? (
                  <p className="text-[13.5px] text-[#5C564E]">
                    Nenhum orçamento enviado ainda pelo formulário do site.
                  </p>
                ) : (
                  <div className="divide-y divide-[#1F1D1A]/10">
                    {inquiries.slice(0, 4).map((item) => (
                      <div
                        key={item.id}
                        className="py-3 flex flex-wrap items-center justify-between gap-2 text-[13.5px]"
                      >
                        <div>
                          <span className="font-medium text-[#1F1D1A]">
                            {item.name}
                          </span>
                          <span className="text-[#5C564E]">
                            {' '}
                            · {item.service}
                            {item.location ? ` · ${item.location}` : ''}
                          </span>
                        </div>
                        <span className="text-[12px] text-[#5C564E] tabular-nums">
                          {item.status} · {item.createdAt}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'albuns' && (
            <AdminAlbumsTab
              albums={albums}
              onSaveAlbums={onSaveAlbums}
              onResetDefaults={onResetAlbums}
            />
          )}

          {activeTab === 'conteudo' && (
            <AdminContentTab config={config} onSaveConfig={onSaveConfig} />
          )}

          {activeTab === 'mensagens' && (
            <AdminInquiriesTab
              inquiries={inquiries}
              onUpdateStatus={onUpdateInquiryStatus}
              onUpdateNotes={onUpdateInquiryNotes}
              onDelete={onDeleteInquiry}
            />
          )}

          {activeTab === 'config' && (
            <AdminSettingsTab
              config={config}
              albums={albums}
              inquiries={inquiries}
              authToken={authToken}
              authMode={authMode}
              onTokenChange={onTokenChange}
              onSaveConfig={onSaveConfig}
              onImportBackup={onImportBackup}
              onResetAll={onResetAll}
            />
          )}
        </main>
      </div>
    </div>
  );
}

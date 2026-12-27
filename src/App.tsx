import { useEffect, useState } from 'react';
import { ArrowRight, Minus, Plus, Search, X } from 'lucide-react';
import {
  DEFAULT_ALBUMS,
  NAV_CHAPTERS,
  OVERVIEW_CARDS,
  PROCESS_STEPS,
  type AlbumItem,
  type PhotoCategory,
} from './data/studio';
import { SidebarRail } from './components/SidebarRail';
import { TopBar } from './components/TopBar';
import { PhotoFrame } from './components/PhotoFrame';
import { GallerySection } from './components/GallerySection';
import { AlbumModal } from './components/AlbumModal';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminAuthGate } from './components/AdminAuthGate';
import { ContactSection } from './components/ContactSection';
import { LegalModal, type LegalTab } from './components/LegalModal';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { clearStoredAlbums, loadAlbums, saveAllAlbums } from './lib/albumStore';
import { logoutAdmin, type AdminAuthMode } from './lib/adminAuth';
import {
  DEFAULT_SITE_CONFIG,
  addInquiry,
  loadInquiries,
  loadSiteConfig,
  resetSiteConfig,
  saveInquiries,
  saveSiteConfig,
  type InquiryRecord,
  type InquiryStatus,
  type SiteConfig,
  type StudioBackup,
} from './lib/siteStore';

export default function App() {
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => loadSiteConfig());
  const [inquiries, setInquiries] = useState<InquiryRecord[]>(() => loadInquiries());
  const [activeSection, setActiveSection] = useState<string>('inicio');
  const [activeCategory, setActiveCategory] = useState<PhotoCategory>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [albums, setAlbums] = useState<AlbumItem[]>(DEFAULT_ALBUMS);
  const [selectedAlbum, setSelectedAlbum] = useState<AlbumItem | null>(null);
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(() => {
    try {
      return window.location.hash === '#admin';
    } catch {
      return false;
    }
  });
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminAuthMode, setAdminAuthMode] = useState<AdminAuthMode>('claimed');
  const [openFaqId, setOpenFaqId] = useState<string>(
    () => loadSiteConfig().faqs[0]?.id ?? ''
  );
  const [selectedService, setSelectedService] = useState<string>(
    () => loadSiteConfig().services[0]?.inquiryValue ?? ''
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);
  const [showPrivacyBar, setShowPrivacyBar] = useState<boolean>(() => {
    try {
      return !localStorage.getItem('villardo_privacy_ack');
    } catch {
      return true;
    }
  });

  const handleAcknowledgePrivacy = (choice: 'accepted' | 'essential') => {
    try {
      localStorage.setItem('villardo_privacy_ack', choice);
    } catch {
      // Ignore storage errors
    }
    setShowPrivacyBar(false);
  };

  // Load custom albums saved in IndexedDB on mount
  useEffect(() => {
    let active = true;
    void loadAlbums().then((loaded) => {
      if (active && loaded.length > 0) {
        setAlbums(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync #admin hash for direct access to the admin panel
  useEffect(() => {
    const handleHashChange = () => {
      const open = window.location.hash === '#admin';
      setIsAdminOpen(open);
      if (!open) {
        setAdminToken((prev) => {
          if (prev) void logoutAdmin(prev);
          return null;
        });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleOpenAdmin = () => {
    setIsMobileMenuOpen(false);
    setSelectedAlbum(null);
    setLegalTab(null);
    setIsAdminOpen(true);
    try {
      window.history.replaceState(null, '', '#admin');
    } catch {
      window.location.hash = 'admin';
    }
    window.scrollTo({ top: 0 });
  };

  const handleAdminLogout = () => {
    const tokenToRevoke = adminToken;
    setAdminToken(null);
    if (tokenToRevoke) {
      void logoutAdmin(tokenToRevoke);
    }
  };

  const handleCloseAdmin = () => {
    handleAdminLogout();
    setIsAdminOpen(false);
    try {
      if (window.location.hash === '#admin') {
        window.history.replaceState(
          null,
          '',
          window.location.pathname + window.location.search
        );
      }
    } catch {
      window.location.hash = '';
    }
    window.scrollTo({ top: 0 });
  };

  const handleSaveConfig = (next: SiteConfig) => {
    setSiteConfig(next);
    saveSiteConfig(next);
    if (
      next.services.length > 0 &&
      !next.services.some((s) => s.inquiryValue === selectedService)
    ) {
      setSelectedService(next.services[0].inquiryValue);
    }
  };

  const handleSaveAlbums = async (nextAlbums: AlbumItem[]) => {
    setAlbums(nextAlbums);
    await saveAllAlbums(nextAlbums);
  };

  const handleResetDefaultAlbums = async () => {
    await clearStoredAlbums();
    setAlbums(DEFAULT_ALBUMS);
  };

  const handleRecordInquiry = (data: {
    name: string;
    email: string;
    phone: string;
    service: string;
    eventDate: string;
    location: string;
    message: string;
  }) => {
    const record = addInquiry(data);
    setInquiries((prev) => [record, ...prev]);
  };

  const handleUpdateInquiryStatus = (id: string, status: InquiryStatus) => {
    setInquiries((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, status } : item));
      saveInquiries(next);
      return next;
    });
  };

  const handleUpdateInquiryNotes = (id: string, notes: string) => {
    setInquiries((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, notes } : item));
      saveInquiries(next);
      return next;
    });
  };

  const handleDeleteInquiry = (id: string) => {
    setInquiries((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveInquiries(next);
      return next;
    });
  };

  const handleImportBackup = async (backup: StudioBackup) => {
    if (backup.config) {
      const merged: SiteConfig = {
        ...DEFAULT_SITE_CONFIG,
        ...backup.config,
      };
      setSiteConfig(merged);
      saveSiteConfig(merged);
    }
    if (Array.isArray(backup.albums) && backup.albums.length > 0) {
      setAlbums(backup.albums);
      await saveAllAlbums(backup.albums);
    }
    if (Array.isArray(backup.inquiries)) {
      setInquiries(backup.inquiries);
      saveInquiries(backup.inquiries);
    }
  };

  const handleResetAll = async () => {
    resetSiteConfig();
    setSiteConfig(DEFAULT_SITE_CONFIG);
    setOpenFaqId(DEFAULT_SITE_CONFIG.faqs[0]?.id ?? '');
    setSelectedService(DEFAULT_SITE_CONFIG.services[0]?.inquiryValue ?? '');
    await clearStoredAlbums();
    setAlbums(DEFAULT_ALBUMS);
    setInquiries([]);
    saveInquiries([]);
  };

  const handleClearLocalData = () => {
    try {
      localStorage.removeItem('villardo_privacy_ack');
      localStorage.removeItem('villardo_photo_last_inquiry');
    } catch {
      // Ignore storage errors
    }
  };

  // Track visible chapter for the left editorial rail
  useEffect(() => {
    if (isAdminOpen) return;

    const sections = NAV_CHAPTERS.map((chapter) =>
      document.getElementById(chapter.id)
    ).filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-22% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [isAdminOpen]);

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
    }
  };

  const handleRequestService = (serviceValue: string) => {
    setSelectedService(serviceValue);
    scrollToSection('contato');
  };

  const handleRequestSimilarFromAlbum = (categoryLabel: string) => {
    setSelectedAlbum(null);
    const matched = siteConfig.services.find((s) =>
      s.title.toLowerCase().includes(categoryLabel.toLowerCase().split(' ')[0])
    );
    setSelectedService(
      matched
        ? matched.inquiryValue
        : siteConfig.services[0]?.inquiryValue ?? ''
    );
    scrollToSection('contato');
  };

  const handleQuickSearchSubmit = (value: string) => {
    setSearchQuery(value);
    setActiveCategory('todos');
    setIsSearchOpen(false);
    scrollToSection('galeria');
  };

  if (isAdminOpen) {
    if (!adminToken) {
      return (
        <AdminAuthGate
          brandName={siteConfig.brandName}
          onAuthenticated={(token, mode) => {
            setAdminToken(token);
            setAdminAuthMode(mode);
          }}
          onBackToSite={handleCloseAdmin}
        />
      );
    }

    return (
      <AdminDashboard
        config={siteConfig}
        albums={albums}
        inquiries={inquiries}
        authToken={adminToken}
        authMode={adminAuthMode}
        onTokenChange={setAdminToken}
        onLogout={handleAdminLogout}
        onClose={handleCloseAdmin}
        onSaveConfig={handleSaveConfig}
        onSaveAlbums={handleSaveAlbums}
        onResetAlbums={handleResetDefaultAlbums}
        onUpdateInquiryStatus={handleUpdateInquiryStatus}
        onUpdateInquiryNotes={handleUpdateInquiryNotes}
        onDeleteInquiry={handleDeleteInquiry}
        onImportBackup={handleImportBackup}
        onResetAll={handleResetAll}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#EDE9E3] text-[#1F1D1A]">
      {/* Fixed Vertical Editorial Index Rail (Desktop) */}
      <SidebarRail activeSection={activeSection} onNavigate={scrollToSection} />

      {/* Main Content Wrapper */}
      <div className="lg:pl-[76px] flex flex-col min-h-screen">
        <TopBar
          onNavigate={scrollToSection}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenMenu={() => setIsMobileMenuOpen(true)}
        />

        <main className="flex-1">
          {/* 01 · Hero Split matching the reference composition */}
          <section id="inicio" aria-label="Apresentação Villardo Photo" className="w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-[#DCD4C7]">
              {/* Left Typographic Plaster Panel */}
              <div className="lg:col-span-6 plaster-surface window-light-overlay relative flex flex-col justify-center px-6 sm:px-10 lg:px-14 xl:px-20 py-14 sm:py-20 lg:py-24 min-h-[360px] sm:min-h-[420px] lg:min-h-[600px]">
                <p className="text-[12px] tracking-[0.2em] text-[#3B3732] mb-5">
                  {siteConfig.heroSubtitle}
                </p>

                <h1 className="font-serif text-[clamp(3.35rem,6.5vw,5.4rem)] leading-[0.94] tracking-[-0.015em] font-normal text-[#1F1D1A]">
                  Villardo
                  <br />
                  Photo
                </h1>

                <div className="mt-9 flex flex-wrap items-center gap-7">
                  <button
                    type="button"
                    onClick={() => scrollToSection('contato')}
                    className="group inline-flex items-center gap-4 pb-2 border-b border-[#1F1D1A]/65 text-[13.5px] font-medium tracking-[0.04em] text-[#1F1D1A] hover:border-[#1F1D1A] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Agendar Conversa</span>
                    <ArrowRight
                      className="w-4 h-4 stroke-[1.5] transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('galeria')}
                    className="text-[13.5px] tracking-[0.04em] text-[#4C4740] hover:text-[#1F1D1A] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Ver Galeria
                  </button>
                </div>
              </div>

              {/* Right Full-Height Real Couple Photograph */}
              <div className="lg:col-span-6 relative aspect-square lg:aspect-auto lg:min-h-[600px]">
                <PhotoFrame
                  src={siteConfig.heroImage}
                  alt="Noivos se beijando diante das montanhas ao entardecer"
                  loading="eager"
                  fallbackTitle={siteConfig.brandName}
                  className="absolute inset-0 h-full w-full"
                  imgClassName="object-[58%_32%]"
                />
              </div>
            </div>

            {/* Panoramic Editorial Terrace Strip */}
            <div className="w-full px-0">
              <div className="relative w-full h-[210px] sm:h-[270px] lg:h-[310px] overflow-hidden border-t border-[#F4F1EC]">
                <PhotoFrame
                  src={siteConfig.panoramaImage}
                  alt="Noivos caminhando de mãos dadas em terraço panorâmico de pedra diante do lago e montanhas"
                  loading="eager"
                  fallbackTitle="Coleções de Casamento"
                  className="w-full h-full"
                  imgClassName="object-[center_42%]"
                />
              </div>
            </div>

            {/* 3-Column Overview Strip (Serviços / Abordagem / Galeria) */}
            <div className="px-5 sm:px-8 lg:px-12 py-10 md:py-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-7">
                {OVERVIEW_CARDS.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => scrollToSection(card.targetId)}
                    className="group flex flex-col text-left border border-[#1F1D1A]/12 bg-[#F4F1EC] hover:border-[#1F1D1A]/32 transition-colors cursor-pointer focus-visible:outline-1 focus-visible:outline-[#1F1D1A]"
                  >
                    <div className="w-full aspect-[16/10] overflow-hidden">
                      <PhotoFrame
                        src={card.image}
                        alt={card.alt}
                        fallbackTitle={card.title}
                        className="w-full h-full"
                        imgClassName="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-col flex-1 justify-between p-5 sm:p-6">
                      <div>
                        <h2 className="font-serif text-[25px] leading-tight text-[#1F1D1A]">
                          {card.title}
                        </h2>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-[#5C564E] max-w-[30ch]">
                          {card.description}
                        </p>
                      </div>
                      <div className="mt-5 flex justify-end">
                        <ArrowRight
                          className="w-4 h-4 stroke-[1.4] text-[#5C564E] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#1F1D1A]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 02 · Serviços & Coleções de Casamento */}
          <section
            id="servicos"
            aria-labelledby="servicos-heading"
            className="px-5 sm:px-8 lg:px-12 py-16 md:py-20 border-t border-[#1F1D1A]/12"
          >
            <div className="mb-10">
              <p className="text-[12px] tracking-[0.14em] text-[#5C564E] mb-2 tabular-nums">
                02 · Serviços
              </p>
              <h2
                id="servicos-heading"
                className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-normal text-[#1F1D1A]"
              >
                Casamentos & ensaios
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {siteConfig.services.map((service) => (
                <article
                  key={service.id}
                  className="flex flex-col justify-between border border-[#1F1D1A]/12 bg-[#F4F1EC] p-6 sm:p-7"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4 mb-2">
                      <h3 className="font-serif text-[27px] leading-tight text-[#1F1D1A]">
                        {service.title}
                      </h3>
                      <span className="text-[12px] tracking-[0.12em] text-[#5C564E] tabular-nums shrink-0">
                        {service.number}
                      </span>
                    </div>

                    <p className="text-[14px] text-[#4C4740]">{service.summary}</p>
                    <p className="mt-3 text-[12px] text-[#5C564E]">
                      {service.details.join(' · ')}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#1F1D1A]/10 flex items-center justify-between gap-3">
                    <span className="text-[12px] text-[#5C564E]">
                      {service.investmentNote}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRequestService(service.inquiryValue)}
                      className="group inline-flex items-center gap-2 text-[12.5px] font-medium tracking-[0.06em] text-[#1F1D1A] hover:opacity-70 transition-opacity cursor-pointer whitespace-nowrap"
                    >
                      <span>Orçamento</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 03 · Abordagem / Processo Band (matching reference PROCESS strip) */}
          <section
            id="abordagem"
            aria-labelledby="abordagem-heading"
            className="px-5 sm:px-8 lg:px-12 pb-16 md:pb-24"
          >
            <div className="plaster-surface border border-[#1F1D1A]/10 px-6 sm:px-10 lg:px-14 py-12 md:py-16">
              <div className="text-center mb-10 md:mb-12">
                <p className="text-[12px] tracking-[0.16em] text-[#5C564E] mb-2 tabular-nums">
                  03 · Processo
                </p>
                <h2
                  id="abordagem-heading"
                  className="font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-normal text-[#1F1D1A]"
                >
                  Como trabalhamos juntos
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4 items-start">
                {PROCESS_STEPS.map((step, index) => (
                  <div
                    key={step.number}
                    className="relative flex flex-col lg:pr-6"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-[12px] tracking-[0.14em] text-[#5C564E] tabular-nums">
                        {step.number}
                      </span>
                      {index < PROCESS_STEPS.length - 1 && (
                        <span
                          className="hidden lg:inline-flex items-center flex-1 text-[#1F1D1A]/40"
                          aria-hidden="true"
                        >
                          <span className="h-[1px] flex-1 bg-[#1F1D1A]/25" />
                          <ArrowRight className="w-3.5 h-3.5 -ml-1 stroke-[1.3]" />
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-[25px] leading-tight text-[#1F1D1A]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-[1.65] text-[#4C4740] max-w-[26ch]">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Adjacent Editorial Testimonials */}
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
              {siteConfig.testimonials.map((item) => (
                <figure
                  key={item.id}
                  className="border border-[#1F1D1A]/10 bg-[#F4F1EC] p-6 sm:p-8 flex flex-col justify-between"
                >
                  <blockquote className="font-serif italic text-[20px] sm:text-[22px] leading-[1.5] text-[#1F1D1A]">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="mt-5 pt-4 border-t border-[#1F1D1A]/10">
                    <span className="block text-[13.5px] font-medium text-[#1F1D1A]">
                      {item.names}
                    </span>
                    <span className="block text-[12px] text-[#5C564E] mt-0.5">
                      {item.eventDetail}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

          {/* 04 · Interactive Couple Albums Gallery */}
          <GallerySection
            albums={albums}
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            onSelectCategory={setActiveCategory}
            onSearchChange={setSearchQuery}
            onSelectAlbum={setSelectedAlbum}
            onOpenStudioPanel={handleOpenAdmin}
          />

          {/* 05 · Dúvidas Frequentes (FAQ Accordion) */}
          <section
            id="duvidas"
            aria-labelledby="duvidas-heading"
            className="px-5 sm:px-8 lg:px-12 py-16 md:py-24 border-t border-[#1F1D1A]/12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
              <div className="lg:col-span-4">
                <p className="text-[12px] tracking-[0.14em] text-[#5C564E] mb-2 tabular-nums">
                  05 · Dúvidas
                </p>
                <h2
                  id="duvidas-heading"
                  className="font-serif text-[clamp(2rem,3.4vw,2.9rem)] leading-[1.08] font-normal text-[#1F1D1A]"
                >
                  Perguntas frequentes
                </h2>
              </div>

              <div className="lg:col-span-8 border-t border-[#1F1D1A]/14 divide-y divide-[#1F1D1A]/14">
                {siteConfig.faqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                        aria-expanded={isOpen}
                        className="w-full py-5 flex items-center justify-between gap-6 text-left cursor-pointer focus-visible:outline-1 focus-visible:outline-[#1F1D1A]"
                      >
                        <span className="font-serif text-[22px] sm:text-[24px] leading-snug text-[#1F1D1A]">
                          {faq.question}
                        </span>
                        <span className="shrink-0 text-[#5C564E]" aria-hidden="true">
                          {isOpen ? (
                            <Minus className="w-4 h-4 stroke-[1.5]" />
                          ) : (
                            <Plus className="w-4 h-4 stroke-[1.5]" />
                          )}
                        </span>
                      </button>
                      {isOpen && (
                        <div className="pb-6 pr-8 text-[14.5px] leading-[1.7] text-[#4C4740] max-w-2xl">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Sobre a Villardo Photo */}
          <section
            id="sobre"
            aria-labelledby="sobre-heading"
            className="px-5 sm:px-8 lg:px-12 py-16 md:py-24 border-t border-[#1F1D1A]/12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
              <div className="lg:col-span-5">
                <div className="border border-[#1F1D1A]/12 bg-[#F4F1EC] p-3">
                  <PhotoFrame
                    src={siteConfig.aboutImage}
                    alt="Casal fundador da Villardo Photo sorrindo de mãos dadas"
                    fallbackTitle={siteConfig.brandName}
                    className="w-full aspect-[4/5]"
                    imgClassName="object-top"
                  />
                </div>
              </div>

              <div className="lg:col-span-7 max-w-xl">
                <p className="text-[12px] tracking-[0.14em] text-[#5C564E] mb-3">
                  Quem somos
                </p>
                <h2
                  id="sobre-heading"
                  className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-normal text-[#1F1D1A]"
                >
                  {siteConfig.aboutHeading}
                </h2>

                <div className="mt-6 space-y-5 text-[15.5px] leading-[1.8] text-[#4C4740]">
                  <p>{siteConfig.aboutParagraph1}</p>
                  <p>{siteConfig.aboutParagraph2}</p>
                  <p className="font-serif italic text-[24px] sm:text-[26px] leading-[1.35] text-[#1F1D1A] pt-2">
                    {siteConfig.aboutClosingQuote}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 06 · Contato & Formulário */}
          <ContactSection
            config={siteConfig}
            selectedService={selectedService}
            onServiceChange={setSelectedService}
            onOpenLegal={setLegalTab}
            onRecordInquiry={handleRecordInquiry}
          />
        </main>

        {/* Signature Obsidian Bottom CTA Band & Footer */}
        <footer className="bg-[#1B1A18] text-[#EDE9E3]">
          <div className="px-5 sm:px-8 lg:px-12 py-10 md:py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-b border-[#EDE9E3]/12">
            <div>
              <p className="text-[11.5px] tracking-[0.16em] text-[#EDE9E3]/65">
                Prontos para começar?
              </p>
              <p className="mt-1.5 font-serif text-[26px] sm:text-[30px] leading-tight text-[#F4F1EC]">
                Vamos planejar a fotografia do seu casamento.
              </p>
            </div>

            <div className="hidden md:block h-12 w-[1px] bg-[#EDE9E3]/20" aria-hidden="true" />

            <button
              type="button"
              onClick={() => scrollToSection('contato')}
              className="group inline-flex items-center justify-center gap-4 px-7 py-3.5 bg-[#EDE9E3] text-[#1B1A18] text-[12px] font-medium tracking-[0.1em] hover:bg-[#F7F5F1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Agendar Consulta</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>

          <div className="px-5 sm:px-8 lg:px-12 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-[12px] text-[#EDE9E3]/65">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-[#F4F1EC]/90">{siteConfig.brandName}</span>
              <span aria-hidden="true">·</span>
              <span>© 2026</span>
              {siteConfig.cnpj && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {siteConfig.legalName ? `${siteConfig.legalName} — ` : ''}
                    CNPJ {siteConfig.cnpj}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#F4F1EC] transition-colors"
              >
                {siteConfig.handle}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
              <a
                href={`mailto:${siteConfig.email}`}
                className="hover:text-[#F4F1EC] transition-colors"
              >
                {siteConfig.email}
              </a>
              <span aria-hidden="true">·</span>
              <a
                href={`tel:${siteConfig.phoneRaw}`}
                className="hover:text-[#F4F1EC] transition-colors"
              >
                {siteConfig.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="px-5 sm:px-8 lg:px-12 py-3.5 border-t border-[#EDE9E3]/10 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#EDE9E3]/55">
            <span>Todos os direitos autorais reservados (Lei nº 9.610/98)</span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <button
                type="button"
                onClick={handleOpenAdmin}
                className="hover:text-[#F4F1EC] transition-colors cursor-pointer"
              >
                Painel Admin
              </button>
              <button
                type="button"
                onClick={() => setLegalTab('privacidade')}
                className="hover:text-[#F4F1EC] transition-colors cursor-pointer"
              >
                Privacidade (LGPD)
              </button>
              <button
                type="button"
                onClick={() => setLegalTab('termos')}
                className="hover:text-[#F4F1EC] transition-colors cursor-pointer"
              >
                Termos de Uso
              </button>
              <button
                type="button"
                onClick={() => setLegalTab('cookies')}
                className="hover:text-[#F4F1EC] transition-colors cursor-pointer"
              >
                Cookies
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
          className="fixed inset-0 z-50 md:hidden bg-[#1B1A18]/50 backdrop-blur-xs flex justify-end"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div
            className="w-full max-w-[300px] h-full bg-[#F4F1EC] p-6 flex flex-col justify-between border-l border-[#1F1D1A]/12"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#1F1D1A]/12">
                <span className="font-serif text-[22px] text-[#1F1D1A]">
                  {siteConfig.brandName}
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Fechar menu"
                  className="p-2 text-[#1F1D1A] cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col divide-y divide-[#1F1D1A]/10">
                {NAV_CHAPTERS.map((chapter) => (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => scrollToSection(chapter.id)}
                    className="py-4 flex items-center justify-between text-left cursor-pointer"
                  >
                    <span className="font-serif text-[24px] text-[#1F1D1A]">
                      {chapter.label}
                    </span>
                    <span className="text-[11px] tracking-[0.14em] text-[#5C564E] tabular-nums">
                      {chapter.number}
                    </span>
                  </button>
                ))}
              </nav>
            </div>

            <div className="pt-6 border-t border-[#1F1D1A]/12 space-y-2 text-[12.5px] text-[#5C564E]">
              <p className="break-all">{siteConfig.email}</p>
              <p className="tabular-nums">{siteConfig.phoneDisplay}</p>
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block underline underline-offset-4 hover:text-[#1F1D1A] transition-colors"
              >
                {siteConfig.handle}
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Quick Search Overlay (wired to TopBar Search button) */}
      {isSearchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Buscar fotografias na galeria"
          className="fixed inset-0 z-50 bg-[#1B1A18]/55 backdrop-blur-xs flex items-start justify-center pt-20 px-4"
          onClick={() => setIsSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#F4F1EC] border border-[#1F1D1A]/16 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="font-serif text-[22px] text-[#1F1D1A]">
                Buscar na galeria
              </span>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Fechar busca"
                className="p-1.5 text-[#5C564E] hover:text-[#1F1D1A] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleQuickSearchSubmit(searchQuery);
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#5C564E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Casamento, Petrópolis, pré-wedding, detalhes..."
                  className="w-full h-11 pl-10 pr-3 bg-[#EDE9E3] border border-[#1F1D1A]/16 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
                />
              </div>
              <button
                type="submit"
                className="px-5 h-11 bg-[#1F1D1A] text-[#F4F1EC] text-[12px] font-medium tracking-[0.06em] hover:bg-[#34302B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Buscar
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] text-[#5C564E]">
              <span>Sugestões:</span>
              {['Petrópolis', 'Itaipava', 'Detalhes', 'Pré-Wedding'].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => handleQuickSearchSubmit(term)}
                  className="underline underline-offset-4 hover:text-[#1F1D1A] cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Multi-photo Album Story Viewer */}
      <AlbumModal
        album={selectedAlbum}
        onClose={() => setSelectedAlbum(null)}
        onRequestSimilar={handleRequestSimilarFromAlbum}
      />

      {/* Legal Modal (LGPD, Copyright, Terms, Cookies) */}
      <LegalModal
        config={siteConfig}
        activeTab={legalTab}
        onChangeTab={setLegalTab}
        onClose={() => setLegalTab(null)}
        onClearLocalData={handleClearLocalData}
      />

      {/* Discreet Floating WhatsApp Button */}
      <WhatsAppFloat
        whatsappNumber={siteConfig.whatsappNumber}
        liftForPrivacyBar={showPrivacyBar}
      />

      {/* Compact Left-Side LGPD Cookie Notice */}
      {showPrivacyBar && (
        <div
          role="region"
          aria-label="Aviso de privacidade e armazenamento local"
          className="fixed bottom-5 left-5 right-5 sm:right-auto lg:left-[96px] sm:w-[340px] z-40 bg-[#1B1A18]/96 backdrop-blur-sm text-[#EDE9E3] border border-[#EDE9E3]/18 shadow-[0_10px_28px_rgba(27,26,24,0.3)]"
        >
          <div className="p-4 flex flex-col gap-3 text-[12px]">
            <p className="text-[#EDE9E3]/85 leading-relaxed">
              Usamos apenas armazenamento local essencial (LGPD).{' '}
              <button
                type="button"
                onClick={() => setLegalTab('privacidade')}
                className="underline underline-offset-2 text-[#F4F1EC] hover:opacity-80 cursor-pointer"
              >
                Privacidade
              </button>
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => handleAcknowledgePrivacy('essential')}
                className="px-3 py-1.5 text-[11px] tracking-[0.04em] border border-[#EDE9E3]/30 text-[#EDE9E3] hover:bg-[#EDE9E3]/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                Apenas essenciais
              </button>
              <button
                type="button"
                onClick={() => handleAcknowledgePrivacy('accepted')}
                className="px-3 py-1.5 text-[11px] font-medium tracking-[0.04em] bg-[#EDE9E3] text-[#1B1A18] hover:bg-[#F7F5F1] transition-colors whitespace-nowrap cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

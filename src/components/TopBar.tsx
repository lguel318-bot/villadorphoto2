import { Search, Menu } from 'lucide-react';
import { STUDIO_CONTACT } from '../data/studio';

interface TopBarProps {
  onNavigate: (id: string) => void;
  onOpenSearch: () => void;
  onOpenMenu: () => void;
}

const LINKS = [
  { id: 'servicos', label: 'Serviços' },
  { id: 'abordagem', label: 'Abordagem' },
  { id: 'galeria', label: 'Galeria' },
  { id: 'duvidas', label: 'Dúvidas' },
  { id: 'contato', label: 'Contato' },
];

export function TopBar({ onNavigate, onOpenSearch, onOpenMenu }: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 w-full bg-[#EDE9E3]/92 backdrop-blur-md border-b border-[#1F1D1A]/10">
      <div className="flex h-16 md:h-[72px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
        {/* Zone 1: Single-line brand title */}
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('inicio');
          }}
          className="font-serif text-[22px] tracking-[0.02em] font-medium text-[#1F1D1A] whitespace-nowrap shrink-0 hover:opacity-70 transition-opacity focus-visible:outline-1 focus-visible:outline-[#1F1D1A] focus-visible:outline-offset-4"
        >
          {STUDIO_CONTACT.brandName}
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7 lg:gap-8 text-[13px] font-normal tracking-[0.03em] text-[#3B3732]"
        >
          {LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#1F1D1A] transition-colors cursor-pointer after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#1F1D1A] hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-1 focus-visible:outline-[#1F1D1A] focus-visible:outline-offset-4"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary action + compact search/menu */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Buscar na galeria de fotos"
            className="inline-flex h-10 w-10 items-center justify-center text-[#1F1D1A] hover:bg-[#1F1D1A]/6 transition-colors cursor-pointer focus-visible:outline-1 focus-visible:outline-[#1F1D1A]"
          >
            <Search className="w-[17px] h-[17px] stroke-[1.5]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('contato')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-[12px] font-medium tracking-[0.06em] text-[#F4F1EC] bg-[#1F1D1A] hover:bg-[#34302B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-1 focus-visible:outline-[#1F1D1A] focus-visible:outline-offset-2"
          >
            Agendar Data
          </button>

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Abrir menu de navegação"
            className="inline-flex md:hidden h-10 w-10 items-center justify-center text-[#1F1D1A] hover:bg-[#1F1D1A]/6 transition-colors cursor-pointer focus-visible:outline-1 focus-visible:outline-[#1F1D1A]"
          >
            <Menu className="w-[19px] h-[19px] stroke-[1.5]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}

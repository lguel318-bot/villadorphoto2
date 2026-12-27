import { NAV_CHAPTERS, STUDIO_CONTACT } from '../data/studio';

interface SidebarRailProps {
  activeSection: string;
  onNavigate: (id: string) => void;
}

export function SidebarRail({ activeSection, onNavigate }: SidebarRailProps) {
  return (
    <aside
      aria-label="Navegação lateral por capítulos"
      className="hidden lg:flex fixed top-0 left-0 z-30 h-screen w-[76px] flex-col items-center justify-between border-r border-[#1F1D1A]/12 bg-[#F4F1EC]/95 backdrop-blur-sm py-7"
    >
      <button
        type="button"
        onClick={() => onNavigate('inicio')}
        aria-label="Voltar ao início - Villardo Photo"
        className="font-serif text-[32px] leading-none font-normal text-[#1F1D1A] hover:opacity-65 transition-opacity cursor-pointer focus-visible:outline-1 focus-visible:outline-[#1F1D1A] focus-visible:outline-offset-4"
      >
        {STUDIO_CONTACT.shortMark}
      </button>

      <nav className="flex flex-col items-center gap-6 my-auto">
        {NAV_CHAPTERS.map((chapter) => {
          const isActive = activeSection === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onNavigate(chapter.id)}
              aria-current={isActive ? 'true' : undefined}
              className="group flex flex-col items-center gap-1.5 cursor-pointer focus-visible:outline-1 focus-visible:outline-[#1F1D1A] focus-visible:outline-offset-4"
            >
              <span
                className={`text-[10px] tracking-[0.14em] tabular-nums transition-colors ${
                  isActive
                    ? 'font-semibold text-[#1F1D1A]'
                    : 'font-normal text-[#5C564E]/75 group-hover:text-[#1F1D1A]'
                }`}
              >
                {chapter.number}
              </span>
              <span
                className={`w-[1px] transition-all duration-200 ${
                  isActive
                    ? 'h-3 bg-[#1F1D1A]'
                    : 'h-2 bg-[#1F1D1A]/20 group-hover:bg-[#1F1D1A]/50'
                }`}
                aria-hidden="true"
              />
              <span
                className={`writing-vertical text-[9.5px] tracking-[0.18em] transition-colors ${
                  isActive
                    ? 'text-[#1F1D1A] font-medium'
                    : 'text-[#5C564E]/70 group-hover:text-[#1F1D1A]'
                }`}
              >
                {chapter.label}
              </span>
            </button>
          );
        })}
      </nav>

      <span className="h-4" aria-hidden="true" />
    </aside>
  );
}

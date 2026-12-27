import { ArrowUpRight, Search, Upload, X } from 'lucide-react';
import {
  GALLERY_CATEGORIES,
  type AlbumItem,
  type PhotoCategory,
} from '../data/studio';
import { PhotoFrame } from './PhotoFrame';

interface GallerySectionProps {
  albums: AlbumItem[];
  activeCategory: PhotoCategory;
  searchQuery: string;
  onSelectCategory: (category: PhotoCategory) => void;
  onSearchChange: (value: string) => void;
  onSelectAlbum: (album: AlbumItem) => void;
  onOpenStudioPanel: () => void;
}

export function GallerySection({
  albums,
  activeCategory,
  searchQuery,
  onSelectCategory,
  onSearchChange,
  onSelectAlbum,
  onOpenStudioPanel,
}: GallerySectionProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredAlbums = albums.filter((album) => {
    const matchesCategory =
      activeCategory === 'todos' || album.category === activeCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      album.title.toLowerCase().includes(normalizedQuery) ||
      album.coupleOrSubject.toLowerCase().includes(normalizedQuery) ||
      album.location.toLowerCase().includes(normalizedQuery) ||
      album.categoryLabel.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <section
      id="galeria"
      aria-labelledby="galeria-heading"
      className="px-5 sm:px-8 lg:px-12 py-16 md:py-24 border-t border-[#1F1D1A]/12"
    >
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8 md:mb-10">
        <div>
          <p className="text-[12px] tracking-[0.14em] text-[#5C564E] mb-2 tabular-nums">
            04 · Galeria
          </p>
          <h2
            id="galeria-heading"
            className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.08] font-normal text-[#1F1D1A]"
          >
            Álbuns & histórias
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Inline gallery search input */}
          <div className="relative w-full sm:w-[230px] shrink-0">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5C564E] pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar álbum..."
              aria-label="Filtrar álbuns por local, casal ou categoria"
              className="w-full h-10 pl-10 pr-9 bg-[#F4F1EC] border border-[#1F1D1A]/16 text-[13px] text-[#1F1D1A] placeholder:text-[#5C564E]/75 focus:outline-none focus:border-[#1F1D1A] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Limpar busca"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5C564E] hover:text-[#1F1D1A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenStudioPanel}
            className="inline-flex h-10 items-center gap-2 px-4 border border-[#1F1D1A]/20 text-[12px] tracking-[0.04em] text-[#1F1D1A] hover:bg-[#1F1D1A]/6 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 stroke-[1.6]" aria-hidden="true" />
            <span>Subir fotos</span>
          </button>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div
        role="tablist"
        aria-label="Categorias de álbuns"
        className="flex flex-wrap items-center gap-2 border-b border-[#1F1D1A]/12 pb-4 mb-8"
      >
        {GALLERY_CATEGORIES.map((category) => {
          const isActive = activeCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(category.id)}
              className={`px-4 py-2 text-[12px] tracking-[0.06em] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-1 focus-visible:outline-[#1F1D1A] ${
                isActive
                  ? 'bg-[#1F1D1A] text-[#F4F1EC] font-medium'
                  : 'bg-transparent text-[#5C564E] hover:text-[#1F1D1A] hover:bg-[#1F1D1A]/6'
              }`}
            >
              {category.label}
            </button>
          );
        })}
        <span className="ml-auto hidden sm:inline text-[12px] text-[#5C564E] tabular-nums">
          {filteredAlbums.length}{' '}
          {filteredAlbums.length === 1 ? 'álbum' : 'álbuns'}
        </span>
      </div>

      {/* Album Grid */}
      {filteredAlbums.length === 0 ? (
        <div className="py-16 px-6 text-center border border-[#1F1D1A]/12 bg-[#F4F1EC]">
          <p className="font-serif text-2xl text-[#1F1D1A]">Sem álbuns</p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('todos');
              onSearchChange('');
            }}
            className="mt-4 px-5 py-2.5 text-[12px] tracking-[0.08em] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] transition-colors cursor-pointer"
          >
            Ver todos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-7">
          {filteredAlbums.map((album) => {
            const cover =
              album.photos.find((p) => p.id === album.coverPhotoId) ??
              album.photos[0];
            if (!cover) return null;

            return (
              <article
                key={album.id}
                className={`group flex flex-col border border-[#1F1D1A]/12 bg-[#F4F1EC] transition-colors hover:border-[#1F1D1A]/32 ${
                  activeCategory === 'todos' && !normalizedQuery
                    ? album.gridSpanClass ?? ''
                    : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectAlbum(album)}
                  aria-label={`Abrir álbum: ${album.title} (${album.photos.length} fotos)`}
                  className="flex flex-col h-full text-left cursor-pointer focus-visible:outline-1 focus-visible:outline-[#1F1D1A] focus-visible:outline-offset-[-2px]"
                >
                  <div
                    className={`relative w-full overflow-hidden flex-1 ${
                      activeCategory === 'todos' &&
                      !normalizedQuery &&
                      album.gridSpanClass === 'md:row-span-2'
                        ? 'min-h-[420px] md:min-h-full aspect-[3/4] md:aspect-auto'
                        : album.aspectClass
                    }`}
                  >
                    <PhotoFrame
                      src={cover.src}
                      alt={cover.alt || album.title}
                      monochrome={cover.monochrome}
                      fallbackTitle={album.title}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 px-4 py-3.5 border-t border-[#1F1D1A]/10 bg-[#F4F1EC]">
                    <div className="min-w-0">
                      <h3 className="font-serif text-[21px] leading-snug text-[#1F1D1A] truncate">
                        {album.title}
                      </h3>
                      <p className="text-[12px] text-[#5C564E] truncate tabular-nums">
                        {album.location} · {album.categoryLabel} ·{' '}
                        {album.photos.length}{' '}
                        {album.photos.length === 1 ? 'foto' : 'fotos'}
                      </p>
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 text-[#5C564E] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1F1D1A]"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { AlbumItem } from '../data/studio';

interface AlbumModalProps {
  album: AlbumItem | null;
  onClose: () => void;
  onRequestSimilar: (categoryLabel: string) => void;
}

export function AlbumModal({
  album,
  onClose,
  onRequestSimilar,
}: AlbumModalProps) {
  const [photoIndex, setPhotoIndex] = useState(0);

  // Reset to cover photo when switching albums
  useEffect(() => {
    if (!album) return;
    const coverIdx = album.photos.findIndex((p) => p.id === album.coverPhotoId);
    setPhotoIndex(coverIdx >= 0 ? coverIdx : 0);
  }, [album]);

  const photos = album?.photos ?? [];
  const currentPhoto = photos[photoIndex] ?? photos[0];
  const hasPrev = photoIndex > 0;
  const hasNext = photoIndex < photos.length - 1;

  useEffect(() => {
    if (!album) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft' && hasPrev) {
        setPhotoIndex((prev) => Math.max(0, prev - 1));
      }
      if (event.key === 'ArrowRight' && hasNext) {
        setPhotoIndex((prev) => Math.min(photos.length - 1, prev + 1));
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [album, hasPrev, hasNext, photos.length, onClose]);

  if (!album || !currentPhoto) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Álbum: ${album.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151412]/94 backdrop-blur-sm p-3 sm:p-6 lg:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col lg:flex-row w-full max-w-6xl max-h-[92vh] bg-[#F4F1EC] border border-[#1F1D1A]/15 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar álbum"
          className="absolute top-3 right-3 z-20 inline-flex h-10 w-10 items-center justify-center bg-[#1F1D1A]/85 text-[#F4F1EC] hover:bg-[#1F1D1A] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Main Photo Stage */}
        <div className="relative flex-1 bg-[#1B1A18] flex flex-col justify-between min-h-[300px] lg:min-h-[580px] overflow-hidden">
          <div className="flex-1 flex items-center justify-center p-2 sm:p-4 overflow-hidden">
            <img
              src={currentPhoto.src}
              alt={currentPhoto.alt || currentPhoto.caption || album.title}
              referrerPolicy="no-referrer"
              className={`max-h-[54vh] lg:max-h-[70vh] w-auto max-w-full object-contain ${
                currentPhoto.monochrome ? 'grayscale contrast-105' : ''
              }`}
            />
          </div>

          {/* Prev / Next Controls + Counter */}
          {photos.length > 1 && (
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-between px-3 sm:px-4 pointer-events-none">
              <button
                type="button"
                disabled={!hasPrev}
                onClick={() => hasPrev && setPhotoIndex((p) => p - 1)}
                aria-label="Foto anterior do álbum"
                className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center bg-[#1F1D1A]/80 text-[#F4F1EC] hover:bg-[#1F1D1A] disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={!hasNext}
                onClick={() => hasNext && setPhotoIndex((p) => p + 1)}
                aria-label="Próxima foto do álbum"
                className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center bg-[#1F1D1A]/80 text-[#F4F1EC] hover:bg-[#1F1D1A] disabled:opacity-25 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Thumbnail Strip */}
          {photos.length > 1 && (
            <div className="flex items-center gap-2 px-4 py-3 bg-[#141311] border-t border-[#EDE9E3]/10 overflow-x-auto">
              {photos.map((photo, index) => {
                const isSelected = index === photoIndex;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setPhotoIndex(index)}
                    aria-label={`Ver foto ${index + 1} de ${photos.length}`}
                    className={`relative h-12 w-16 shrink-0 overflow-hidden border transition-opacity cursor-pointer ${
                      isSelected
                        ? 'border-[#EDE9E3] opacity-100'
                        : 'border-transparent opacity-50 hover:opacity-85'
                    }`}
                  >
                    <img
                      src={photo.src}
                      alt=""
                      className={`h-full w-full object-cover ${
                        photo.monochrome ? 'grayscale' : ''
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Story Sidebar */}
        <div className="w-full lg:w-[320px] shrink-0 p-6 sm:p-7 flex flex-col justify-between bg-[#F4F1EC] border-t lg:border-t-0 lg:border-l border-[#1F1D1A]/12 overflow-y-auto">
          <div>
            <p className="text-[12px] tracking-[0.08em] text-[#5C564E] flex items-center gap-2 tabular-nums">
              <span>{album.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>
                {String(photoIndex + 1).padStart(2, '0')} /{' '}
                {String(photos.length).padStart(2, '0')}
              </span>
            </p>

            <h3 className="mt-2 font-serif text-[30px] leading-[1.08] text-[#1F1D1A]">
              {album.title}
            </h3>
            <p className="mt-1 text-[13.5px] text-[#5C564E]">
              {album.location}
              {album.date ? ` · ${album.date}` : ''}
            </p>

            {album.story && (
              <p className="mt-5 text-[14px] leading-[1.65] text-[#4C4740]">
                {album.story}
              </p>
            )}

            {currentPhoto.caption && (
              <p className="mt-5 pt-4 border-t border-[#1F1D1A]/10 text-[12.5px] text-[#5C564E]">
                {currentPhoto.caption}
              </p>
            )}
          </div>

          <div className="mt-7 pt-5 border-t border-[#1F1D1A]/12">
            <button
              type="button"
              onClick={() => onRequestSimilar(album.categoryLabel)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-[12px] font-medium tracking-[0.08em] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] transition-colors cursor-pointer"
            >
              <span>Consultar orçamento</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

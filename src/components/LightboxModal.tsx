import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { GalleryPhoto } from '../data/studio';
import { PhotoFrame } from './PhotoFrame';

interface LightboxModalProps {
  photos: GalleryPhoto[];
  selectedPhoto: GalleryPhoto | null;
  onClose: () => void;
  onSelectPhoto: (photo: GalleryPhoto) => void;
  onRequestSimilar: (categoryLabel: string) => void;
}

export function LightboxModal({
  photos,
  selectedPhoto,
  onClose,
  onSelectPhoto,
  onRequestSimilar,
}: LightboxModalProps) {
  const currentIndex = selectedPhoto
    ? photos.findIndex((p) => p.id === selectedPhoto.id)
    : -1;

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < photos.length - 1;

  useEffect(() => {
    if (!selectedPhoto) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft' && hasPrev) {
        onSelectPhoto(photos[currentIndex - 1]);
      }
      if (event.key === 'ArrowRight' && hasNext) {
        onSelectPhoto(photos[currentIndex + 1]);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedPhoto, currentIndex, hasPrev, hasNext, photos, onClose, onSelectPhoto]);

  if (!selectedPhoto) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Visualização ampliada: ${selectedPhoto.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151412]/94 backdrop-blur-sm p-4 sm:p-6 lg:p-10"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col lg:flex-row w-full max-w-6xl max-h-[92vh] bg-[#F4F1EC] border border-[#1F1D1A]/15 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar visualização"
          className="absolute top-3 right-3 z-20 inline-flex h-10 w-10 items-center justify-center bg-[#1F1D1A]/85 text-[#F4F1EC] hover:bg-[#1F1D1A] transition-colors cursor-pointer focus-visible:outline-1 focus-visible:outline-[#F4F1EC]"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Image Pane */}
        <div className="relative flex-1 bg-[#1B1A18] flex items-center justify-center min-h-[280px] lg:min-h-[560px] overflow-hidden">
          {selectedPhoto.cropRightHalf ? (
            <div className="relative w-full h-[340px] sm:h-[440px] lg:h-[600px] overflow-hidden">
              <PhotoFrame
                src={selectedPhoto.src}
                alt={selectedPhoto.alt}
                cropRightHalf
                monochrome={selectedPhoto.monochrome}
                fallbackTitle={selectedPhoto.title}
                className="w-full h-full"
                loading="eager"
              />
            </div>
          ) : (
            <img
              src={selectedPhoto.src}
              alt={selectedPhoto.alt}
              referrerPolicy="no-referrer"
              className={`max-h-[60vh] lg:max-h-[82vh] w-auto max-w-full object-contain ${
                selectedPhoto.monochrome ? 'grayscale contrast-105' : ''
              }`}
            />
          )}

          {/* Prev / Next Navigation */}
          <div className="absolute inset-x-0 bottom-3 flex items-center justify-between px-4 pointer-events-none">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => hasPrev && onSelectPhoto(photos[currentIndex - 1])}
              aria-label="Fotografia anterior"
              className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center bg-[#1F1D1A]/80 text-[#F4F1EC] hover:bg-[#1F1D1A] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <span className="text-[11px] tracking-[0.14em] text-[#F4F1EC] bg-[#1F1D1A]/75 px-3 py-1.5 tabular-nums">
              {String(currentIndex + 1).padStart(2, '0')} /{' '}
              {String(photos.length).padStart(2, '0')}
            </span>

            <button
              type="button"
              disabled={!hasNext}
              onClick={() => hasNext && onSelectPhoto(photos[currentIndex + 1])}
              aria-label="Próxima fotografia"
              className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center bg-[#1F1D1A]/80 text-[#F4F1EC] hover:bg-[#1F1D1A] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Metadata Sidebar */}
        <div className="w-full lg:w-[340px] shrink-0 p-6 sm:p-8 flex flex-col justify-between bg-[#F4F1EC] border-t lg:border-t-0 lg:border-l border-[#1F1D1A]/12 overflow-y-auto">
          <div>
            <p className="text-[12px] tracking-[0.1em] text-[#5C564E] flex items-center gap-2">
              <span>{selectedPhoto.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedPhoto.date}</span>
            </p>
            <h3 className="mt-2 font-serif text-[30px] leading-[1.1] text-[#1F1D1A]">
              {selectedPhoto.title}
            </h3>
            <p className="mt-1 text-[14px] text-[#3B3732]">
              {selectedPhoto.coupleOrSubject} · {selectedPhoto.location}
            </p>

            <div className="my-6 h-[1px] bg-[#1F1D1A]/12" />

            <p className="text-[14px] leading-[1.7] text-[#4C4740]">
              {selectedPhoto.story}
            </p>

            <p className="mt-6 text-[12px] text-[#5C564E] tabular-nums">
              {selectedPhoto.cameraSpec}
            </p>
          </div>

          <div className="mt-8 pt-5 border-t border-[#1F1D1A]/12 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => onRequestSimilar(selectedPhoto.categoryLabel)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-[12px] font-medium tracking-[0.08em] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] transition-colors cursor-pointer"
            >
              <span>Orçamento semelhante</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

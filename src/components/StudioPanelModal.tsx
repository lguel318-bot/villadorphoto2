import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  ImagePlus,
  Pencil,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  GALLERY_CATEGORIES,
  type AlbumItem,
  type AlbumPhoto,
  type PhotoCategory,
} from '../data/studio';
import { compressImageFile } from '../lib/albumStore';

interface StudioPanelModalProps {
  isOpen: boolean;
  albums: AlbumItem[];
  onClose: () => void;
  onSaveAlbums: (albums: AlbumItem[]) => Promise<void>;
  onResetDefaults: () => Promise<void>;
}

type EditableCategory = Exclude<PhotoCategory, 'todos'>;

const CATEGORY_OPTIONS = GALLERY_CATEGORIES.filter(
  (c): c is { id: EditableCategory; label: string } => c.id !== 'todos'
);

function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function StudioPanelModal({
  isOpen,
  albums,
  onClose,
  onSaveAlbums,
  onResetDefaults,
}: StudioPanelModalProps) {
  const [editingAlbumId, setEditingAlbumId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Draft fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EditableCategory>('casamentos');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [story, setStory] = useState('');
  const [photos, setPhotos] = useState<AlbumPhoto[]>([]);
  const [coverPhotoId, setCoverPhotoId] = useState('');

  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEditorOpen = isCreating || Boolean(editingAlbumId);

  const openNewAlbum = () => {
    setEditingAlbumId(null);
    setIsCreating(true);
    setTitle('');
    setCategory('casamentos');
    setLocation('Petrópolis, RJ');
    setDate(new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }));
    setStory('');
    setPhotos([]);
    setCoverPhotoId('');
    setFeedback('');
  };

  const openEditAlbum = (album: AlbumItem) => {
    setIsCreating(false);
    setEditingAlbumId(album.id);
    setTitle(album.title);
    setCategory(album.category);
    setLocation(album.location);
    setDate(album.date);
    setStory(album.story);
    setPhotos(album.photos);
    setCoverPhotoId(album.coverPhotoId || album.photos[0]?.id || '');
    setFeedback('');
  };

  const cancelEditor = () => {
    setIsCreating(false);
    setEditingAlbumId(null);
    setFeedback('');
  };

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const imageFiles = Array.from(fileList).filter((file) =>
      file.type.startsWith('image/')
    );
    if (imageFiles.length === 0) {
      setFeedback('Selecione arquivos de imagem (JPG, PNG ou WebP).');
      return;
    }

    setIsUploading(true);
    setFeedback('');
    try {
      const uploaded: AlbumPhoto[] = [];
      for (const file of imageFiles) {
        const compressedSrc = await compressImageFile(file, 1600);
        uploaded.push({
          id: generateId('photo'),
          src: compressedSrc,
          alt: title || file.name.replace(/\.[^.]+$/, ''),
          caption: '',
        });
      }
      setPhotos((prev) => {
        const next = [...prev, ...uploaded];
        if (!coverPhotoId && next.length > 0) {
          setCoverPhotoId(next[0].id);
        }
        return next;
      });
    } catch {
      setFeedback('Não foi possível processar uma das imagens.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    void processFiles(event.target.files);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    void processFiles(event.dataTransfer.files);
  };

  const handleRemovePhoto = (photoId: string) => {
    setPhotos((prev) => {
      const next = prev.filter((p) => p.id !== photoId);
      if (coverPhotoId === photoId) {
        setCoverPhotoId(next[0]?.id ?? '');
      }
      return next;
    });
  };

  const handleCaptionChange = (photoId: string, caption: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, caption } : p))
    );
  };

  const handleSaveDraft = async () => {
    if (!title.trim()) {
      setFeedback('Informe o nome do álbum ou casal.');
      return;
    }
    if (photos.length === 0) {
      setFeedback('Adicione pelo menos uma foto.');
      return;
    }

    const categoryMeta =
      CATEGORY_OPTIONS.find((c) => c.id === category) ?? CATEGORY_OPTIONS[0];
    const validCover = photos.some((p) => p.id === coverPhotoId)
      ? coverPhotoId
      : photos[0].id;

    const draftAlbum: AlbumItem = {
      id: editingAlbumId ?? generateId('album'),
      title: title.trim(),
      coupleOrSubject: categoryMeta.label,
      category: categoryMeta.id,
      categoryLabel: categoryMeta.label,
      location: location.trim() || 'Rio de Janeiro, RJ',
      date: date.trim(),
      story: story.trim(),
      coverPhotoId: validCover,
      photos,
      aspectClass: 'aspect-[4/3]',
      updatedAt: Date.now(),
      isDefault: false,
    };

    const nextAlbums = editingAlbumId
      ? albums.map((a) => (a.id === editingAlbumId ? draftAlbum : a))
      : [draftAlbum, ...albums];

    await onSaveAlbums(nextAlbums);
    cancelEditor();
  };

  const handleDeleteAlbum = async (albumId: string) => {
    const nextAlbums = albums.filter((a) => a.id !== albumId);
    await onSaveAlbums(nextAlbums);
    if (editingAlbumId === albumId) {
      cancelEditor();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Painel do Estúdio — Gerenciar álbuns e fotos"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#151412]/72 backdrop-blur-xs p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-4xl max-h-[90vh] bg-[#F4F1EC] border border-[#1F1D1A]/15 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#1F1D1A]/12 bg-[#EDE9E3]">
          <div>
            <p className="text-[11px] tracking-[0.14em] text-[#5C564E]">
              Villardo Photo
            </p>
            <h2 className="font-serif text-[26px] leading-tight text-[#1F1D1A]">
              {isEditorOpen
                ? isCreating
                  ? 'Novo álbum'
                  : 'Editar álbum'
                : 'Painel do Estúdio'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {!isEditorOpen && (
              <button
                type="button"
                onClick={openNewAlbum}
                className="inline-flex items-center gap-2 px-4 py-2 text-[12px] font-medium tracking-[0.06em] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Novo álbum</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel do estúdio"
              className="inline-flex h-9 w-9 items-center justify-center text-[#1F1D1A] hover:bg-[#1F1D1A]/8 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isEditorOpen ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="block text-[12px] text-[#3B3732] mb-1.5">
                    Nome do casal ou álbum *
                  </span>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex.: Ana & Lucas"
                    className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
                  />
                </label>

                <label className="block">
                  <span className="block text-[12px] text-[#3B3732] mb-1.5">
                    Categoria
                  </span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EditableCategory)}
                    className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block text-[12px] text-[#3B3732] mb-1.5">
                    Local
                  </span>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Petrópolis, RJ"
                    className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
                  />
                </label>

                <label className="block">
                  <span className="block text-[12px] text-[#3B3732] mb-1.5">
                    Data
                  </span>
                  <input
                    type="text"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    placeholder="Dezembro 2026"
                    className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="block text-[12px] text-[#3B3732] mb-1.5">
                  Descrição curta
                </span>
                <textarea
                  rows={2}
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                  placeholder="Opcional"
                  className="w-full p-3 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A] resize-none"
                />
              </label>

              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    fileInputRef.current?.click();
                  }
                }}
                className={`border border-dashed p-8 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? 'border-[#1F1D1A] bg-[#1F1D1A]/6'
                    : 'border-[#1F1D1A]/30 bg-[#EDE9E3]/50 hover:bg-[#EDE9E3]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
                <ImagePlus
                  className="w-6 h-6 mx-auto text-[#5C564E] stroke-[1.4]"
                  aria-hidden="true"
                />
                <p className="mt-2.5 text-[14px] text-[#1F1D1A]">
                  {isUploading
                    ? 'Otimizando fotos...'
                    : 'Clique ou arraste suas fotos aqui'}
                </p>
                <p className="mt-1 text-[12px] text-[#5C564E]">
                  Você pode enviar várias imagens de uma vez
                </p>
              </div>

              {/* Photo Previews */}
              {photos.length > 0 && (
                <div>
                  <p className="text-[12px] text-[#5C564E] mb-3 tabular-nums">
                    {photos.length} {photos.length === 1 ? 'foto' : 'fotos'} no álbum · escolha a capa
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {photos.map((photo) => {
                      const isCover = photo.id === coverPhotoId;
                      return (
                        <div
                          key={photo.id}
                          className={`border bg-[#EDE9E3]/60 overflow-hidden ${
                            isCover ? 'border-[#1F1D1A]' : 'border-[#1F1D1A]/15'
                          }`}
                        >
                          <div className="relative aspect-[4/3] bg-[#DDD7CD]">
                            <img
                              src={photo.src}
                              alt={photo.alt}
                              className={`h-full w-full object-cover ${
                                photo.monochrome ? 'grayscale' : ''
                              }`}
                            />
                            <div className="absolute top-2 inset-x-2 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => setCoverPhotoId(photo.id)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                                  isCover
                                    ? 'bg-[#1F1D1A] text-[#F4F1EC]'
                                    : 'bg-[#F4F1EC]/90 text-[#1F1D1A] hover:bg-[#F4F1EC]'
                                }`}
                              >
                                <Star
                                  className="w-3 h-3"
                                  fill={isCover ? 'currentColor' : 'none'}
                                  aria-hidden="true"
                                />
                                <span>{isCover ? 'Capa' : 'Usar capa'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleRemovePhoto(photo.id)}
                                aria-label="Remover foto"
                                className="inline-flex h-7 w-7 items-center justify-center bg-[#F4F1EC]/90 text-[#1F1D1A] hover:bg-[#8B2E24] hover:text-white transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <input
                            type="text"
                            value={photo.caption ?? ''}
                            onChange={(e) =>
                              handleCaptionChange(photo.id, e.target.value)
                            }
                            placeholder="Legenda opcional"
                            className="w-full h-9 px-3 bg-[#F4F1EC] border-t border-[#1F1D1A]/10 text-[12px] text-[#1F1D1A] placeholder:text-[#5C564E]/60 focus:outline-none"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {feedback && (
                <p role="alert" className="text-[13px] text-[#8B2E24]">
                  {feedback}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#1F1D1A]/12">
                <button
                  type="button"
                  onClick={cancelEditor}
                  className="px-5 py-2.5 text-[12px] tracking-[0.06em] border border-[#1F1D1A]/20 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => void handleSaveDraft()}
                  className="px-6 py-2.5 text-[12px] font-medium tracking-[0.08em] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  Salvar álbum
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {albums.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-[#1F1D1A]/20">
                  <p className="font-serif text-2xl text-[#1F1D1A]">
                    Nenhum álbum ainda
                  </p>
                  <button
                    type="button"
                    onClick={openNewAlbum}
                    className="mt-4 px-5 py-2.5 text-[12px] tracking-[0.08em] bg-[#1F1D1A] text-[#F4F1EC] cursor-pointer"
                  >
                    Criar primeiro álbum
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#1F1D1A]/12 border-y border-[#1F1D1A]/12">
                  {albums.map((album) => {
                    const cover =
                      album.photos.find((p) => p.id === album.coverPhotoId) ??
                      album.photos[0];
                    return (
                      <div
                        key={album.id}
                        className="py-3.5 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="h-14 w-20 shrink-0 bg-[#DDD7CD] overflow-hidden border border-[#1F1D1A]/10">
                            {cover && (
                              <img
                                src={cover.src}
                                alt=""
                                className={`h-full w-full object-cover ${
                                  cover.monochrome ? 'grayscale' : ''
                                }`}
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-serif text-[21px] leading-snug text-[#1F1D1A] truncate">
                              {album.title}
                            </p>
                            <p className="text-[12px] text-[#5C564E] tabular-nums truncate">
                              {album.categoryLabel} · {album.photos.length}{' '}
                              {album.photos.length === 1 ? 'foto' : 'fotos'} ·{' '}
                              {album.location}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditAlbum(album)}
                            aria-label={`Editar álbum ${album.title}`}
                            className="inline-flex h-9 w-9 items-center justify-center border border-[#1F1D1A]/16 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteAlbum(album.id)}
                            aria-label={`Excluir álbum ${album.title}`}
                            className="inline-flex h-9 w-9 items-center justify-center border border-[#1F1D1A]/16 text-[#1F1D1A] hover:bg-[#8B2E24] hover:border-[#8B2E24] hover:text-white transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="pt-4 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#5C564E]">
                <span>As alterações ficam salvas neste navegador.</span>
                <button
                  type="button"
                  onClick={() => void onResetDefaults()}
                  className="inline-flex items-center gap-1.5 text-[#1F1D1A] hover:opacity-70 transition-opacity cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Restaurar exemplos</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

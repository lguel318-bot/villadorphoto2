import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  ArrowLeft,
  Contrast,
  ImagePlus,
  Pencil,
  Plus,
  RotateCcw,
  Star,
  Trash2,
} from 'lucide-react';
import {
  GALLERY_CATEGORIES,
  type AlbumItem,
  type AlbumPhoto,
  type PhotoCategory,
} from '../../data/studio';
import { compressImageFile } from '../../lib/albumStore';

interface AdminAlbumsTabProps {
  albums: AlbumItem[];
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

export function AdminAlbumsTab({
  albums,
  onSaveAlbums,
  onResetDefaults,
}: AdminAlbumsTabProps) {
  const [editingAlbumId, setEditingAlbumId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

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
  const [filterCat, setFilterCat] = useState<PhotoCategory>('todos');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isEditorOpen = isCreating || Boolean(editingAlbumId);

  const openNewAlbum = () => {
    setEditingAlbumId(null);
    setIsCreating(true);
    setTitle('');
    setCategory('casamentos');
    setLocation('Petrópolis, RJ');
    setDate(
      new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    );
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

  const closeEditor = () => {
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

  const handleToggleMono = (photoId: string) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, monochrome: !p.monochrome } : p))
    );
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
    closeEditor();
  };

  const handleDeleteAlbum = async (albumId: string) => {
    const nextAlbums = albums.filter((a) => a.id !== albumId);
    await onSaveAlbums(nextAlbums);
    if (editingAlbumId === albumId) {
      closeEditor();
    }
  };

  if (isEditorOpen) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#1F1D1A]/12">
          <button
            type="button"
            onClick={closeEditor}
            className="inline-flex items-center gap-2 text-[13px] text-[#5C564E] hover:text-[#1F1D1A] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Voltar aos álbuns</span>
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

        <div className="bg-[#F4F1EC] border border-[#1F1D1A]/12 p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block sm:col-span-2">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                Descrição curta
              </span>
              <input
                type="text"
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="Opcional"
                className="w-full h-11 px-3.5 bg-[#EDE9E3]/70 border border-[#1F1D1A]/18 text-[14px] text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
              />
            </label>
          </div>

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
                : 'border-[#1F1D1A]/30 bg-[#EDE9E3]/45 hover:bg-[#EDE9E3]'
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
                ? 'Otimizando imagens...'
                : 'Clique ou arraste várias fotos para este álbum'}
            </p>
          </div>

          {photos.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {photos.map((photo) => {
                const isCover = photo.id === coverPhotoId;
                return (
                  <div
                    key={photo.id}
                    className={`border bg-[#EDE9E3]/50 overflow-hidden ${
                      isCover ? 'border-[#1F1D1A]' : 'border-[#1F1D1A]/15'
                    }`}
                  >
                    <div className="relative aspect-[4/3] bg-[#DDD7CD]">
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        className={`h-full w-full object-cover ${
                          photo.monochrome ? 'grayscale contrast-105' : ''
                        }`}
                      />
                      <div className="absolute top-2 inset-x-2 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setCoverPhotoId(photo.id)}
                          className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] cursor-pointer ${
                            isCover
                              ? 'bg-[#1F1D1A] text-[#F4F1EC]'
                              : 'bg-[#F4F1EC]/92 text-[#1F1D1A]'
                          }`}
                        >
                          <Star
                            className="w-3 h-3"
                            fill={isCover ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                          <span>{isCover ? 'Capa' : 'Capa'}</span>
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggleMono(photo.id)}
                            title="Alternar preto e branco"
                            aria-label="Alternar preto e branco"
                            className={`inline-flex h-7 w-7 items-center justify-center cursor-pointer ${
                              photo.monochrome
                                ? 'bg-[#1F1D1A] text-[#F4F1EC]'
                                : 'bg-[#F4F1EC]/92 text-[#1F1D1A]'
                            }`}
                          >
                            <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(photo.id)}
                            aria-label="Remover foto"
                            className="inline-flex h-7 w-7 items-center justify-center bg-[#F4F1EC]/92 text-[#1F1D1A] hover:bg-[#8B2E24] hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={photo.caption ?? ''}
                      onChange={(e) =>
                        setPhotos((prev) =>
                          prev.map((p) =>
                            p.id === photo.id ? { ...p, caption: e.target.value } : p
                          )
                        )
                      }
                      placeholder="Legenda opcional"
                      className="w-full h-9 px-3 bg-[#F4F1EC] border-t border-[#1F1D1A]/10 text-[12px] text-[#1F1D1A] placeholder:text-[#5C564E]/60 focus:outline-none"
                    />
                  </div>
                );
              })}
            </div>
          )}

          {feedback && (
            <p role="alert" className="text-[13px] text-[#8B2E24]">
              {feedback}
            </p>
          )}
        </div>
      </div>
    );
  }

  const visibleAlbums =
    filterCat === 'todos'
      ? albums
      : albums.filter((a) => a.category === filterCat);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilterCat(cat.id)}
              className={`px-3 py-1.5 text-[12px] transition-colors cursor-pointer whitespace-nowrap ${
                filterCat === cat.id
                  ? 'bg-[#1F1D1A] text-[#F4F1EC]'
                  : 'text-[#5C564E] hover:bg-[#1F1D1A]/6 hover:text-[#1F1D1A]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void onResetDefaults()}
            className="inline-flex h-10 items-center gap-1.5 px-3.5 text-[12px] border border-[#1F1D1A]/18 text-[#5C564E] hover:text-[#1F1D1A] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Restaurar exemplos</span>
          </button>

          <button
            type="button"
            onClick={openNewAlbum}
            className="inline-flex h-10 items-center gap-2 px-4 text-[12px] font-medium tracking-[0.06em] bg-[#1F1D1A] text-[#F4F1EC] hover:bg-[#34302B] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Novo álbum</span>
          </button>
        </div>
      </div>

      {visibleAlbums.length === 0 ? (
        <div className="py-16 text-center bg-[#F4F1EC] border border-[#1F1D1A]/12">
          <p className="font-serif text-2xl text-[#1F1D1A]">
            Nenhum álbum nesta categoria
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visibleAlbums.map((album) => {
            const cover =
              album.photos.find((p) => p.id === album.coverPhotoId) ??
              album.photos[0];
            return (
              <div
                key={album.id}
                className="bg-[#F4F1EC] border border-[#1F1D1A]/12 flex flex-col overflow-hidden"
              >
                <div className="aspect-[16/10] bg-[#DDD7CD] overflow-hidden">
                  {cover && (
                    <img
                      src={cover.src}
                      alt={cover.alt}
                      className={`h-full w-full object-cover ${
                        cover.monochrome ? 'grayscale' : ''
                      }`}
                    />
                  )}
                </div>

                <div className="p-4 flex items-center justify-between gap-3 border-t border-[#1F1D1A]/10">
                  <div className="min-w-0">
                    <h3 className="font-serif text-[21px] leading-snug text-[#1F1D1A] truncate">
                      {album.title}
                    </h3>
                    <p className="text-[12px] text-[#5C564E] tabular-nums truncate">
                      {album.categoryLabel} · {album.photos.length}{' '}
                      {album.photos.length === 1 ? 'foto' : 'fotos'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditAlbum(album)}
                      aria-label={`Editar ${album.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#1F1D1A]/16 text-[#1F1D1A] hover:bg-[#1F1D1A]/6 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteAlbum(album.id)}
                      aria-label={`Excluir ${album.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center border border-[#1F1D1A]/16 text-[#1F1D1A] hover:bg-[#8B2E24] hover:border-[#8B2E24] hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

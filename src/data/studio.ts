export type PhotoCategory = 'todos' | 'casamentos' | 'ensaios' | 'pre-wedding' | 'detalhes' | 'editorial';

export interface AlbumPhoto {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  monochrome?: boolean;
}

export interface AlbumItem {
  id: string;
  title: string;
  coupleOrSubject: string;
  category: Exclude<PhotoCategory, 'todos'>;
  categoryLabel: string;
  location: string;
  date: string;
  story: string;
  coverPhotoId: string;
  photos: AlbumPhoto[];
  aspectClass: string;
  gridSpanClass?: string;
  updatedAt: number;
  isDefault?: boolean;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  coupleOrSubject: string;
  category: Exclude<PhotoCategory, 'todos'>;
  categoryLabel: string;
  location: string;
  date: string;
  src: string;
  alt: string;
  story: string;
  cameraSpec: string;
  aspectClass: string;
  gridSpanClass?: string;
  cropRightHalf?: boolean;
  monochrome?: boolean;
}

export interface StudioService {
  id: string;
  number: string;
  title: string;
  summary: string;
  details: string[];
  investmentNote: string;
  inquiryValue: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  names: string;
  eventDetail: string;
}

export const STUDIO_CONTACT = {
  brandName: 'Villardo Photo',
  shortMark: 'V',
  handle: '@villardophoto',
  instagramUrl:
    'https://www.instagram.com/villardophoto?utm_source=ig_web_button_share_sheet&cnvx=ZDNlZDc0MzIxNw==',
  email: 'giovannavillardo@gmail.com',
  phoneDisplay: '(24) 99316-9316',
  phoneRaw: '+5524993169316',
  whatsappNumber: '5524993169316',
  region: 'Rio de Janeiro · Região Serrana · Destinos no Brasil',
};

export const IMAGES = {
  heroCouple: '/assets/aistudio/Captura_de_tela_2026-12-26_210621_66a16835.png',
  panoramaLake: '/src/assets/images/panorama_lake_terrace_1798329346503.jpg',
  detailStationery: '/src/assets/images/detail_stationery_rings_1798329346682.jpg',
  monochromeCouple: '/src/assets/images/portrait_monochrome_couple_1798329347664.jpg',
  rooftopSkyline: '/src/assets/images/editorial_rooftop_skyline_1798329348366.jpg',
  ceremonyAisle: '/src/assets/images/ceremony_floral_aisle_1798329347939.jpg',
  aboutCouple: '/assets/aistudio/dsc_8288-editar-rT1ua_25e21a87.webp',
  weddingGarden: '/src/assets/images/real_casamento_sorriso_1798380630056.jpg',
  maternityWindow: '/src/assets/images/real_gestante_janela_1798380629004.jpg',
  coupleHomePet: '/src/assets/images/real_casal_casa_pet_1798380631247.jpg',
  familyGarden: '/src/assets/images/real_familia_tarde_1798380631004.jpg',
};

export const NAV_CHAPTERS = [
  { id: 'inicio', number: '01', label: 'Início' },
  { id: 'servicos', number: '02', label: 'Serviços' },
  { id: 'abordagem', number: '03', label: 'Abordagem' },
  { id: 'galeria', number: '04', label: 'Galeria' },
  { id: 'duvidas', number: '05', label: 'Dúvidas' },
  { id: 'contato', number: '06', label: 'Contato' },
] as const;

export const OVERVIEW_CARDS = [
  {
    id: 'servicos',
    title: 'Serviços',
    description: 'Casamentos e ensaios.',
    image: IMAGES.detailStationery,
    alt: 'Papelaria artesanal de casamento, rosas brancas, vela e alianças sobre mesa de pedra',
    targetId: 'servicos',
  },
  {
    id: 'abordagem',
    title: 'Abordagem',
    description: 'Olhar natural e leve.',
    image: IMAGES.monochromeCouple,
    alt: 'Retrato em preto e branco de noivos encostando as testas em terraço histórico',
    targetId: 'abordagem',
  },
  {
    id: 'galeria',
    title: 'Galeria',
    description: 'Histórias selecionadas.',
    image: IMAGES.rooftopSkyline,
    alt: 'Casal de noivos com véu ao vento em terraço minimalista com horizonte urbano',
    targetId: 'galeria',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Escutar',
    description: 'Sua visão e estilo.',
  },
  {
    number: '02',
    title: 'Planejar',
    description: 'Roteiro leve para o dia.',
  },
  {
    number: '03',
    title: 'Guiar',
    description: 'Direção calma e natural.',
  },
  {
    number: '04',
    title: 'Entregar',
    description: 'Galeria atemporal.',
  },
];

export const SERVICES: StudioService[] = [
  {
    id: 'casamento-completo',
    number: '01',
    title: 'Casamentos',
    summary: 'Cobertura completa do making of à festa.',
    details: ['8–12h', 'Prévia em 72h', 'Galeria HD'],
    investmentNote: 'Álbum e 2º fotógrafo opcionais',
    inquiryValue: 'Casamento Completo',
  },
  {
    id: 'pre-wedding',
    number: '02',
    title: 'Pré-Wedding',
    summary: 'Ensaio externo em luz natural.',
    details: ['2–3h', 'Direção leve', 'Alta resolução'],
    investmentNote: 'Externa ou estúdio',
    inquiryValue: 'Pré-Wedding / Noivado',
  },
  {
    id: 'elopement',
    number: '03',
    title: 'Mini & Elopement',
    summary: 'Celebrações íntimas e destinos.',
    details: ['4–6h', 'Luz natural', 'Curadoria editorial'],
    investmentNote: 'Disponível para viagens',
    inquiryValue: 'Mini Wedding / Elopement',
  },
  {
    id: 'ensaios-retratos',
    number: '04',
    title: 'Ensaios & Retratos',
    summary: 'Retratos autorais, família e gestantes.',
    details: ['1h30–2h', 'Estética limpa', 'Galeria digital'],
    investmentNote: 'Estúdio ou externa',
    inquiryValue: 'Ensaio / Retratos',
  },
];

export const GALLERY_CATEGORIES: { id: PhotoCategory; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'casamentos', label: 'Casamentos' },
  { id: 'ensaios', label: 'Ensaios & Casa' },
  { id: 'pre-wedding', label: 'Pré-Wedding' },
  { id: 'detalhes', label: 'Detalhes' },
  { id: 'editorial', label: 'Editorial' },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'beijo-serra',
    title: 'Beijo na Serra',
    coupleOrSubject: 'Casamento ao Entardecer',
    category: 'casamentos',
    categoryLabel: 'Casamentos',
    location: 'Região Serrana, RJ',
    date: 'Novembro 2026',
    src: IMAGES.heroCouple,
    alt: 'Noivos se beijando no altar ao ar livre diante das montanhas ao entardecer',
    story: 'Véu ao vento e montanhas ao pôr do sol.',
    cameraSpec: '50mm · f/2.0 · 1/500s · ISO 160',
    aspectClass: 'aspect-square',
  },
  {
    id: 'casamento-jardim',
    title: 'Risos sob as Luzes',
    coupleOrSubject: 'Júlia & Bernardo',
    category: 'casamentos',
    categoryLabel: 'Casamentos',
    location: 'Itaipava, RJ',
    date: 'Outubro 2026',
    src: IMAGES.weddingGarden,
    alt: 'Noivos rindo espontaneamente caminhando entre convidados em casamento no jardim à noite',
    story: 'Aplausos, jardim tropical e luzes quentes ao anoitecer.',
    cameraSpec: '35mm · f/1.8 · 1/250s · ISO 800',
    aspectClass: 'aspect-[4/3]',
    gridSpanClass: 'md:col-span-2',
  },
  {
    id: 'gestante-janela',
    title: 'Luz da Manhã',
    coupleOrSubject: 'Gestação em Casa',
    category: 'ensaios',
    categoryLabel: 'Ensaios & Casa',
    location: 'Petrópolis, RJ',
    date: 'Setembro 2026',
    src: IMAGES.maternityWindow,
    alt: 'Gestante sorrindo de vestido de linho claro junto à janela de madeira com luz natural',
    story: 'Retrato leve e calmo no conforto de casa.',
    cameraSpec: '50mm · f/2.0 · 1/400s · ISO 200',
    aspectClass: 'aspect-[3/4]',
    gridSpanClass: 'md:row-span-2',
  },
  {
    id: 'casa-pet',
    title: 'Sofá de Domingo',
    coupleOrSubject: 'Clara & Pedro',
    category: 'ensaios',
    categoryLabel: 'Ensaios & Casa',
    location: 'Rio de Janeiro, RJ',
    date: 'Outubro 2026',
    src: IMAGES.coupleHomePet,
    alt: 'Casal sorrindo no sofá de casa abraçando cachorro golden retriever sob luz natural',
    story: 'Ensaio espontâneo em casa com o pet da família.',
    cameraSpec: '35mm · f/2.2 · 1/320s · ISO 320',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'serra-lago',
    title: 'Manhã na Balaustrada',
    coupleOrSubject: 'Helena & Gustavo',
    category: 'casamentos',
    categoryLabel: 'Casamentos',
    location: 'Petrópolis, RJ',
    date: 'Outubro 2026',
    src: IMAGES.panoramaLake,
    alt: 'Noivos caminhando de mãos dadas por terraço de pedra com vista para montanhas e lago',
    story: 'Luz suave e horizonte da serra logo após os votos.',
    cameraSpec: '35mm · f/2.0 · 1/640s · ISO 160',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'familia-tarde',
    title: 'Tarde no Jardim',
    coupleOrSubject: 'Família',
    category: 'ensaios',
    categoryLabel: 'Ensaios & Casa',
    location: 'Teresópolis, RJ',
    date: 'Setembro 2026',
    src: IMAGES.familyGarden,
    alt: 'Pais sorrindo ao pôr do sol com criança nos ombros em jardim arborizado',
    story: 'Brincadeira livre e luz dourada de fim de tarde.',
    cameraSpec: '35mm · f/2.0 · 1/640s · ISO 160',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'villa-cerimonia',
    title: 'Caminho para o Altar',
    coupleOrSubject: 'Cerimônia no Pátio',
    category: 'casamentos',
    categoryLabel: 'Casamentos',
    location: 'Itaipava, RJ',
    date: 'Setembro 2026',
    src: IMAGES.ceremonyAisle,
    alt: 'Corredor de cerimônia ao ar livre em pátio de pedra com rosas brancas e arco floral',
    story: 'Rosas brancas e arco histórico no fim de tarde.',
    cameraSpec: '50mm · f/2.2 · 1/800s · ISO 100',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'votos-monocromaticos',
    title: 'Silêncio Antes da Festa',
    coupleOrSubject: 'Camila & Rafael',
    category: 'pre-wedding',
    categoryLabel: 'Pré-Wedding',
    location: 'Vassouras, RJ',
    date: 'Agosto 2026',
    src: IMAGES.monochromeCouple,
    alt: 'Retrato em preto e branco de casal se abraçando com o véu em terraço antigo',
    story: 'Preto e branco clássico com gestos espontâneos.',
    cameraSpec: '50mm · f/1.4 · 1/400s · ISO 400',
    aspectClass: 'aspect-[4/3]',
    monochrome: true,
  },
  {
    id: 'papelaria-aliancas',
    title: 'Mesa & Alianças',
    coupleOrSubject: 'Detalhes',
    category: 'detalhes',
    categoryLabel: 'Detalhes',
    location: 'Teresópolis, RJ',
    date: 'Julho 2026',
    src: IMAGES.detailStationery,
    alt: 'Papelaria de casamento em algodão, linho, flores brancas, vela e alianças douradas',
    story: 'Papel algodão, linho cru e luz lateral da janela.',
    cameraSpec: '85mm · f/2.8 · 1/250s · ISO 200',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'horizonte-urbano',
    title: 'Horizonte ao Entardecer',
    coupleOrSubject: 'Laura & Thiago',
    category: 'editorial',
    categoryLabel: 'Editorial',
    location: 'Rio de Janeiro, RJ',
    date: 'Junho 2026',
    src: IMAGES.rooftopSkyline,
    alt: 'Noiva com véu longo ao vento e noivo em cobertura olhando o horizonte urbano',
    story: 'Movimento do véu diante da silhueta da cidade.',
    cameraSpec: '35mm · f/2.0 · 1/1000s · ISO 100',
    aspectClass: 'aspect-[4/3]',
  },
];

export const DEFAULT_ALBUMS: AlbumItem[] = [
  {
    id: 'album-casamento-serra',
    title: 'Casamento na Serra',
    coupleOrSubject: 'História real ao pôr do sol',
    category: 'casamentos',
    categoryLabel: 'Casamentos',
    location: 'Região Serrana, RJ',
    date: 'Novembro 2026',
    story: 'Votos diante das montanhas, véu ao vento e luz suave do entardecer.',
    coverPhotoId: 'cs-1',
    aspectClass: 'aspect-[4/3]',
    gridSpanClass: 'md:col-span-2',
    updatedAt: 7,
    isDefault: true,
    photos: [
      {
        id: 'cs-1',
        src: IMAGES.heroCouple,
        alt: 'Noivos se beijando no altar ao ar livre diante das montanhas ao entardecer',
        caption: 'Beijo no altar ao entardecer',
      },
      {
        id: 'cs-2',
        src: IMAGES.panoramaLake,
        alt: 'Noivos caminhando de mãos dadas por terraço de pedra com vista para montanhas e lago',
        caption: 'Caminhada pelo terraço de pedra',
      },
      {
        id: 'cs-3',
        src: IMAGES.ceremonyAisle,
        alt: 'Corredor de cerimônia ao ar livre em pátio de pedra com rosas brancas e arco floral',
        caption: 'Caminho floral até o arco',
      },
    ],
  },
  {
    id: 'album-gestacao-lar',
    title: 'Gestação em Casa',
    coupleOrSubject: 'Luz da manhã',
    category: 'ensaios',
    categoryLabel: 'Ensaios & Casa',
    location: 'Petrópolis, RJ',
    date: 'Setembro 2026',
    story: 'Retratos calmos no conforto de casa e no jardim ao pôr do sol.',
    coverPhotoId: 'gl-1',
    aspectClass: 'aspect-[3/4]',
    gridSpanClass: 'md:row-span-2',
    updatedAt: 6,
    isDefault: true,
    photos: [
      {
        id: 'gl-1',
        src: IMAGES.maternityWindow,
        alt: 'Gestante sorrindo de vestido de linho claro junto à janela de madeira com luz natural',
        caption: 'Luz da manhã na janela',
      },
      {
        id: 'gl-2',
        src: IMAGES.familyGarden,
        alt: 'Pais sorrindo ao pôr do sol com criança nos ombros em jardim arborizado',
        caption: 'Tarde livre no jardim',
      },
    ],
  },
  {
    id: 'album-julia-bernardo',
    title: 'Júlia & Bernardo',
    coupleOrSubject: 'Casamento no jardim',
    category: 'casamentos',
    categoryLabel: 'Casamentos',
    location: 'Itaipava, RJ',
    date: 'Outubro 2026',
    story: 'Risos espontâneos entre convidados sob as luzes do jardim.',
    coverPhotoId: 'jb-1',
    aspectClass: 'aspect-[4/3]',
    updatedAt: 5,
    isDefault: true,
    photos: [
      {
        id: 'jb-1',
        src: IMAGES.weddingGarden,
        alt: 'Noivos rindo espontaneamente caminhando entre convidados em casamento no jardim à noite',
        caption: 'Saída sob as luzes quentes',
      },
      {
        id: 'jb-2',
        src: IMAGES.ceremonyAisle,
        alt: 'Corredor de cerimônia ao ar livre em pátio de pedra com rosas brancas e arco floral',
        caption: 'Detalhes do pátio antes da cerimônia',
      },
      {
        id: 'jb-3',
        src: IMAGES.detailStationery,
        alt: 'Papelaria de casamento em algodão, linho, flores brancas, vela e alianças douradas',
        caption: 'Papelaria artesanal e alianças',
      },
    ],
  },
  {
    id: 'album-clara-pedro',
    title: 'Clara & Pedro',
    coupleOrSubject: 'Domingo em casa com pet',
    category: 'ensaios',
    categoryLabel: 'Ensaios & Casa',
    location: 'Rio de Janeiro, RJ',
    date: 'Outubro 2026',
    story: 'Café, sofá e carinho espontâneo com o pet da família.',
    coverPhotoId: 'cp-1',
    aspectClass: 'aspect-[4/3]',
    updatedAt: 4,
    isDefault: true,
    photos: [
      {
        id: 'cp-1',
        src: IMAGES.coupleHomePet,
        alt: 'Casal sorrindo no sofá de casa abraçando cachorro golden retriever sob luz natural',
        caption: 'Sofá de domingo em casa',
      },
    ],
  },
  {
    id: 'album-camila-rafael',
    title: 'Camila & Rafael',
    coupleOrSubject: 'Ensaio pré-wedding',
    category: 'pre-wedding',
    categoryLabel: 'Pré-Wedding',
    location: 'Vassouras, RJ',
    date: 'Agosto 2026',
    story: 'Registros em preto e branco e gestos verdadeiros antes do altar.',
    coverPhotoId: 'cr-1',
    aspectClass: 'aspect-[4/3]',
    updatedAt: 3,
    isDefault: true,
    photos: [
      {
        id: 'cr-1',
        src: IMAGES.monochromeCouple,
        alt: 'Retrato em preto e branco de casal se abraçando com o véu em terraço antigo',
        caption: 'Silêncio antes da festa',
        monochrome: true,
      },
      {
        id: 'cr-2',
        src: IMAGES.panoramaLake,
        alt: 'Noivos caminhando de mãos dadas por terraço de pedra com vista para montanhas e lago',
        caption: 'Terraço com vista para as montanhas',
      },
    ],
  },
  {
    id: 'album-papelaria-mesa',
    title: 'Mesa & Alianças',
    coupleOrSubject: 'Detalhes curados',
    category: 'detalhes',
    categoryLabel: 'Detalhes',
    location: 'Teresópolis, RJ',
    date: 'Julho 2026',
    story: 'Papel algodão, linho cru, velas e flores sob luz lateral.',
    coverPhotoId: 'pm-1',
    aspectClass: 'aspect-[4/3]',
    updatedAt: 2,
    isDefault: true,
    photos: [
      {
        id: 'pm-1',
        src: IMAGES.detailStationery,
        alt: 'Papelaria de casamento em algodão, linho, flores brancas, vela e alianças douradas',
        caption: 'Convites e alianças sobre mesa de pedra',
      },
    ],
  },
  {
    id: 'album-laura-thiago',
    title: 'Laura & Thiago',
    coupleOrSubject: 'Editorial urbano',
    category: 'editorial',
    categoryLabel: 'Editorial',
    location: 'Rio de Janeiro, RJ',
    date: 'Junho 2026',
    story: 'Movimento do véu diante da silhueta serena da cidade.',
    coverPhotoId: 'lt-1',
    aspectClass: 'aspect-[4/3]',
    updatedAt: 1,
    isDefault: true,
    photos: [
      {
        id: 'lt-1',
        src: IMAGES.rooftopSkyline,
        alt: 'Noiva com véu longo ao vento e noivo em cobertura olhando o horizonte urbano',
        caption: 'Horizonte ao entardecer',
      },
      {
        id: 'lt-2',
        src: IMAGES.monochromeCouple,
        alt: 'Retrato em preto e branco de casal se abraçando com o véu em terraço antigo',
        caption: 'Retrato em preto e branco',
        monochrome: true,
      },
    ],
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    quote: 'Nos sentimos à vontade o tempo todo. Cada foto carrega leveza e verdade.',
    names: 'Marina & Henrique',
    eventDetail: 'Petrópolis · 2026',
  },
  {
    id: 't2',
    quote: 'Olhar delicado, sem poses forçadas e com resultado atemporal.',
    names: 'Helena & Gustavo',
    eventDetail: 'Itaipava · 2026',
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 'f1',
    question: 'Como reservo minha data?',
    answer: 'Assinatura de contrato e sinal após aprovação da proposta.',
  },
  {
    id: 'f2',
    question: 'Qual o prazo de entrega?',
    answer: 'Prévia em 72h e galeria completa em 30 a 45 dias úteis.',
  },
  {
    id: 'f3',
    question: 'Atendem em outras cidades?',
    answer: 'Sim — Região Serrana, Rio e destinos no Brasil.',
  },
  {
    id: 'f4',
    question: 'Vocês orientam nas poses?',
    answer: 'Sim, com direção leve e natural.',
  },
];

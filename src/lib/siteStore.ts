import {
  FAQS,
  IMAGES,
  SERVICES,
  STUDIO_CONTACT,
  TESTIMONIALS,
  type AlbumItem,
  type FaqItem,
  type StudioService,
  type TestimonialItem,
} from '../data/studio';

export type InquiryStatus = 'novo' | 'respondido' | 'fechado';

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  eventDate: string;
  location: string;
  message: string;
  createdAt: string;
  status: InquiryStatus;
  notes?: string;
}

export interface SiteConfig {
  brandName: string;
  handle: string;
  instagramUrl: string;
  email: string;
  phoneDisplay: string;
  phoneRaw: string;
  whatsappNumber: string;
  region: string;
  legalName: string;
  cnpj: string;
  businessAddress: string;
  heroSubtitle: string;
  heroImage: string;
  panoramaImage: string;
  aboutHeading: string;
  aboutParagraph1: string;
  aboutParagraph2: string;
  aboutClosingQuote: string;
  aboutImage: string;
  services: StudioService[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brandName: STUDIO_CONTACT.brandName,
  handle: STUDIO_CONTACT.handle,
  instagramUrl: STUDIO_CONTACT.instagramUrl,
  email: STUDIO_CONTACT.email,
  phoneDisplay: STUDIO_CONTACT.phoneDisplay,
  phoneRaw: STUDIO_CONTACT.phoneRaw,
  whatsappNumber: STUDIO_CONTACT.whatsappNumber,
  region: STUDIO_CONTACT.region,
  legalName: '',
  cnpj: '',
  businessAddress: '',
  heroSubtitle: 'Fotografia de Casamentos',
  heroImage: IMAGES.heroCouple,
  panoramaImage: IMAGES.panoramaLake,
  aboutHeading: 'Sobre a Villardo Photo',
  aboutParagraph1:
    'Somos um casal que ama fotografia. Sim, é meio clichê falar isso, mas é verdade. Registrar de forma verdadeira, detalhista e autêntica os momentos mais importantes na vida das pessoas é o que nos move. Pode ser um casamento — que por sinal, AMAMOS registrar — ou ainda a gestação, cheia de novos desafios e descobertas. Pode ser um ensaio despretensioso na casa nova que vocês vão morar, ou apenas a vontade de registrar vocês em casa, no sofá, deitados com os filhos ou, quem sabe, com os pets.',
  aboutParagraph2:
    'Não precisamos de motivos para irmos até você para guardar para sempre as suas memórias da forma mais especial possível: através da fotografia.',
  aboutClosingQuote: 'Afinal, o tempo passa. Mas as memórias ficam.',
  aboutImage: IMAGES.aboutCouple,
  services: SERVICES,
  faqs: FAQS,
  testimonials: TESTIMONIALS,
};

const CONFIG_KEY = 'villardo_site_config_v1';
const INQUIRIES_KEY = 'villardo_inquiries_v1';

export function loadSiteConfig(): SiteConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return DEFAULT_SITE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<SiteConfig>;
    return {
      ...DEFAULT_SITE_CONFIG,
      ...parsed,
      services:
        Array.isArray(parsed.services) && parsed.services.length > 0
          ? parsed.services
          : DEFAULT_SITE_CONFIG.services,
      faqs:
        Array.isArray(parsed.faqs) && parsed.faqs.length > 0
          ? parsed.faqs
          : DEFAULT_SITE_CONFIG.faqs,
      testimonials:
        Array.isArray(parsed.testimonials) && parsed.testimonials.length > 0
          ? parsed.testimonials
          : DEFAULT_SITE_CONFIG.testimonials,
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export function saveSiteConfig(config: SiteConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetSiteConfig(): void {
  try {
    localStorage.removeItem(CONFIG_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadInquiries(): InquiryRecord[] {
  try {
    const raw = localStorage.getItem(INQUIRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as InquiryRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveInquiries(items: InquiryRecord[]): void {
  try {
    localStorage.setItem(INQUIRIES_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export function addInquiry(
  data: Omit<InquiryRecord, 'id' | 'createdAt' | 'status'>
): InquiryRecord {
  const newRecord: InquiryRecord = {
    ...data,
    id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    status: 'novo',
  };
  const current = loadInquiries();
  saveInquiries([newRecord, ...current]);
  return newRecord;
}

export interface StudioBackup {
  version: number;
  exportedAt: string;
  config: SiteConfig;
  albums: AlbumItem[];
  inquiries: InquiryRecord[];
}

export function downloadBackupJson(payload: Omit<StudioBackup, 'version' | 'exportedAt'>) {
  const backup: StudioBackup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    ...payload,
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `villardo-photo-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

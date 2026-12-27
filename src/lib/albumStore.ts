import { DEFAULT_ALBUMS, type AlbumItem } from '../data/studio';

const DB_NAME = 'villardo_photo_studio_db';
const DB_VERSION = 1;
const STORE_NAME = 'albums';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadAlbums(): Promise<AlbumItem[]> {
  try {
    const db = await openDatabase();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const stored = (req.result as AlbumItem[]) || [];
        if (stored.length === 0) {
          resolve(DEFAULT_ALBUMS);
          return;
        }
        stored.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
        resolve(stored);
      };
      req.onerror = () => resolve(DEFAULT_ALBUMS);
    });
  } catch {
    return DEFAULT_ALBUMS;
  }
}

export async function saveAllAlbums(albums: AlbumItem[]): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const clearReq = store.clear();
      clearReq.onsuccess = () => {
        for (const album of albums) {
          store.put(album);
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Gracefully fail if IndexedDB is blocked in private mode
  }
}

export async function clearStoredAlbums(): Promise<void> {
  try {
    const db = await openDatabase();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore errors
  }
}

/**
 * Compresses uploaded images client-side (max 1600px, JPEG 0.84)
 * so real studio uploads stay crisp while keeping browser storage fast.
 */
export function compressImageFile(file: File, maxDimension = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        } catch {
          resolve(dataUrl);
        }
      };
      img.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error('Falha ao abrir o arquivo.'));
    reader.readAsDataURL(file);
  });
}

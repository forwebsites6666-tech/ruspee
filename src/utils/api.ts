import type {
  AuthStatus,
  DecorativeSlot,
  DecorativeSlotSection,
  GalleryImage,
  MenuCategory,
  MenuProduct,
  SiteData,
  SiteSettings,
} from '../types.ts';

// Keep admin session token strictly in memory (never localStorage or sessionStorage)
let adminSessionToken: string | null = null;

export function hasAdminSessionToken(): boolean {
  return Boolean(adminSessionToken);
}

export function signOutAdmin(): void {
  adminSessionToken = null;
}

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  requiresAuth = false
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (requiresAuth) {
    if (!adminSessionToken) {
      throw new Error('Admin authentication required. Please enter your admin password.');
    }
    headers.set('Authorization', `Bearer ${adminSessionToken}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    cache: 'no-store',
  });

  const payload = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok) {
    if (res.status === 401 && requiresAuth) {
      adminSessionToken = null;
    }
    throw new Error(payload?.error || `Request failed with status ${res.status}.`);
  }
  return payload as T;
}

// --- Password-only Auth API ---
export async function getAuthStatusApi(): Promise<AuthStatus> {
  const headers: HeadersInit = adminSessionToken
    ? { Authorization: `Bearer ${adminSessionToken}` }
    : {};
  const res = await fetch('/api/admin/auth/status', { headers, cache: 'no-store' });
  const data = (await res.json().catch(() => null)) as AuthStatus | null;
  if (!res.ok || !data) {
    throw new Error('Unable to check admin authentication status.');
  }
  if (!data.authenticated) {
    adminSessionToken = null;
  }
  return data;
}

export async function setupAdminPasswordApi(password: string): Promise<AuthStatus> {
  const data = await apiRequest<{ token: string; configured: boolean; envManaged: boolean }>(
    '/api/admin/auth/setup',
    {
      method: 'POST',
      body: JSON.stringify({ password }),
    }
  );
  adminSessionToken = data.token;
  return { configured: data.configured, envManaged: data.envManaged, authenticated: true };
}

export async function loginAdminPasswordApi(password: string): Promise<AuthStatus> {
  const data = await apiRequest<{ token: string; configured: boolean; envManaged: boolean }>(
    '/api/admin/login',
    {
      method: 'POST',
      body: JSON.stringify({ password }),
    }
  );
  adminSessionToken = data.token;
  return { configured: data.configured, envManaged: data.envManaged, authenticated: true };
}

export async function changeAdminPasswordApi(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const data = await apiRequest<{ token: string; envManaged: boolean }>(
    '/api/admin/auth/change-password',
    {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    },
    true
  );
  adminSessionToken = data.token;
}

// --- Public Site Data & Live SSE Sync ---
export async function fetchSiteData(): Promise<SiteData> {
  return apiRequest<SiteData>('/api/site', { method: 'GET' }, false);
}

export function subscribeToSiteUpdates(onUpdate: () => void): () => void {
  if (typeof window === 'undefined' || typeof EventSource === 'undefined') {
    return () => {};
  }
  const source = new EventSource('/api/events');
  const handler = () => {
    onUpdate();
  };
  source.addEventListener('site-updated', handler);
  return () => {
    source.removeEventListener('site-updated', handler);
    source.close();
  };
}

// --- Admin Settings & Design ---
export async function updateSettingsApi(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  return apiRequest<SiteSettings>(
    '/api/admin/settings',
    {
      method: 'PUT',
      body: JSON.stringify(patch),
    },
    true
  );
}

// --- Decorative Slots ---
export async function addDecorativeSlotApi(
  section: DecorativeSlotSection,
  label: string
): Promise<DecorativeSlot[]> {
  return apiRequest<DecorativeSlot[]>(
    '/api/admin/decorative-slots',
    {
      method: 'POST',
      body: JSON.stringify({ section, label }),
    },
    true
  );
}

export async function updateDecorativeSlotApi(
  slotId: string,
  patch: { imageUrl?: string | null; caption?: string; label?: string }
): Promise<DecorativeSlot[]> {
  return apiRequest<DecorativeSlot[]>(
    `/api/admin/decorative-slots/${encodeURIComponent(slotId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(patch),
    },
    true
  );
}

export async function deleteDecorativeSlotApi(
  slotId: string,
  removeSlot: boolean
): Promise<DecorativeSlot[]> {
  const suffix = removeSlot ? '?removeSlot=true' : '';
  return apiRequest<DecorativeSlot[]>(
    `/api/admin/decorative-slots/${encodeURIComponent(slotId)}${suffix}`,
    {
      method: 'DELETE',
    },
    true
  );
}

export async function clearDecorativeGalleryApi(): Promise<DecorativeSlot[]> {
  return apiRequest<DecorativeSlot[]>(
    '/api/admin/decorative-slots/clear-gallery',
    {
      method: 'POST',
    },
    true
  );
}

// --- Menu Categories ---
export async function addCategoryApi(name: string, description: string): Promise<MenuCategory[]> {
  return apiRequest<MenuCategory[]>(
    '/api/admin/categories',
    {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    },
    true
  );
}

export async function updateCategoryApi(
  catId: string,
  name: string,
  description: string
): Promise<MenuCategory[]> {
  return apiRequest<MenuCategory[]>(
    `/api/admin/categories/${encodeURIComponent(catId)}`,
    {
      method: 'PUT',
      body: JSON.stringify({ name, description }),
    },
    true
  );
}

export async function deleteCategoryApi(
  catId: string
): Promise<{ categories: MenuCategory[]; products: MenuProduct[] }> {
  return apiRequest<{ categories: MenuCategory[]; products: MenuProduct[] }>(
    `/api/admin/categories/${encodeURIComponent(catId)}`,
    {
      method: 'DELETE',
    },
    true
  );
}

export async function reorderCategoriesApi(orderedIds: string[]): Promise<MenuCategory[]> {
  return apiRequest<MenuCategory[]>(
    '/api/admin/categories/reorder',
    {
      method: 'POST',
      body: JSON.stringify({ orderedIds }),
    },
    true
  );
}

// --- Menu Products ---
export async function addProductApi(
  payload: Omit<MenuProduct, 'id' | 'sortOrder'>
): Promise<MenuProduct[]> {
  return apiRequest<MenuProduct[]>(
    '/api/admin/products',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    true
  );
}

export async function updateProductApi(
  productId: string,
  patch: Partial<MenuProduct>
): Promise<MenuProduct[]> {
  return apiRequest<MenuProduct[]>(
    `/api/admin/products/${encodeURIComponent(productId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(patch),
    },
    true
  );
}

export async function deleteProductApi(productId: string): Promise<MenuProduct[]> {
  return apiRequest<MenuProduct[]>(
    `/api/admin/products/${encodeURIComponent(productId)}`,
    {
      method: 'DELETE',
    },
    true
  );
}

export async function reorderProductsApi(orderedIds: string[]): Promise<MenuProduct[]> {
  return apiRequest<MenuProduct[]>(
    '/api/admin/products/reorder',
    {
      method: 'POST',
      body: JSON.stringify({ orderedIds }),
    },
    true
  );
}

// --- Additional Gallery Images ---
export async function addGalleryImageApi(
  imageUrl: string,
  caption: string
): Promise<GalleryImage[]> {
  return apiRequest<GalleryImage[]>(
    '/api/admin/gallery',
    {
      method: 'POST',
      body: JSON.stringify({ imageUrl, caption }),
    },
    true
  );
}

export async function updateGalleryImageApi(
  id: string,
  patch: { imageUrl?: string; caption?: string }
): Promise<GalleryImage[]> {
  return apiRequest<GalleryImage[]>(
    `/api/admin/gallery/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(patch),
    },
    true
  );
}

export async function deleteGalleryImageApi(id: string): Promise<GalleryImage[]> {
  return apiRequest<GalleryImage[]>(
    `/api/admin/gallery/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
    true
  );
}

export async function clearGalleryImagesApi(): Promise<GalleryImage[]> {
  return apiRequest<GalleryImage[]>(
    '/api/admin/gallery',
    {
      method: 'DELETE',
    },
    true
  );
}

export async function reorderGalleryImagesApi(orderedIds: string[]): Promise<GalleryImage[]> {
  return apiRequest<GalleryImage[]>(
    '/api/admin/gallery/reorder',
    {
      method: 'POST',
      body: JSON.stringify({ orderedIds }),
    },
    true
  );
}

// --- Client-side preview & upload preparation ---
const MAX_UPLOAD_BASE64_LENGTH = 4_500_000;

function extractMimeFromDataUrl(dataUrl: string, fallback: string): string {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/i);
  if (match && match[1]) {
    return match[1].toLowerCase();
  }
  return fallback || 'image/jpeg';
}

export function readFileAsDataUrl(
  file: File
): Promise<{ dataBase64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Failed to read selected file.'));
        return;
      }
      resolve({
        dataBase64: result,
        mimeType: extractMimeFromDataUrl(result, file.type),
        previewUrl: result,
      });
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

function renderCanvasToDataUrl(
  img: HTMLImageElement,
  targetW: number,
  targetH: number,
  keepAlpha: boolean,
  quality: number
): string {
  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to initialize image processor.');
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const outputMime = keepAlpha ? 'image/png' : 'image/jpeg';
  return keepAlpha ? canvas.toDataURL(outputMime) : canvas.toDataURL(outputMime, quality);
}

export async function optimizeImageFile(
  file: File,
  maxDimension = 1800
): Promise<{ dataBase64: string; mimeType: string; previewUrl: string }> {
  const directTypes = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
  ]);

  if (file.type === 'image/gif' && file.size <= 8 * 1024 * 1024) {
    return readFileAsDataUrl(file);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error('Could not decode selected image. Please try JPG, PNG, WebP, GIF, or AVIF.'));
      el.src = objectUrl;
    });

    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) {
      if (directTypes.has(file.type.toLowerCase()) && file.size <= 8 * 1024 * 1024) {
        return readFileAsDataUrl(file);
      }
      throw new Error('Could not read image dimensions. Please choose a valid image file.');
    }

    const scale = Math.min(1, maxDimension / Math.max(width, height));
    if (scale === 1 && file.size <= 3 * 1024 * 1024 && directTypes.has(file.type.toLowerCase())) {
      const raw = await readFileAsDataUrl(file);
      if (raw.dataBase64.length <= MAX_UPLOAD_BASE64_LENGTH) {
        return raw;
      }
    }

    const keepAlpha = file.type === 'image/png' || file.type === 'image/webp';
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));
    const qualities = [0.9, 0.82, 0.72];

    for (const q of qualities) {
      const rendered = renderCanvasToDataUrl(img, targetW, targetH, keepAlpha, q);
      if (rendered.length <= MAX_UPLOAD_BASE64_LENGTH) {
        return {
          dataBase64: rendered,
          mimeType: extractMimeFromDataUrl(rendered, keepAlpha ? 'image/png' : 'image/jpeg'),
          previewUrl: rendered,
        };
      }
    }

    const fallback = renderCanvasToDataUrl(
      img,
      Math.min(targetW, 1400),
      Math.round((Math.min(targetW, 1400) * targetH) / targetW),
      false,
      0.8
    );
    return {
      dataBase64: fallback,
      mimeType: 'image/jpeg',
      previewUrl: fallback,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function uploadScopedImage(
  file: File,
  scope: 'decorative' | 'products' | 'gallery' | 'branding'
): Promise<string> {
  if (!adminSessionToken) {
    throw new Error('Admin authentication required. Please sign in again.');
  }

  const maxDim = scope === 'branding' ? 1200 : 1800;
  const { dataBase64, mimeType } = await optimizeImageFile(file, maxDim);

  const payload = await apiRequest<{ url?: string; error?: string }>(
    '/api/admin/upload',
    {
      method: 'POST',
      body: JSON.stringify({ scope, mimeType, dataBase64 }),
    },
    true
  );

  if (!payload?.url) {
    throw new Error('Upload failed.');
  }
  return payload.url;
}

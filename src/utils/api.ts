import type {
  DecorativeSlot,
  DecorativeSlotSection,
  GalleryImage,
  MenuCategory,
  MenuProduct,
  SiteData,
  SiteSettings,
} from '../types.ts';

// Admin session token is kept strictly in JavaScript memory (never localStorage or sessionStorage)
let authToken: string | null = null;

export function clearAuthToken(): void {
  authToken = null;
}

export function hasAuthToken(): boolean {
  return Boolean(authToken);
}

async function requestJson<T>(
  url: string,
  options: RequestInit & { requireAuth?: boolean } = {}
): Promise<T> {
  const { requireAuth = false, headers: customHeaders, ...rest } = options;
  const headers: Record<string, string> = {
    ...(customHeaders as Record<string, string> | undefined),
  };

  if (rest.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (requireAuth) {
    if (!authToken) {
      throw new Error('Authentication required. Please sign in.');
    }
    headers.Authorization = `Bearer ${authToken}`;
  } else if (authToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(url, {
    ...rest,
    headers,
    cache: 'no-store',
  });

  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    if (res.status === 401 && requireAuth) {
      authToken = null;
    }
    const errMsg =
      payload && typeof payload === 'object' && 'error' in payload && typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : `Request failed with status ${res.status}.`;
    throw new Error(errMsg);
  }

  return payload as T;
}

// Public site payload
export async function fetchSiteData(): Promise<SiteData> {
  return requestJson<SiteData>('/api/site');
}

// Authentication endpoints
export async function getAuthStatusApi(): Promise<{ configured: boolean; envManaged: boolean }> {
  return requestJson<{ configured: boolean; envManaged: boolean }>('/api/auth/status');
}

export async function setupInitialPasswordApi(password: string): Promise<void> {
  const res = await requestJson<{ token: string }>('/api/auth/setup', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  authToken = res.token;
}

export async function loginWithPasswordApi(password: string): Promise<void> {
  const res = await requestJson<{ token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
  authToken = res.token;
}

export async function verifySessionApi(): Promise<boolean> {
  if (!authToken) return false;
  try {
    const res = await requestJson<{ valid: boolean }>('/api/auth/verify', { requireAuth: true });
    return Boolean(res.valid);
  } catch {
    authToken = null;
    return false;
  }
}

export async function changePasswordApi(
  currentPassword: string,
  newPassword: string,
  confirmNewPassword: string
): Promise<void> {
  const res = await requestJson<{ token: string; message: string }>('/api/auth/change-password', {
    method: 'POST',
    requireAuth: true,
    body: JSON.stringify({ currentPassword, newPassword, confirmNewPassword }),
  });
  authToken = res.token;
}

// Admin settings & design
export async function updateSettingsApi(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  const res = await requestJson<{ settings: SiteSettings }>('/api/admin/settings', {
    method: 'PUT',
    requireAuth: true,
    body: JSON.stringify(patch),
  });
  return res.settings;
}

// Decorative image slots
export async function addDecorativeSlotApi(
  section: DecorativeSlotSection,
  label: string
): Promise<DecorativeSlot[]> {
  const res = await requestJson<{ decorativeSlots: DecorativeSlot[] }>('/api/admin/decorative', {
    method: 'POST',
    requireAuth: true,
    body: JSON.stringify({ section, label }),
  });
  return res.decorativeSlots;
}

export async function updateDecorativeSlotApi(
  slotId: string,
  patch: { imageUrl?: string | null; caption?: string; label?: string }
): Promise<DecorativeSlot[]> {
  const res = await requestJson<{ decorativeSlots: DecorativeSlot[] }>(
    `/api/admin/decorative/${encodeURIComponent(slotId)}`,
    {
      method: 'PUT',
      requireAuth: true,
      body: JSON.stringify(patch),
    }
  );
  return res.decorativeSlots;
}

export async function deleteDecorativeSlotApi(
  slotId: string,
  removeSlot: boolean
): Promise<DecorativeSlot[]> {
  const res = await requestJson<{ decorativeSlots: DecorativeSlot[] }>(
    `/api/admin/decorative/${encodeURIComponent(slotId)}?removeSlot=${removeSlot ? 'true' : 'false'}`,
    {
      method: 'DELETE',
      requireAuth: true,
    }
  );
  return res.decorativeSlots;
}

export async function clearDecorativeGalleryApi(): Promise<DecorativeSlot[]> {
  const res = await requestJson<{ decorativeSlots: DecorativeSlot[] }>(
    '/api/admin/decorative/gallery/all',
    {
      method: 'DELETE',
      requireAuth: true,
    }
  );
  return res.decorativeSlots;
}

// Menu categories
export async function addCategoryApi(name: string, description: string): Promise<MenuCategory[]> {
  const res = await requestJson<{ categories: MenuCategory[] }>('/api/admin/categories', {
    method: 'POST',
    requireAuth: true,
    body: JSON.stringify({ name, description }),
  });
  return res.categories;
}

export async function updateCategoryApi(
  catId: string,
  name: string,
  description: string
): Promise<MenuCategory[]> {
  const res = await requestJson<{ categories: MenuCategory[] }>(
    `/api/admin/categories/${encodeURIComponent(catId)}`,
    {
      method: 'PUT',
      requireAuth: true,
      body: JSON.stringify({ name, description }),
    }
  );
  return res.categories;
}

export async function deleteCategoryApi(
  catId: string
): Promise<{ categories: MenuCategory[]; products: MenuProduct[] }> {
  return requestJson<{ categories: MenuCategory[]; products: MenuProduct[] }>(
    `/api/admin/categories/${encodeURIComponent(catId)}`,
    {
      method: 'DELETE',
      requireAuth: true,
    }
  );
}

export async function reorderCategoriesApi(orderedIds: string[]): Promise<MenuCategory[]> {
  const res = await requestJson<{ categories: MenuCategory[] }>('/api/admin/categories/reorder', {
    method: 'PUT',
    requireAuth: true,
    body: JSON.stringify({ orderedIds }),
  });
  return res.categories;
}

// Menu products
export async function addProductApi(
  payload: Omit<MenuProduct, 'id' | 'sortOrder'>
): Promise<MenuProduct[]> {
  const res = await requestJson<{ products: MenuProduct[] }>('/api/admin/products', {
    method: 'POST',
    requireAuth: true,
    body: JSON.stringify(payload),
  });
  return res.products;
}

export async function updateProductApi(
  productId: string,
  patch: Partial<MenuProduct>
): Promise<MenuProduct[]> {
  const res = await requestJson<{ products: MenuProduct[] }>(
    `/api/admin/products/${encodeURIComponent(productId)}`,
    {
      method: 'PUT',
      requireAuth: true,
      body: JSON.stringify(patch),
    }
  );
  return res.products;
}

export async function deleteProductApi(productId: string): Promise<MenuProduct[]> {
  const res = await requestJson<{ products: MenuProduct[] }>(
    `/api/admin/products/${encodeURIComponent(productId)}`,
    {
      method: 'DELETE',
      requireAuth: true,
    }
  );
  return res.products;
}

export async function reorderProductsApi(orderedIds: string[]): Promise<MenuProduct[]> {
  const res = await requestJson<{ products: MenuProduct[] }>('/api/admin/products/reorder', {
    method: 'PUT',
    requireAuth: true,
    body: JSON.stringify({ orderedIds }),
  });
  return res.products;
}

// Additional gallery images
export async function addGalleryImageApi(imageUrl: string, caption: string): Promise<GalleryImage[]> {
  const res = await requestJson<{ galleryImages: GalleryImage[] }>('/api/admin/gallery', {
    method: 'POST',
    requireAuth: true,
    body: JSON.stringify({ imageUrl, caption }),
  });
  return res.galleryImages;
}

export async function updateGalleryImageApi(
  id: string,
  patch: { imageUrl?: string; caption?: string }
): Promise<GalleryImage[]> {
  const res = await requestJson<{ galleryImages: GalleryImage[] }>(
    `/api/admin/gallery/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      requireAuth: true,
      body: JSON.stringify(patch),
    }
  );
  return res.galleryImages;
}

export async function deleteGalleryImageApi(id: string): Promise<GalleryImage[]> {
  const res = await requestJson<{ galleryImages: GalleryImage[] }>(
    `/api/admin/gallery/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
      requireAuth: true,
    }
  );
  return res.galleryImages;
}

export async function clearGalleryImagesApi(): Promise<GalleryImage[]> {
  const res = await requestJson<{ galleryImages: GalleryImage[] }>('/api/admin/gallery/all', {
    method: 'DELETE',
    requireAuth: true,
  });
  return res.galleryImages;
}

export async function reorderGalleryImagesApi(orderedIds: string[]): Promise<GalleryImage[]> {
  const res = await requestJson<{ galleryImages: GalleryImage[] }>('/api/admin/gallery/reorder', {
    method: 'PUT',
    requireAuth: true,
    body: JSON.stringify({ orderedIds }),
  });
  return res.galleryImages;
}

// Client-side preview & upload preparation
const MAX_UPLOAD_BASE64_LENGTH = 4_500_000;

function extractMimeFromDataUrl(dataUrl: string, fallback: string): string {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/i);
  if (match && match[1]) {
    return match[1].toLowerCase();
  }
  return fallback || 'image/jpeg';
}

export function readFileAsDataUrl(file: File): Promise<{ dataBase64: string; mimeType: string; previewUrl: string }> {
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
      el.onerror = () => reject(new Error('Could not decode selected image. Please try JPG, PNG, WebP, GIF, or AVIF.'));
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

    const fallback = renderCanvasToDataUrl(img, Math.min(targetW, 1400), Math.round((Math.min(targetW, 1400) * targetH) / targetW), false, 0.8);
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
  const maxDim = scope === 'branding' ? 1200 : 1800;
  const { dataBase64, mimeType } = await optimizeImageFile(file, maxDim);

  const res = await requestJson<{ url: string }>('/api/admin/upload', {
    method: 'POST',
    requireAuth: true,
    body: JSON.stringify({ scope, mimeType, dataBase64 }),
  });
  return res.url;
}

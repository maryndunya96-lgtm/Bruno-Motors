import { supabase } from '@/lib/supabase';

export type UploadAsset = {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
};

export type StorageBucket = 'vehicle-images' | 'repair-images' | 'profile-images';

const BUCKET_LIMITS: Record<StorageBucket, number> = {
  'vehicle-images': 10 * 1024 * 1024,
  'repair-images': 10 * 1024 * 1024,
  'profile-images': 5 * 1024 * 1024,
};

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function extensionFor(asset: UploadAsset): string {
  const name = asset.fileName ?? asset.uri;
  const match = /\.(jpe?g|png|webp)(?:\?|$)/i.exec(name);
  if (match) return match[1].toLowerCase().replace('jpeg', 'jpg');
  if (asset.mimeType === 'image/png') return 'png';
  if (asset.mimeType === 'image/webp') return 'webp';
  return 'jpg';
}

export function contentTypeFor(asset: UploadAsset): string {
  if (asset.mimeType && ALLOWED_TYPES.includes(asset.mimeType)) return asset.mimeType;
  const ext = extensionFor(asset);
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  return 'image/jpeg';
}

export async function uploadImage(
  bucket: StorageBucket,
  path: string,
  asset: UploadAsset
): Promise<string> {
  const contentType = contentTypeFor(asset);
  if (!ALLOWED_TYPES.includes(contentType)) {
    throw new Error('Only JPG, PNG or WebP images are allowed.');
  }
  const response = await fetch(asset.uri);
  if (!response.ok) throw new Error('The selected image could not be read.');
  const buffer = await response.arrayBuffer();
  if (buffer.byteLength > BUCKET_LIMITS[bucket]) {
    throw new Error(
      `Images must be smaller than ${Math.round(BUCKET_LIMITS[bucket] / (1024 * 1024))}MB.`
    );
  }
  const { error } = await supabase.storage.from(bucket).upload(path, buffer, {
    contentType,
    upsert: false,
    cacheControl: '31536000',
  });
  if (error) throw new Error(error.message);
  return path;
}

export function getPublicUrl(bucket: StorageBucket, path: string): string {
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

export async function getSignedUrl(
  bucket: StorageBucket,
  path: string,
  expiresIn = 3600
): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, expiresIn);
  if (error) return null;
  return data.signedUrl;
}

export async function removeObject(bucket: StorageBucket, path: string): Promise<void> {
  if (!path || path.startsWith('external/')) return;
  await supabase.storage.from(bucket).remove([path]);
}

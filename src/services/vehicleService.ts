import { supabase } from '@/lib/supabase';
import { getPublicUrl, removeObject, uploadImage, type UploadAsset } from '@/lib/storage';
import type { VehicleInput } from '@/lib/validations';
import type { Vehicle, VehicleImage, VehicleWithImages } from '@/types';
import type {
  FuelType,
  Transmission,
  VehicleListingStatus,
  VehiclePurpose,
} from '@/types/database';

export type PublicVehicleFilters = {
  purpose: 'hire' | 'sale';
  search?: string;
  transmission?: Transmission | 'all';
  fuel_type?: FuelType | 'all';
  minPrice?: number | null;
  maxPrice?: number | null;
  minSeats?: number | null;
  featuredOnly?: boolean;
  limit?: number;
};

export type AdminVehicleFilters = {
  search?: string;
  status?: VehicleListingStatus | 'all';
  purpose?: VehiclePurpose | 'all';
};

function sanitizeSearch(value: string) {
  return value.replace(/[%,()]/g, '').trim();
}

async function attachImages(vehicles: Vehicle[]): Promise<VehicleWithImages[]> {
  if (!vehicles.length) return [];
  const { data, error } = await supabase
    .from('vehicle_images')
    .select('*')
    .in('vehicle_id', vehicles.map((vehicle) => vehicle.id))
    .order('sort_order', { ascending: true });
  if (error) throw new Error(error.message);
  const images = (data ?? []) as VehicleImage[];
  return vehicles.map((vehicle) => ({
    ...vehicle,
    images: images.filter((image) => image.vehicle_id === vehicle.id),
  }));
}

export async function listPublicVehicles(
  filters: PublicVehicleFilters
): Promise<VehicleWithImages[]> {
  let query = supabase
    .from('vehicles')
    .select('*')
    .in('listing_status', ['published', 'reserved'])
    .in('purpose', filters.purpose === 'hire' ? ['hire', 'both'] : ['sale', 'both']);

  if (filters.search && sanitizeSearch(filters.search)) {
    const term = sanitizeSearch(filters.search);
    query = query.or(`make.ilike.%${term}%,model.ilike.%${term}%`);
  }
  if (filters.transmission && filters.transmission !== 'all') {
    query = query.eq('transmission', filters.transmission);
  }
  if (filters.fuel_type && filters.fuel_type !== 'all') {
    query = query.eq('fuel_type', filters.fuel_type);
  }
  if (filters.minSeats) query = query.gte('seats', filters.minSeats);

  const priceColumn = filters.purpose === 'hire' ? 'daily_rate' : 'sale_price';
  if (filters.minPrice) query = query.gte(priceColumn, filters.minPrice);
  if (filters.maxPrice) query = query.lte(priceColumn, filters.maxPrice);
  if (filters.purpose === 'hire') query = query.eq('is_available', true);
  if (filters.featuredOnly) query = query.eq('is_featured', true);

  const { data, error } = await query
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(filters.limit ?? 60);

  if (error) throw new Error(error.message);
  return attachImages((data ?? []) as Vehicle[]);
}

export async function getPublicVehicle(id: string): Promise<VehicleWithImages | null> {
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('id', id)
    .in('listing_status', ['published', 'reserved'])
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const [vehicle] = await attachImages([data as Vehicle]);
  return vehicle ?? null;
}

export async function listAdminVehicles(
  filters: AdminVehicleFilters = {}
): Promise<VehicleWithImages[]> {
  let query = supabase.from('vehicles').select('*');
  if (filters.status && filters.status !== 'all') query = query.eq('listing_status', filters.status);
  if (filters.purpose && filters.purpose !== 'all') {
    query = query.in('purpose', filters.purpose === 'both' ? ['both'] : [filters.purpose, 'both']);
  }
  if (filters.search && sanitizeSearch(filters.search)) {
    const term = sanitizeSearch(filters.search);
    query = query.or(`make.ilike.%${term}%,model.ilike.%${term}%,registration_number.ilike.%${term}%`);
  }
  const { data, error } = await query
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  return attachImages((data ?? []) as Vehicle[]);
}

export async function getAdminVehicle(id: string): Promise<VehicleWithImages | null> {
  const { data, error } = await supabase.from('vehicles').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const [vehicle] = await attachImages([data as Vehicle]);
  return vehicle ?? null;
}

function normaliseVehiclePayload(input: VehicleInput) {
  const features = (input.features ?? '')
    .split(/[\n,]/)
    .map((feature) => feature.trim())
    .filter(Boolean);
  const dailyRate =
    input.purpose === 'sale' || input.daily_rate === '' || input.daily_rate === undefined
      ? null
      : Number(input.daily_rate);
  const salePrice =
    input.purpose === 'hire' || input.sale_price === '' || input.sale_price === undefined
      ? null
      : Number(input.sale_price);
  return {
    make: input.make.trim(),
    model: input.model.trim(),
    year: Number(input.year),
    mileage: Number(input.mileage),
    transmission: input.transmission,
    fuel_type: input.fuel_type,
    seats: Number(input.seats),
    doors: Number(input.doors),
    color: input.color?.trim() || null,
    registration_number: input.registration_number?.trim() || null,
    purpose: input.purpose,
    listing_status: input.listing_status,
    is_available: input.is_available,
    is_featured: input.is_featured,
    daily_rate: dailyRate,
    sale_price: salePrice,
    description: input.description?.trim() || null,
    features,
  };
}

export async function createVehicle(input: VehicleInput, userId: string): Promise<Vehicle> {
  const { data, error } = await supabase
    .from('vehicles')
    .insert({ ...normaliseVehiclePayload(input), created_by: userId })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as Vehicle;
}

export async function updateVehicle(id: string, input: VehicleInput): Promise<Vehicle> {
  const { data, error } = await supabase
    .from('vehicles')
    .update(normaliseVehiclePayload(input))
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as Vehicle;
}

export async function setVehicleStatus(
  id: string,
  status: VehicleListingStatus
): Promise<void> {
  const patch: { listing_status: VehicleListingStatus; is_available?: boolean } = {
    listing_status: status,
  };
  if (status === 'sold' || status === 'archived' || status === 'reserved') {
    patch.is_available = false;
  }
  if (status === 'published') patch.is_available = true;
  const { error } = await supabase.from('vehicles').update(patch).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function setVehicleAvailability(id: string, available: boolean): Promise<void> {
  const { error } = await supabase
    .from('vehicles')
    .update({ is_available: available })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function setVehicleFeatured(id: string, featured: boolean): Promise<void> {
  const { error } = await supabase
    .from('vehicles')
    .update({ is_featured: featured })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteVehicle(id: string): Promise<void> {
  const { data } = await supabase.from('vehicle_images').select('storage_path').eq('vehicle_id', id);
  for (const image of data ?? []) {
    await removeObject('vehicle-images', image.storage_path);
  }
  const { error } = await supabase.from('vehicles').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function uploadVehicleImages(
  vehicleId: string,
  assets: UploadAsset[],
  startOrder = 0
): Promise<VehicleImage[]> {
  const created: VehicleImage[] = [];
  for (let index = 0; index < assets.length; index += 1) {
    const asset = assets[index];
    const extension = /\.(png|webp|jpe?g)(?:\?|$)/i.exec(asset.fileName ?? asset.uri)?.[1] ?? 'jpg';
    const path = `${vehicleId}/${Date.now()}-${index}.${extension.toLowerCase().replace('jpeg', 'jpg')}`;
    await uploadImage('vehicle-images', path, asset);
    const { data, error } = await supabase
      .from('vehicle_images')
      .insert({
        vehicle_id: vehicleId,
        storage_path: path,
        url: getPublicUrl('vehicle-images', path),
        sort_order: startOrder + index,
        is_primary: startOrder + index === 0,
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    created.push(data as VehicleImage);
  }
  return created;
}

export async function deleteVehicleImage(image: VehicleImage): Promise<void> {
  await removeObject('vehicle-images', image.storage_path);
  const { error } = await supabase.from('vehicle_images').delete().eq('id', image.id);
  if (error) throw new Error(error.message);
  if (image.is_primary) {
    const { data } = await supabase
      .from('vehicle_images')
      .select('id')
      .eq('vehicle_id', image.vehicle_id)
      .order('sort_order', { ascending: true })
      .limit(1);
    const next = data?.[0];
    if (next) {
      await supabase.from('vehicle_images').update({ is_primary: true }).eq('id', next.id);
    }
  }
}

export async function setPrimaryVehicleImage(image: VehicleImage): Promise<void> {
  await supabase
    .from('vehicle_images')
    .update({ is_primary: false })
    .eq('vehicle_id', image.vehicle_id);
  const { error } = await supabase
    .from('vehicle_images')
    .update({ is_primary: true })
    .eq('id', image.id);
  if (error) throw new Error(error.message);
}

export async function listFeaturedVehicles(limit = 3): Promise<VehicleWithImages[]> {
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .in('listing_status', ['published'])
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return attachImages((data ?? []) as Vehicle[]);
}

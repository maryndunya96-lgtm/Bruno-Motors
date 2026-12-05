import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { CarFront, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { Select } from '@/components/common/Select';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { DEFAULT_SERVICE_IMAGES, VEHICLE_LISTING_STATUS, VEHICLE_PURPOSES } from '@/constants';
import { useAsync, useDebouncedValue } from '@/hooks/useAsync';
import { confirmAction } from '@/lib/confirm';
import { formatCurrency, formatNumber } from '@/lib/format';
import {
  deleteVehicle,
  listAdminVehicles,
  setVehicleAvailability,
  setVehicleFeatured,
  setVehicleStatus,
} from '@/services/vehicleService';
import type { VehicleListingStatus, VehiclePurpose } from '@/types/database';

export default function AdminVehiclesScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<VehicleListingStatus | 'all'>('all');
  const [purpose, setPurpose] = useState<VehiclePurpose | 'all'>('all');
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, loading, error: loadError, refresh } = useAsync(
    () => listAdminVehicles({ search: debouncedSearch, status, purpose }),
    [debouncedSearch, status, purpose]
  );

  const run = async (id: string, action: () => Promise<void>) => {
    setBusyId(id);
    setError(null);
    try {
      await action();
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The vehicle could not be updated.');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string, label: string) => {
    const confirmed = await confirmAction(
      'Delete vehicle',
      `Delete ${label}? This also removes its images and cannot be undone.`,
      'Delete vehicle'
    );
    if (!confirmed) return;
    await run(id, () => deleteVehicle(id));
  };

  return (
    <View className="gap-5">
      <PageHeader
        title="Vehicles"
        subtitle="Manage the hire fleet and showroom, publish listings and update availability."
        actions={
          <Button
            title="Add vehicle"
            href="/admin/vehicles/new"
            size="sm"
            icon={<Plus size={15} color="#101820" />}
          />
        }
      />

      {error ? <Notice tone="error" message={error} /> : null}

      <View className="flex-col gap-3 rounded-2xl border border-black/[0.07] bg-white p-4 md:flex-row md:items-center">
        <View className="flex-1 flex-row items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5">
          <Search size={17} color="#9AA1AA" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search make, model or registration"
            placeholderTextColor="#9AA1AA"
            className="flex-1 py-3 text-[15px] text-ink"
          />
        </View>
        <Select
          value={status}
          onChange={(value) => setStatus(value as VehicleListingStatus | 'all')}
          options={[
            { value: 'all', label: 'All statuses' },
            ...Object.entries(VEHICLE_LISTING_STATUS).map(([value, config]) => ({
              value,
              label: config.label,
            })),
          ]}
          containerClassName="md:w-[190px]"
        />
        <Select
          value={purpose}
          onChange={(value) => setPurpose(value as VehiclePurpose | 'all')}
          options={[{ value: 'all', label: 'All purposes' }, ...VEHICLE_PURPOSES]}
          containerClassName="md:w-[180px]"
        />
      </View>

      {loading ? (
        <LoadingState label="Loading vehicles…" />
      ) : loadError ? (
        <ErrorState message={loadError} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={<CarFront size={28} color="#6B7280" />}
          title="No vehicles found"
          description="Adjust your filters or add a new vehicle to the fleet."
          action={<Button title="Add vehicle" href="/admin/vehicles/new" />}
        />
      ) : (
        <View className="gap-3">
          {data.map((vehicle) => {
            const image =
              vehicle.images.find((item) => item.is_primary)?.url ??
              vehicle.images[0]?.url ??
              DEFAULT_SERVICE_IMAGES[0];
            return (
              <View
                key={vehicle.id}
                className="flex-col gap-4 rounded-2xl border border-black/[0.07] bg-white p-4 xl:flex-row xl:items-center"
              >
                <Image
                  source={{ uri: image }}
                  style={{ width: 130, height: 88, borderRadius: 10 }}
                  contentFit="cover"
                />
                <View className="flex-1 gap-1">
                  <View className="flex-row flex-wrap items-center gap-2">
                    <Text variant="h4">
                      {vehicle.make} {vehicle.model}
                    </Text>
                    <StatusBadge kind="vehicle" status={vehicle.listing_status} />
                    {vehicle.is_featured ? (
                      <View className="flex-row items-center gap-1 rounded-full bg-gold/15 px-2 py-0.5">
                        <Star size={10} color="#B88A35" fill="#B88A35" />
                        <Text variant="caption" tone="gold" className="font-semibold">
                          Featured
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text variant="caption" tone="muted">
                    {vehicle.year} · {formatNumber(vehicle.mileage)} km · {vehicle.transmission} ·{' '}
                    {vehicle.fuel_type} · {vehicle.seats} seats
                  </Text>
                  <Text variant="caption" tone="soft">
                    {vehicle.registration_number ?? 'No registration'} · Purpose: {vehicle.purpose}
                  </Text>
                  <View className="flex-row flex-wrap gap-4 pt-1">
                    {vehicle.daily_rate ? (
                      <Text variant="small" tone="navy" className="font-semibold">
                        {formatCurrency(vehicle.daily_rate)} / day
                      </Text>
                    ) : null}
                    {vehicle.sale_price ? (
                      <Text variant="small" tone="navy" className="font-semibold">
                        Sale {formatCurrency(vehicle.sale_price)}
                      </Text>
                    ) : null}
                  </View>
                </View>

                <View className="flex-row flex-wrap items-center gap-2 xl:w-[360px] xl:justify-end">
                  <Button
                    title="Edit"
                    variant="outline"
                    size="sm"
                    onPress={() => router.push(`/admin/vehicles/${vehicle.id}` as never)}
                    icon={<Pencil size={13} color="#20252B" />}
                  />
                  <Button
                    title={vehicle.is_available ? 'Available' : 'Unavailable'}
                    variant={vehicle.is_available ? 'secondary' : 'ghost'}
                    size="sm"
                    loading={busyId === vehicle.id}
                    onPress={() =>
                      void run(vehicle.id, () =>
                        setVehicleAvailability(vehicle.id, !vehicle.is_available)
                      )
                    }
                  />
                  <Button
                    title={vehicle.is_featured ? 'Unfeature' : 'Feature'}
                    variant="ghost"
                    size="sm"
                    onPress={() =>
                      void run(vehicle.id, () =>
                        setVehicleFeatured(vehicle.id, !vehicle.is_featured)
                      )
                    }
                  />
                  {vehicle.listing_status === 'published' ? (
                    <Button
                      title="Unpublish"
                      variant="ghost"
                      size="sm"
                      onPress={() =>
                        void run(vehicle.id, () => setVehicleStatus(vehicle.id, 'draft'))
                      }
                    />
                  ) : (
                    <Button
                      title="Publish"
                      variant="ghost"
                      size="sm"
                      onPress={() =>
                        void run(vehicle.id, () => setVehicleStatus(vehicle.id, 'published'))
                      }
                    />
                  )}
                  <Button
                    title="Delete"
                    variant="ghost"
                    size="sm"
                    onPress={() =>
                      void remove(
                        vehicle.id,
                        `${vehicle.make} ${vehicle.model} (${vehicle.year})`
                      )
                    }
                    icon={<Trash2 size={13} color="#DC2626" />}
                  />
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

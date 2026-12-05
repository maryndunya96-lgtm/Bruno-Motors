import { CarFront, Search } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { Text } from '@/components/common/Text';
import { VehicleCard } from '@/components/vehicles/VehicleCard';
import { useAsync, useDebouncedValue } from '@/hooks/useAsync';
import { listPublicVehicles } from '@/services/vehicleService';

export default function BrowseVehiclesScreen() {
  const [purpose, setPurpose] = useState<'hire' | 'sale'>('hire');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, loading, error, refresh } = useAsync(
    () => listPublicVehicles({ purpose, search: debouncedSearch }),
    [purpose, debouncedSearch]
  );

  return (
    <View className="gap-5">
      <PageHeader
        title="Browse vehicles"
        subtitle="Explore the full Bruno Motor fleet for hire and vehicles available to buy."
      />

      <View className="flex-col gap-3 rounded-2xl border border-black/[0.07] bg-white p-4 md:flex-row md:items-center">
        <View className="flex-row rounded-xl bg-mist p-1">
          {(
            [
              { value: 'hire', label: 'For hire' },
              { value: 'sale', label: 'For sale' },
            ] as const
          ).map((option) => (
            <Pressable
              key={option.value}
              onPress={() => setPurpose(option.value)}
              className={`rounded-lg px-4 py-2 ${
                purpose === option.value ? 'bg-white' : ''
              }`}
            >
              <Text
                variant="small"
                tone={purpose === option.value ? 'navy' : 'muted'}
                className={purpose === option.value ? 'font-semibold' : ''}
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View className="flex-1 flex-row items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5">
          <Search size={17} color="#9AA1AA" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={`Search ${purpose === 'hire' ? 'hire fleet' : 'vehicles for sale'}`}
            placeholderTextColor="#9AA1AA"
            className="flex-1 py-3 text-[15px] text-ink"
          />
        </View>

        <Button
          title={purpose === 'hire' ? 'Booking help' : 'Talk to sales'}
          variant="outline"
          size="sm"
          href={purpose === 'hire' ? '/hire' : '/sales'}
        />
      </View>

      {loading ? (
        <LoadingState label="Loading vehicles…" />
      ) : error ? (
        <ErrorState message={error} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={<CarFront size={28} color="#6B7280" />}
          title="No vehicles match your search"
          description="Try a different search term, or contact our team about vehicles arriving soon."
          action={
            <Button
              title="Clear search"
              variant="outline"
              onPress={() => setSearch('')}
            />
          }
        />
      ) : (
        <View className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} context={purpose} />
          ))}
        </View>
      )}
    </View>
  );
}

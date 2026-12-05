import { useLocalSearchParams } from 'expo-router';
import { CarFront, Search, SlidersHorizontal, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/Feedback';
import { Container, Grid, SectionHeading } from '@/components/common/Layout';
import { PageHero } from '@/components/common/PageHero';
import { Select } from '@/components/common/Select';
import { Text } from '@/components/common/Text';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { VehicleCard } from '@/components/vehicles/VehicleCard';
import {
  FUEL_TYPES,
  SEAT_OPTIONS,
  TRANSMISSIONS,
  HERO_IMAGE,
} from '@/constants';
import { useAsync, useDebouncedValue } from '@/hooks/useAsync';
import { useSettings } from '@/lib/settings';
import { generalEnquiryMessage } from '@/lib/whatsapp';
import { listPublicVehicles } from '@/services/vehicleService';
import type { FuelType, Transmission } from '@/types/database';

export default function HireScreen() {
  const params = useLocalSearchParams<{ search?: string }>();
  const { settings } = useSettings();
  const [search, setSearch] = useState('');
  const [transmission, setTransmission] = useState<Transmission | 'all'>('all');
  const [fuel, setFuel] = useState<FuelType | 'all'>('all');
  const [seats, setSeats] = useState('0');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    if (typeof params.search === 'string') setSearch(params.search);
  }, [params.search]);

  const debouncedSearch = useDebouncedValue(search, 300);
  const { data, loading, error, refresh } = useAsync(
    () =>
      listPublicVehicles({
        purpose: 'hire',
        search: debouncedSearch,
        transmission,
        fuel_type: fuel,
        minSeats: seats !== '0' ? Number(seats) : null,
        minPrice: minPrice ? Number(minPrice) : null,
        maxPrice: maxPrice ? Number(maxPrice) : null,
      }),
    [debouncedSearch, transmission, fuel, seats, minPrice, maxPrice]
  );

  const reset = () => {
    setSearch('');
    setTransmission('all');
    setFuel('all');
    setSeats('0');
    setMinPrice('');
    setMaxPrice('');
  };

  const hasFilters =
    search || transmission !== 'all' || fuel !== 'all' || seats !== '0' || minPrice || maxPrice;

  return (
    <View>
      <PageHero
        eyebrow="Car hire & rentals"
        title="The right vehicle for every journey."
        description="Daily and weekly hire for business, family and special occasions. Transparent rates in Malawian Kwacha, maintained vehicles and flexible pickup locations."
        image={HERO_IMAGE}
      >
        <View className="mt-3 flex-row flex-wrap gap-3">
          <Button title="Book a vehicle" href="#fleet" />
          <WhatsAppButton message={generalEnquiryMessage(settings)} label="Ask about availability" />
        </View>
      </PageHero>

      <Container className="py-10 md:py-12">
        <View
          className="gap-4 rounded-2xl border border-black/[0.07] bg-white p-4 md:p-5"
          id="fleet"
        >
          <View className="flex-row items-center gap-2">
            <SlidersHorizontal size={16} color="#B88A35" />
            <Text variant="small" className="font-semibold">
              Find your vehicle
            </Text>
            {hasFilters ? (
              <Pressable onPress={reset} className="ml-auto flex-row items-center gap-1">
                <X size={13} color="#6B7280" />
                <Text variant="caption" tone="muted">
                  Clear filters
                </Text>
              </Pressable>
            ) : null}
          </View>

          <View className="flex-col gap-3 md:flex-row">
            <View className="flex-[2] flex-row items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5">
              <Search size={17} color="#9AA1AA" />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search by brand or model"
                placeholderTextColor="#9AA1AA"
                className="flex-1 py-3 text-[15px] text-ink"
              />
            </View>
            <Select
              value={transmission}
              onChange={(value) => setTransmission(value as Transmission | 'all')}
              options={[{ value: 'all', label: 'Any transmission' }, ...TRANSMISSIONS]}
              containerClassName="flex-1"
            />
            <Select
              value={fuel}
              onChange={(value) => setFuel(value as FuelType | 'all')}
              options={[{ value: 'all', label: 'Any fuel type' }, ...FUEL_TYPES]}
              containerClassName="flex-1"
            />
          </View>

          <View className="flex-col gap-3 md:flex-row">
            <Select
              value={seats}
              onChange={setSeats}
              options={[
                { value: '0', label: 'Any seating capacity' },
                ...SEAT_OPTIONS.map((count) => ({
                  value: String(count),
                  label: `${count}+ seats`,
                })),
              ]}
              containerClassName="flex-1"
            />
            <View className="flex-1 flex-row items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5">
              <Text variant="caption" tone="muted">
                MWK
              </Text>
              <TextInput
                value={minPrice}
                onChangeText={setMinPrice}
                placeholder="Min daily rate"
                placeholderTextColor="#9AA1AA"
                keyboardType="numeric"
                className="flex-1 py-3 text-[15px] text-ink"
              />
            </View>
            <View className="flex-1 flex-row items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5">
              <Text variant="caption" tone="muted">
                MWK
              </Text>
              <TextInput
                value={maxPrice}
                onChangeText={setMaxPrice}
                placeholder="Max daily rate"
                placeholderTextColor="#9AA1AA"
                keyboardType="numeric"
                className="flex-1 py-3 text-[15px] text-ink"
              />
            </View>
          </View>
        </View>

        <View className="mt-8">
          <SectionHeading
            eyebrow={`${data?.length ?? 0} vehicle${data?.length === 1 ? '' : 's'} available`}
            title="Our hire fleet"
            subtitle="All rates are per day in MWK. Fuel, driver and delivery arrangements can be discussed when you book."
          />
        </View>

        <View className="mt-6">
          {loading ? (
            <LoadingState label="Loading available vehicles…" />
          ) : error ? (
            <ErrorState message={error} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
          ) : data && data.length > 0 ? (
            <Grid columns={3}>
              {data.map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} context="hire" />
              ))}
            </Grid>
          ) : (
            <EmptyState
              icon={<CarFront size={28} color="#6B7280" />}
              title="No vehicles match those filters"
              description="Adjust your filters or speak to our team about upcoming availability and special requests."
              action={<WhatsAppButton message={generalEnquiryMessage(settings)} label="Ask our team" />}
            />
          )}
        </View>
      </Container>
    </View>
  );
}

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
import { FUEL_TYPES, TRANSMISSIONS } from '@/constants';
import { useAsync, useDebouncedValue } from '@/hooks/useAsync';
import { useSettings } from '@/lib/settings';
import { generalEnquiryMessage } from '@/lib/whatsapp';
import { listPublicVehicles } from '@/services/vehicleService';
import type { FuelType, Transmission } from '@/types/database';

const SALES_HERO =
  'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=2000&q=80';

export default function SalesScreen() {
  const params = useLocalSearchParams<{ search?: string }>();
  const { settings } = useSettings();
  const [search, setSearch] = useState('');
  const [transmission, setTransmission] = useState<Transmission | 'all'>('all');
  const [fuel, setFuel] = useState<FuelType | 'all'>('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    if (typeof params.search === 'string') setSearch(params.search);
  }, [params.search]);

  const debouncedSearch = useDebouncedValue(search, 300);
  const { data, loading, error, refresh } = useAsync(
    () =>
      listPublicVehicles({
        purpose: 'sale',
        search: debouncedSearch,
        transmission,
        fuel_type: fuel,
        minPrice: minPrice ? Number(minPrice) : null,
        maxPrice: maxPrice ? Number(maxPrice) : null,
      }),
    [debouncedSearch, transmission, fuel, minPrice, maxPrice]
  );

  const reset = () => {
    setSearch('');
    setTransmission('all');
    setFuel('all');
    setMinPrice('');
    setMaxPrice('');
  };
  const hasFilters = search || transmission !== 'all' || fuel !== 'all' || minPrice || maxPrice;

  return (
    <View>
      <PageHero
        eyebrow="Vehicles for sale"
        title="Your next car, chosen with confidence."
        description="Browse vehicles available for purchase with clear specifications and honest pricing. Submit an enquiry, arrange a viewing and complete the sale with our team."
        image={SALES_HERO}
      >
        <View className="mt-3 flex-row flex-wrap gap-3">
          <Button title="View inventory" href="#inventory" />
          <WhatsAppButton message={generalEnquiryMessage(settings)} label="Ask about a vehicle" />
        </View>
      </PageHero>

      <Container className="py-10 md:py-12">
        <View className="gap-4 rounded-2xl border border-black/[0.07] bg-white p-4 md:p-5" id="inventory">
          <View className="flex-row items-center gap-2">
            <SlidersHorizontal size={16} color="#B88A35" />
            <Text variant="small" className="font-semibold">
              Search the showroom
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
            <View className="flex-1 flex-row items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5">
              <Text variant="caption" tone="muted">
                MWK
              </Text>
              <TextInput
                value={minPrice}
                onChangeText={setMinPrice}
                placeholder="Minimum price"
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
                placeholder="Maximum price"
                placeholderTextColor="#9AA1AA"
                keyboardType="numeric"
                className="flex-1 py-3 text-[15px] text-ink"
              />
            </View>
          </View>
        </View>

        <View className="mt-8">
          <SectionHeading
            eyebrow={`${data?.length ?? 0} vehicle${data?.length === 1 ? '' : 's'} listed`}
            title="Cars for sale"
            subtitle="Sold vehicles are removed from the showroom automatically. Contact us to arrange a viewing or a test drive."
          />
        </View>

        <View className="mt-6">
          {loading ? (
            <LoadingState label="Loading the showroom…" />
          ) : error ? (
            <ErrorState message={error} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
          ) : data && data.length > 0 ? (
            <Grid columns={3}>
              {data.map((vehicle) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} context="sale" />
              ))}
            </Grid>
          ) : (
            <EmptyState
              icon={<CarFront size={28} color="#6B7280" />}
              title="No vehicles match your search"
              description="Try different filters, or tell us the vehicle you are looking for and we will source it."
              action={<WhatsAppButton message={generalEnquiryMessage(settings)} label="Tell us what you need" />}
            />
          )}
        </View>
      </Container>
    </View>
  );
}

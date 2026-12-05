import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ArrowUpRight, Fuel, Gauge, Settings2, Users } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Badge } from '@/components/common/Badge';
import { Text } from '@/components/common/Text';
import { DEFAULT_SERVICE_IMAGES } from '@/constants';
import { formatCurrency, formatNumber } from '@/lib/format';
import type { VehicleWithImages } from '@/types';

export function VehicleCard({
  vehicle,
  context,
}: {
  vehicle: VehicleWithImages;
  context: 'hire' | 'sale';
}) {
  const router = useRouter();
  const primary =
    vehicle.images.find((image) => image.is_primary)?.url ??
    vehicle.images[0]?.url ??
    DEFAULT_SERVICE_IMAGES[0];
  const href = context === 'hire' ? `/hire/${vehicle.id}` : `/sales/${vehicle.id}`;
  const price = context === 'hire' ? vehicle.daily_rate : vehicle.sale_price;

  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push(href as never)}
      className="group flex-1 overflow-hidden rounded-2xl border border-black/[0.07] bg-white hover:border-gold/50"
      style={{
        shadowColor: '#101820',
        shadowOpacity: 0.06,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 8 },
        elevation: 2,
      }}
    >
      <View className="relative h-52 w-full overflow-hidden bg-mist">
        <Image
          source={{ uri: primary }}
          style={{ width: '100%', height: '100%' }}
          contentFit="cover"
          transition={250}
        />
        <View className="absolute left-3 top-3 flex-row gap-2">
          <Badge
            label={vehicle.listing_status === 'reserved' ? 'Reserved' : context === 'hire' ? 'For hire' : 'For sale'}
            tone={vehicle.listing_status === 'reserved' ? 'navy' : 'gold'}
          />
          {vehicle.is_featured ? <Badge label="Featured" tone="success" /> : null}
        </View>
      </View>

      <View className="gap-3 p-5">
        <View className="flex-row items-start justify-between gap-2">
          <View className="flex-1">
            <Text variant="caption" tone="muted">
              {vehicle.year} · {formatNumber(vehicle.mileage)} km
            </Text>
            <Text variant="h4" className="mt-0.5" numberOfLines={1}>
              {vehicle.make} {vehicle.model}
            </Text>
          </View>
          <ArrowUpRight size={18} color="#B88A35" />
        </View>

        <View className="flex-row flex-wrap gap-3">
          <Spec icon={<Users size={13} color="#6B7280" />} label={`${vehicle.seats} seats`} />
          <Spec icon={<Settings2 size={13} color="#6B7280" />} label={vehicle.transmission} />
          <Spec icon={<Fuel size={13} color="#6B7280" />} label={vehicle.fuel_type} />
          <Spec icon={<Gauge size={13} color="#6B7280" />} label={`${vehicle.doors} doors`} />
        </View>

        <View className="mt-1 flex-row items-end justify-between border-t border-black/[0.06] pt-3">
          <View>
            <Text variant="caption" tone="soft">
              {context === 'hire' ? 'Daily rate' : 'Selling price'}
            </Text>
            <Text variant="h4" tone="navy" className="text-[20px]">
              {formatCurrency(price)}
              {context === 'hire' ? (
                <Text variant="caption" tone="muted">
                  {' '}
                  / day
                </Text>
              ) : null}
            </Text>
          </View>
          <Text variant="small" tone="gold" className="font-semibold">
            View details
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

function Spec({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <View className="flex-row items-center gap-1.5">
      {icon}
      <Text variant="caption" tone="muted" className="capitalize">
        {label}
      </Text>
    </View>
  );
}

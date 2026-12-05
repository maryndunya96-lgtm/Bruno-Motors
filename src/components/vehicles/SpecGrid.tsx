import { Calendar, Fuel, Gauge, Settings2, Users } from 'lucide-react-native';
import { View } from 'react-native';

import { Text } from '@/components/common/Text';
import { formatNumber, titleCase } from '@/lib/format';
import type { Vehicle } from '@/types';

export function SpecGrid({ vehicle }: { vehicle: Vehicle }) {
  const specs = [
    { label: 'Year', value: String(vehicle.year), icon: <Calendar size={15} color="#B88A35" /> },
    {
      label: 'Mileage',
      value: `${formatNumber(vehicle.mileage)} km`,
      icon: <Gauge size={15} color="#B88A35" />,
    },
    {
      label: 'Transmission',
      value: titleCase(vehicle.transmission),
      icon: <Settings2 size={15} color="#B88A35" />,
    },
    {
      label: 'Fuel type',
      value: titleCase(vehicle.fuel_type),
      icon: <Fuel size={15} color="#B88A35" />,
    },
    { label: 'Seats', value: `${vehicle.seats}`, icon: <Users size={15} color="#B88A35" /> },
    { label: 'Doors', value: `${vehicle.doors}`, icon: <Settings2 size={15} color="#B88A35" /> },
  ];

  return (
    <View className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {specs.map((spec) => (
        <View key={spec.label} className="gap-1 rounded-xl border border-black/[0.06] bg-mist/60 p-3">
          <View className="flex-row items-center gap-1.5">
            {spec.icon}
            <Text variant="caption" tone="muted">
              {spec.label}
            </Text>
          </View>
          <Text variant="small" className="font-semibold capitalize">
            {spec.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

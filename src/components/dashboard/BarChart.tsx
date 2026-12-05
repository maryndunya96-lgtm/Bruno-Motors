import { View } from 'react-native';

import { Text } from '@/components/common/Text';
import { formatCurrency } from '@/lib/format';
import type { SeriesPoint } from '@/services/reportService';

export function BarChart({
  title,
  subtitle,
  data,
  color = '#D6A64F',
  height = 160,
  currency = false,
  action,
}: {
  title: string;
  subtitle?: string;
  data: SeriesPoint[];
  color?: string;
  height?: number;
  currency?: boolean;
  action?: React.ReactNode;
}) {
  const max = Math.max(...data.map((point) => point.value), 1);
  const total = data.reduce((sum, point) => sum + point.value, 0);
  const showValues = data.length <= 6;

  return (
    <View className="gap-4 rounded-2xl border border-black/[0.07] bg-white p-5">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-0.5">
          <Text variant="h4">{title}</Text>
          {subtitle ? (
            <Text variant="caption" tone="soft">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {action}
      </View>

      <View className="flex-row items-end gap-1.5" style={{ height }}>
        {data.map((point) => {
          const barHeight = point.value > 0 ? Math.max(4, (point.value / max) * (height - 28)) : 2;
          return (
            <View key={point.label} className="flex-1 items-center justify-end gap-1.5">
              {showValues && point.value > 0 ? (
                <Text variant="caption" tone="soft" style={{ fontSize: 9 }} numberOfLines={1}>
                  {currency ? formatCurrency(point.value, 'MWK', { compact: true }).replace('MWK ', '') : point.value}
                </Text>
              ) : null}
              <View
                className="w-full rounded-t-md"
                style={{ height: barHeight, backgroundColor: point.value > 0 ? color : '#E8EAED' }}
              />
              <Text variant="caption" tone="soft" style={{ fontSize: 10 }}>
                {point.label}
              </Text>
            </View>
          );
        })}
      </View>

      <View className="flex-row items-center justify-between border-t border-black/[0.05] pt-3">
        <Text variant="caption" tone="soft">
          {data.length}-period total
        </Text>
        <Text variant="small" className="font-semibold">
          {currency ? formatCurrency(total) : total.toLocaleString('en-US')}
        </Text>
      </View>
    </View>
  );
}

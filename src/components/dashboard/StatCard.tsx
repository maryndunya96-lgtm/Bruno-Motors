import { View } from 'react-native';

import { Text } from '@/components/common/Text';

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  tone?: 'default' | 'gold' | 'success' | 'danger';
}) {
  const accent = {
    default: 'bg-navy/5 text-navy',
    gold: 'bg-gold/15 text-gold-dark',
    success: 'bg-success/10 text-success',
    danger: 'bg-danger/10 text-danger',
  }[tone];

  return (
    <View className="flex-1 gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
      <View className="flex-row items-start justify-between gap-3">
        <Text variant="small" tone="muted" className="flex-1 font-medium">
          {label}
        </Text>
        {icon ? <View className={`rounded-lg p-2 ${accent}`}>{icon}</View> : null}
      </View>
      <Text variant="h2" className="text-[28px]">
        {value}
      </Text>
      {hint ? (
        <Text variant="caption" tone="soft">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

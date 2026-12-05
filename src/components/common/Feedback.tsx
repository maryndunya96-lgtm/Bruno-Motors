import { AlertCircle, CheckCircle2, Info } from 'lucide-react-native';
import { ActivityIndicator, View } from 'react-native';

import { Text } from '@/components/common/Text';

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <View className="items-center justify-center gap-3 py-16">
      <ActivityIndicator size="large" color="#D6A64F" />
      <Text variant="small" tone="muted">
        {label}
      </Text>
    </View>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  action,
}: {
  title?: string;
  message?: string;
  action?: React.ReactNode;
}) {
  return (
    <View className="items-center justify-center gap-3 rounded-2xl border border-danger/20 bg-danger/5 px-6 py-12">
      <AlertCircle size={28} color="#DC2626" />
      <Text variant="h4" className="text-center">
        {title}
      </Text>
      {message ? (
        <Text variant="small" tone="muted" className="max-w-md text-center">
          {message}
        </Text>
      ) : null}
      {action}
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <View className="items-center justify-center gap-3 rounded-2xl border border-dashed border-black/10 bg-mist/60 px-6 py-14">
      {icon ? <View className="opacity-60">{icon}</View> : null}
      <Text variant="h4" className="text-center">
        {title}
      </Text>
      {description ? (
        <Text variant="small" tone="muted" className="max-w-md text-center">
          {description}
        </Text>
      ) : null}
      {action}
    </View>
  );
}

export function Notice({
  tone = 'info',
  title,
  message,
  action,
}: {
  tone?: 'info' | 'success' | 'error' | 'warning';
  title?: string;
  message: string;
  action?: React.ReactNode;
}) {
  const config = {
    info: { box: 'border-navy/15 bg-navy/[0.04]', color: '#101820', Icon: Info },
    success: { box: 'border-success/25 bg-success/[0.07]', color: '#16A34A', Icon: CheckCircle2 },
    error: { box: 'border-danger/25 bg-danger/[0.07]', color: '#DC2626', Icon: AlertCircle },
    warning: { box: 'border-gold/40 bg-gold/10', color: '#B88A35', Icon: AlertCircle },
  }[tone];

  return (
    <View className={`flex-row items-start gap-3 rounded-xl border px-4 py-3 ${config.box}`}>
      <config.Icon size={18} color={config.color} style={{ marginTop: 2 }} />
      <View className="flex-1 gap-0.5">
        {title ? <Text variant="small" className="font-semibold">{title}</Text> : null}
        <Text variant="small" tone="muted">
          {message}
        </Text>
        {action}
      </View>
    </View>
  );
}

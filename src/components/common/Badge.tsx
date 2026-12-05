import { View } from 'react-native';

import { Text } from '@/components/common/Text';

type Tone = 'gold' | 'success' | 'danger' | 'navy' | 'muted';

const toneClasses: Record<Tone, { box: string; text: 'gold' | 'success' | 'danger' | 'navy' | 'muted' }> = {
  gold: { box: 'bg-gold/15 border-gold/30', text: 'gold' },
  success: { box: 'bg-success/10 border-success/25', text: 'success' },
  danger: { box: 'bg-danger/10 border-danger/25', text: 'danger' },
  navy: { box: 'bg-navy/10 border-navy/20', text: 'navy' },
  muted: { box: 'bg-ink/[0.06] border-ink/10', text: 'muted' },
};

export function Badge({
  label,
  tone = 'muted',
  className = '',
}: {
  label: string;
  tone?: Tone;
  className?: string;
}) {
  const styles = toneClasses[tone];
  return (
    <View className={`self-start rounded-full border px-2.5 py-1 ${styles.box} ${className}`}>
      <Text variant="caption" tone={styles.text} className="font-semibold" style={{ letterSpacing: 0.3 }}>
        {label}
      </Text>
    </View>
  );
}

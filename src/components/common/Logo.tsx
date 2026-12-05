import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/common/Text';

export function Logo({
  light = false,
  compact = false,
  onPress,
}: {
  light?: boolean;
  compact?: boolean;
  onPress?: () => void;
}) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Bruno Motor home"
      onPress={() => {
        if (onPress) onPress();
        else router.push('/');
      }}
      className="flex-row items-center gap-2.5"
    >
      <View className="h-10 w-10 items-center justify-center rounded-lg bg-gold">
        <Text className="font-display text-lg font-bold" tone="navy" style={{ letterSpacing: 0.5 }}>
          BM
        </Text>
      </View>
      <View>
        <Text
          className="font-display text-[19px] font-semibold"
          tone={light ? 'white' : 'navy'}
          style={{ letterSpacing: 1.5 }}
        >
          BRUNO MOTOR
        </Text>
        {!compact ? (
          <Text
            variant="caption"
            className="uppercase"
            tone={light ? 'white' : 'muted'}
            style={{ letterSpacing: 2.4, fontSize: 9, opacity: light ? 0.7 : 0.6 }}
          >
            Drive with confidence
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

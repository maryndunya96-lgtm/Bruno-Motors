import { Image } from 'expo-image';
import { View } from 'react-native';

import { Text } from '@/components/common/Text';
import { initials } from '@/lib/format';

export function Avatar({
  name,
  uri,
  size = 40,
}: {
  name: string | null | undefined;
  uri?: string | null;
  size?: number;
}) {
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
        contentFit="cover"
        transition={150}
      />
    );
  }
  return (
    <View
      className="items-center justify-center rounded-full bg-navy"
      style={{ width: size, height: size }}
    >
      <Text
        className="font-semibold text-white"
        style={{ fontSize: Math.max(11, size * 0.34) }}
      >
        {initials(name)}
      </Text>
    </View>
  );
}

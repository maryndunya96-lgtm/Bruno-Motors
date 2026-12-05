import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Text } from '@/components/common/Text';
import { DEFAULT_SERVICE_IMAGES } from '@/constants';
import type { VehicleImage } from '@/types';

export function VehicleGallery({
  images,
  title,
}: {
  images: VehicleImage[];
  title: string;
}) {
  const [active, setActive] = useState(0);
  const urls = images.length ? images.map((image) => image.url) : [DEFAULT_SERVICE_IMAGES[0]];
  const current = urls[Math.min(active, urls.length - 1)];

  return (
    <View className="gap-3">
      <View className="relative h-[260px] w-full overflow-hidden rounded-2xl bg-mist md:h-[420px]">
        <Image
          source={{ uri: current }}
          style={{ width: '100%', height: '100%' }}
          contentFit="cover"
          transition={250}
        />
        <View className="absolute bottom-3 right-3 rounded-full bg-navy/70 px-3 py-1">
          <Text variant="caption" tone="white">
            {active + 1} / {urls.length}
          </Text>
        </View>
      </View>

      {urls.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-2">
            {urls.map((url, index) => (
              <Pressable
                key={`${url}-${index}`}
                onPress={() => setActive(index)}
                className={`h-16 w-24 overflow-hidden rounded-lg border-2 ${
                  index === active ? 'border-gold' : 'border-transparent'
                }`}
                accessibilityLabel={`${title} photo ${index + 1}`}
              >
                <Image
                  source={{ uri: url }}
                  style={{ width: '100%', height: '100%' }}
                  contentFit="cover"
                />
              </Pressable>
            ))}
          </View>
        </ScrollView>
      ) : null}
    </View>
  );
}

import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { Container } from '@/components/common/Layout';
import { Text } from '@/components/common/Text';

export function PageHero({
  eyebrow,
  title,
  description,
  image,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  image?: string;
  children?: React.ReactNode;
}) {
  return (
    <View className="relative overflow-hidden bg-navy">
      {image ? (
        <Image
          source={{ uri: image }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
        />
      ) : null}
      <LinearGradient
        colors={['rgba(16,24,32,0.94)', 'rgba(16,24,32,0.78)', 'rgba(16,24,32,0.9)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Container className="py-14 md:py-20">
        <View className="max-w-3xl gap-3">
          {eyebrow ? (
            <View className="flex-row items-center gap-2">
              <View className="h-px w-7 bg-gold" />
              <Text variant="label" tone="gold">
                {eyebrow}
              </Text>
            </View>
          ) : null}
          <Text variant="h1" tone="white">
            {title}
          </Text>
          {description ? (
            <Text variant="bodyLg" className="max-w-2xl text-white/65">
              {description}
            </Text>
          ) : null}
          {children}
        </View>
      </Container>
    </View>
  );
}

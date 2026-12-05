import { Slot, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { ArrowLeft, ShieldCheck } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';

import { Logo } from '@/components/common/Logo';
import { Text } from '@/components/common/Text';
import { HERO_IMAGE } from '@/constants';
import { useBreakpoint } from '@/hooks/useBreakpoint';

export default function AuthLayout() {
  const router = useRouter();
  const { isDesktop } = useBreakpoint();

  return (
    <View className="flex-1 flex-row bg-white">
      {isDesktop ? (
        <View className="relative w-[44%] max-w-[620px] overflow-hidden bg-navy">
          <Image
            source={{ uri: HERO_IMAGE }}
            style={{ position: 'absolute', width: '100%', height: '100%' }}
            contentFit="cover"
          />
          <View className="absolute inset-0 bg-navy/80" />
          <View className="flex-1 justify-between p-10">
            <Logo light />
            <View className="gap-5">
              <Text variant="display" tone="white" className="max-w-md">
                Your journey. Our priority.
              </Text>
              <Text variant="bodyLg" className="max-w-md text-white/65">
                Hire a vehicle, buy with confidence or book a repair. One account for every Bruno
                Motor service.
              </Text>
              <View className="flex-row items-center gap-2">
                <ShieldCheck size={16} color="#D6A64F" />
                <Text variant="caption" className="text-white/55">
                  Secure authentication powered by Supabase
                </Text>
              </View>
            </View>
            <Text variant="caption" className="text-white/35">
              © {new Date().getFullYear()} Bruno Motor · Malawi
            </Text>
          </View>
        </View>
      ) : null}

      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 items-center justify-center px-5 py-10 md:px-10">
          <View className="w-full max-w-[440px] gap-6">
            <View className="flex-row items-center justify-between">
              <Pressable
                onPress={() => router.push('/')}
                className="flex-row items-center gap-1.5 py-2"
              >
                <ArrowLeft size={16} color="#6B7280" />
                <Text variant="caption" tone="muted">
                  Back to website
                </Text>
              </Pressable>
              {!isDesktop ? <Logo compact /> : null}
            </View>
            <Slot />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

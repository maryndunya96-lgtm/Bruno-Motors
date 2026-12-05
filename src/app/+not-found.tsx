import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Logo } from '@/components/common/Logo';
import { Text } from '@/components/common/Text';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <View className="flex-1 items-center justify-center gap-5 bg-mist px-6">
      <Logo />
      <Text variant="label" tone="gold">
        404
      </Text>
      <Text variant="h1" className="text-center">
        This road leads nowhere.
      </Text>
      <Text variant="body" tone="muted" className="max-w-md text-center">
        The page you are looking for has moved or does not exist. Let us get you back on track.
      </Text>
      <Button
        title="Back to home"
        icon={<ArrowLeft size={16} color="#101820" />}
        onPress={() => router.replace('/')}
      />
    </View>
  );
}

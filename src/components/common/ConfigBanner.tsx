import { usePathname } from 'expo-router';
import { Database } from 'lucide-react-native';
import { View } from 'react-native';

import { Text } from '@/components/common/Text';
import { useAuth } from '@/lib/auth';

export function ConfigBanner() {
  const { configured } = useAuth();
  const pathname = usePathname();
  if (configured || pathname === '/setup') return null;

  return (
    <View className="flex-row items-center justify-center gap-2 bg-navy px-4 py-2">
      <Database size={14} color="#D6A64F" />
      <Text variant="caption" tone="white">
        Supabase is not configured yet. Add your project keys to{' '}
        <Text variant="caption" tone="gold" className="font-semibold">
          .env.local
        </Text>{' '}
        and restart the app.
      </Text>
    </View>
  );
}

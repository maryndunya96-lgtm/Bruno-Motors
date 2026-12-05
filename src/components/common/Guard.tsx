import { useRouter } from 'expo-router';
import { Database, LogIn } from 'lucide-react-native';
import { View } from 'react-native';

import { Button } from '@/components/common/Button';
import { LoadingState } from '@/components/common/Feedback';
import { Logo } from '@/components/common/Logo';
import { Text } from '@/components/common/Text';

export function FullPageLoader({ label = 'Loading your account…' }: { label?: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Logo />
      <LoadingState label={label} />
    </View>
  );
}

export function NotConfiguredNotice() {
  return (
    <View className="flex-1 items-center justify-center bg-mist px-6">
      <View className="w-full max-w-lg items-center gap-4 rounded-2xl border border-black/[0.07] bg-white p-8">
        <View className="rounded-full bg-gold/15 p-3">
          <Database size={24} color="#B88A35" />
        </View>
        <Text variant="h3" className="text-center">
          Connect your Supabase project
        </Text>
        <Text variant="small" tone="muted" className="text-center">
          Bruno Motor needs a Supabase URL and anon key before accounts and data can load. Copy{' '}
          <Text variant="small" className="font-semibold">
            .env.example
          </Text>{' '}
          to{' '}
          <Text variant="small" className="font-semibold">
            .env.local
          </Text>
          , add your project credentials and restart the app.
        </Text>
        <Text variant="caption" tone="soft" className="text-center">
          Then apply the SQL migrations in supabase/migrations and run supabase/seed.sql.
        </Text>
      </View>
    </View>
  );
}

export function SignedOutNotice() {
  const router = useRouter();
  return (
    <View className="flex-1 items-center justify-center bg-mist px-6">
      <View className="w-full max-w-md items-center gap-4 rounded-2xl border border-black/[0.07] bg-white p-8">
        <Text variant="h3" className="text-center">
          Please sign in
        </Text>
        <Text variant="small" tone="muted" className="text-center">
          You need an account to view this area. Sign in or create a free customer account.
        </Text>
        <View className="w-full gap-2">
          <Button title="Sign in" href="/login" fullWidth icon={<LogIn size={16} color="#101820" />} />
          <Button title="Create account" variant="outline" href="/register" fullWidth />
        </View>
      </View>
    </View>
  );
}

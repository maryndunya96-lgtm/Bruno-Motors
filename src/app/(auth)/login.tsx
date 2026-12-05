import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowRight, Lock, Mail } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Feedback';
import { Input, PasswordInput } from '@/components/common/Input';
import { Text } from '@/components/common/Text';
import { useAuth } from '@/lib/auth';
import { loginSchema, type LoginInput } from '@/lib/validations';

export default function LoginScreen() {
  const router = useRouter();
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const { signIn } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { control, handleSubmit, formState } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    setServerError(null);
    const result = await signIn(values.email, values.password);
    setSubmitting(false);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    if (redirect) router.replace(redirect as never);
    else router.replace(result.role === 'admin' ? '/admin/dashboard' : '/dashboard');
  });

  return (
    <View className="gap-6">
      <View className="gap-2">
        <Text variant="label" tone="gold">
          Welcome back
        </Text>
        <Text variant="h1">Sign in to Bruno Motor</Text>
        <Text variant="body" tone="muted">
          Manage your rentals, purchase enquiries, repairs and payments in one place.
        </Text>
      </View>

      {serverError ? <Notice tone="error" message={serverError} /> : null}

      <View className="gap-4">
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <Input
              label="Email address"
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              leftIcon={<Mail size={16} color="#6B7280" />}
              required
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <PasswordInput
              label="Password"
              placeholder="Your password"
              autoComplete="password"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              leftIcon={<Lock size={16} color="#6B7280" />}
              required
            />
          )}
        />

        <View className="flex-row items-center justify-between">
          <Pressable onPress={() => router.push('/forgot-password')}>
            <Text variant="small" tone="gold" className="font-semibold">
              Forgot password?
            </Text>
          </Pressable>
          <Text variant="caption" tone="soft">
            Secure session
          </Text>
        </View>

        <Button
          title="Sign in"
          size="lg"
          fullWidth
          loading={submitting || formState.isSubmitting}
          onPress={() => void onSubmit()}
          iconRight={<ArrowRight size={17} color="#101820" />}
        />
      </View>

      <View className="flex-row items-center justify-center gap-1 border-t border-black/[0.06] pt-5">
        <Text variant="small" tone="muted">
          New to Bruno Motor?
        </Text>
        <Pressable onPress={() => router.push('/register')}>
          <Text variant="small" tone="gold" className="font-semibold">
            Create an account
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

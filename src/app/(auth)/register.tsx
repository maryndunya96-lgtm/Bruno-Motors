import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { ArrowRight, Lock, Mail, Phone, User } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Feedback';
import { Input, PasswordInput } from '@/components/common/Input';
import { Text } from '@/components/common/Text';
import { useAuth } from '@/lib/auth';
import { registerSchema, type RegisterInput } from '@/lib/validations';

export default function RegisterScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [needsConfirmation, setNeedsConfirmation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { control, handleSubmit, formState } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: '',
      email: '',
      phone: '',
      password: '',
      confirm_password: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    setServerError(null);
    const result = await signUp({
      full_name: values.full_name,
      email: values.email,
      phone: values.phone,
      password: values.password,
    });
    setSubmitting(false);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    if (result.needsConfirmation) {
      setNeedsConfirmation(true);
      return;
    }
    router.replace('/dashboard');
  });

  if (needsConfirmation) {
    return (
      <View className="gap-5">
        <Text variant="label" tone="gold">
          Almost there
        </Text>
        <Text variant="h1">Check your email</Text>
        <Notice
          tone="success"
          title="Account created"
          message="We sent you a confirmation link. Open it to activate your Bruno Motor account, then sign in."
        />
        <Button title="Go to sign in" href="/login" fullWidth />
      </View>
    );
  }

  return (
    <View className="gap-6">
      <View className="gap-2">
        <Text variant="label" tone="gold">
          Create account
        </Text>
        <Text variant="h1">Join Bruno Motor</Text>
        <Text variant="body" tone="muted">
          One customer account for vehicle hire, purchases and repair services.
        </Text>
      </View>

      {serverError ? <Notice tone="error" message={serverError} /> : null}

      <View className="gap-4">
        <Controller
          control={control}
          name="full_name"
          render={({ field, fieldState }) => (
            <Input
              label="Full name"
              placeholder="e.g. Benjamin Khoko"
              autoComplete="name"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              leftIcon={<User size={16} color="#6B7280" />}
              required
            />
          )}
        />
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
          name="phone"
          render={({ field, fieldState }) => (
            <Input
              label="Phone number"
              placeholder="+265 999 000 000"
              keyboardType="phone-pad"
              autoComplete="tel"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              leftIcon={<Phone size={16} color="#6B7280" />}
              required
            />
          )}
        />
        <View className="flex-row gap-3">
          <Controller
            control={control}
            name="password"
            render={({ field, fieldState }) => (
              <PasswordInput
                label="Password"
                placeholder="At least 8 characters"
                autoComplete="new-password"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                leftIcon={<Lock size={16} color="#6B7280" />}
                containerClassName="flex-1"
                required
              />
            )}
          />
          <Controller
            control={control}
            name="confirm_password"
            render={({ field, fieldState }) => (
              <PasswordInput
                label="Confirm password"
                placeholder="Repeat password"
                autoComplete="new-password"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                containerClassName="flex-1"
                required
              />
            )}
          />
        </View>

        <Text variant="caption" tone="soft">
          By creating an account you agree to provide accurate information. Customer accounts are
          created with customer access only.
        </Text>

        <Button
          title="Create account"
          size="lg"
          fullWidth
          loading={submitting || formState.isSubmitting}
          onPress={() => void onSubmit()}
          iconRight={<ArrowRight size={17} color="#101820" />}
        />
      </View>

      <View className="flex-row items-center justify-center gap-1 border-t border-black/[0.06] pt-5">
        <Text variant="small" tone="muted">
          Already have an account?
        </Text>
        <Pressable onPress={() => router.push('/login')}>
          <Text variant="small" tone="gold" className="font-semibold">
            Sign in
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

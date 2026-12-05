import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { ArrowLeft, Mail } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Feedback';
import { Input } from '@/components/common/Input';
import { Text } from '@/components/common/Text';
import { useAuth } from '@/lib/auth';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/lib/validations';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { resetPassword } = useAuth();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { control, handleSubmit } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    setError(null);
    const result = await resetPassword(values.email);
    setSubmitting(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSent(true);
  });

  return (
    <View className="gap-6">
      <Pressable onPress={() => router.back()} className="flex-row items-center gap-1.5">
        <ArrowLeft size={16} color="#6B7280" />
        <Text variant="caption" tone="muted">
          Back
        </Text>
      </Pressable>

      <View className="gap-2">
        <Text variant="label" tone="gold">
          Account recovery
        </Text>
        <Text variant="h1">Reset your password</Text>
        <Text variant="body" tone="muted">
          Enter the email address linked to your Bruno Motor account. We will send you a secure
          reset link.
        </Text>
      </View>

      {sent ? (
        <Notice
          tone="success"
          title="Reset link sent"
          message="If an account exists for that email, a password reset link is on its way. Check your inbox and spam folder."
        />
      ) : (
        <>
          {error ? <Notice tone="error" message={error} /> : null}
          <Controller
            control={control}
            name="email"
            render={({ field, fieldState }) => (
              <Input
                label="Email address"
                placeholder="you@example.com"
                autoCapitalize="none"
                keyboardType="email-address"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                leftIcon={<Mail size={16} color="#6B7280" />}
                required
              />
            )}
          />
          <Button
            title="Send reset link"
            size="lg"
            fullWidth
            loading={submitting}
            onPress={() => void onSubmit()}
          />
        </>
      )}

      <Button title="Back to sign in" variant="outline" href="/login" fullWidth />
    </View>
  );
}

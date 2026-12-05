import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Feedback';
import { PasswordInput } from '@/components/common/Input';
import { Text } from '@/components/common/Text';
import { useAuth } from '@/lib/auth';
import { resetPasswordSchema, type ResetPasswordInput } from '@/lib/validations';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { updatePassword, session, loading } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { control, handleSubmit } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirm_password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    setError(null);
    const result = await updatePassword(values.password);
    setSubmitting(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setDone(true);
    setTimeout(() => router.replace('/login'), 1800);
  });

  if (!loading && !session) {
    return (
      <View className="gap-5">
        <Text variant="h1">Reset link required</Text>
        <Notice
          tone="warning"
          message="Open the password reset link from your email to continue. If the link has expired, request a new one."
        />
        <Button title="Request a new link" href="/forgot-password" fullWidth />
        <Button title="Back to sign in" variant="outline" href="/login" fullWidth />
      </View>
    );
  }

  return (
    <View className="gap-6">
      <View className="gap-2">
        <Text variant="label" tone="gold">
          Secure your account
        </Text>
        <Text variant="h1">Choose a new password</Text>
        <Text variant="body" tone="muted">
          Use at least 8 characters. You will be asked to sign in again after changing it.
        </Text>
      </View>

      {done ? (
        <Notice
          tone="success"
          title="Password updated"
          message="Your password has been changed. Redirecting you to sign in…"
        />
      ) : (
        <>
          {error ? <Notice tone="error" message={error} /> : null}
          <Controller
            control={control}
            name="password"
            render={({ field, fieldState }) => (
              <PasswordInput
                label="New password"
                placeholder="At least 8 characters"
                autoComplete="new-password"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                leftIcon={<Lock size={16} color="#6B7280" />}
                required
              />
            )}
          />
          <Controller
            control={control}
            name="confirm_password"
            render={({ field, fieldState }) => (
              <PasswordInput
                label="Confirm new password"
                placeholder="Repeat new password"
                autoComplete="new-password"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                leftIcon={<Lock size={16} color="#6B7280" />}
                required
              />
            )}
          />
          <Button
            title="Update password"
            size="lg"
            fullWidth
            loading={submitting}
            onPress={() => void onSubmit()}
          />
        </>
      )}
    </View>
  );
}

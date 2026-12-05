import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, KeyRound, LogOut, Trash2, UserRound } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Feedback';
import { Divider, PageHeader } from '@/components/common/Layout';
import { Input } from '@/components/common/Input';
import { Text } from '@/components/common/Text';
import { useAuth } from '@/lib/auth';
import { confirmAction } from '@/lib/confirm';
import { formatDate } from '@/lib/format';
import { pickImages } from '@/lib/images';
import { profileSchema, type ProfileInput } from '@/lib/validations';
import { removeAvatar, uploadAvatar } from '@/services/profileService';

export default function ProfileScreen() {
  const { profile, signOut, updateProfile, resetPassword, refreshProfile } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const { control, handleSubmit, reset, formState } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: profile?.full_name ?? '',
      phone: profile?.phone ?? '',
    },
  });

  useEffect(() => {
    if (profile) {
      reset({ full_name: profile.full_name ?? '', phone: profile.phone ?? '' });
    }
  }, [profile, reset]);

  const save = handleSubmit(async (values) => {
    setError(null);
    setSuccess(null);
    const result = await updateProfile(values);
    if (result.error) {
      setError(result.error);
      return;
    }
    setSuccess('Your profile has been updated.');
  });

  const changeAvatar = async () => {
    if (!profile?.id) return;
    setError(null);
    setSuccess(null);
    setAvatarBusy(true);
    try {
      const [asset] = await pickImages(1);
      if (!asset) return;
      await uploadAvatar(profile.id, asset);
      await refreshProfile();
      setSuccess('Your profile photo has been updated.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not update your photo.');
    } finally {
      setAvatarBusy(false);
    }
  };

  const clearAvatar = async () => {
    if (!profile?.id || !profile.avatar_url) return;
    const confirmed = await confirmAction(
      'Remove photo',
      'Remove your profile photo? Your initials will be shown instead.',
      'Remove photo'
    );
    if (!confirmed) return;
    setAvatarBusy(true);
    setError(null);
    try {
      await removeAvatar(profile.id, profile.avatar_url);
      await refreshProfile();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not remove your photo.');
    } finally {
      setAvatarBusy(false);
    }
  };

  const sendReset = async () => {
    if (!profile?.email) return;
    setResetBusy(true);
    setError(null);
    const result = await resetPassword(profile.email);
    setResetBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setResetSent(true);
  };

  const logout = async () => {
    const confirmed = await confirmAction('Sign out', 'Are you sure you want to sign out?', 'Sign out');
    if (confirmed) await signOut();
  };

  return (
    <View className="gap-6">
      <PageHeader
        title="My profile"
        subtitle="Manage your contact details, photo and account security."
      />

      {error ? <Notice tone="error" message={error} /> : null}
      {success ? <Notice tone="success" message={success} /> : null}

      <View className="flex-col gap-6 xl:flex-row">
        <View className="flex-1 gap-6">
          <View className="gap-5 rounded-2xl border border-black/[0.07] bg-white p-5 md:p-6">
            <View className="flex-row items-center gap-4">
              <Avatar name={profile?.full_name} uri={profile?.avatar_url} size={72} />
              <View className="flex-1 gap-1">
                <Text variant="h4">{profile?.full_name || 'Bruno Motor customer'}</Text>
                <Text variant="caption" tone="muted" className="capitalize">
                  {profile?.role ?? 'customer'} account · Joined{' '}
                  {formatDate(profile?.created_at)}
                </Text>
                <View className="mt-1 flex-row flex-wrap gap-2">
                  <Button
                    title={profile?.avatar_url ? 'Change photo' : 'Upload photo'}
                    variant="outline"
                    size="sm"
                    loading={avatarBusy}
                    onPress={() => void changeAvatar()}
                    icon={<Camera size={14} color="#20252B" />}
                  />
                  {profile?.avatar_url ? (
                    <Button
                      title="Remove"
                      variant="ghost"
                      size="sm"
                      onPress={() => void clearAvatar()}
                      icon={<Trash2 size={14} color="#DC2626" />}
                    />
                  ) : null}
                </View>
              </View>
            </View>

            <Divider />

            <View className="gap-4">
              <Controller
                control={control}
                name="full_name"
                render={({ field, fieldState }) => (
                  <Input
                    label="Full name"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.error?.message}
                    leftIcon={<UserRound size={16} color="#6B7280" />}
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
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.error?.message}
                    keyboardType="phone-pad"
                    required
                  />
                )}
              />
              <Input label="Email address" value={profile?.email ?? ''} editable={false} hint="Contact support to change the email on your account." />
              <Button
                title="Save changes"
                loading={formState.isSubmitting}
                onPress={() => void save()}
              />
            </View>
          </View>
        </View>

        <View className="w-full gap-6 xl:w-[380px]">
          <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
            <View className="flex-row items-center gap-2">
              <KeyRound size={17} color="#B88A35" />
              <Text variant="h4">Password & security</Text>
            </View>
            <Text variant="small" tone="muted">
              We will email a secure link to {profile?.email ?? 'your email address'} so you can
              choose a new password.
            </Text>
            {resetSent ? (
              <Notice tone="success" message="Password reset link sent. Check your inbox and spam folder." />
            ) : null}
            <Button
              title="Send password reset link"
              variant="outline"
              loading={resetBusy}
              onPress={() => void sendReset()}
            />
          </View>

          <View className="gap-3 rounded-2xl border border-danger/20 bg-danger/[0.03] p-5">
            <Text variant="h4">Sign out</Text>
            <Text variant="small" tone="muted">
              Signing out will end this session on this device. Your bookings and requests remain
              safe.
            </Text>
            <Button
              title="Sign out"
              variant="outline"
              onPress={() => void logout()}
              icon={<LogOut size={15} color="#DC2626" />}
              className="border-danger/30"
            />
          </View>
        </View>
      </View>
    </View>
  );
}

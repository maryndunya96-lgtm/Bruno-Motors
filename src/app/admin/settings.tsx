import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { Check, ImagePlus, Settings, Trash2 } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Feedback';
import { Input } from '@/components/common/Input';
import { PageHeader } from '@/components/common/Layout';
import { Text } from '@/components/common/Text';
import { TextArea } from '@/components/common/TextArea';
import { useAsync } from '@/hooks/useAsync';
import { confirmAction } from '@/lib/confirm';
import { pickImages } from '@/lib/images';
import { useSettings } from '@/lib/settings';
import { getPublicUrl, removeObject, uploadImage } from '@/lib/storage';
import { companySettingsSchema, type CompanySettingsInput } from '@/lib/validations';
import { listServices, updateServicePricing } from '@/services/repairService';
import { updateCompanySettings, updateLogo } from '@/services/settingsService';
import type { Service } from '@/types';

export default function AdminSettingsScreen() {
  const { settings, refresh: refreshSettings } = useSettings();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [logoBusy, setLogoBusy] = useState(false);

  const { control, handleSubmit, reset, formState } = useForm<CompanySettingsInput>({
    resolver: zodResolver(companySettingsSchema),
    defaultValues: {
      company_name: settings.company_name,
      tagline: settings.tagline ?? '',
      phone: settings.phone ?? '',
      whatsapp: settings.whatsapp ?? '',
      email: settings.email ?? '',
      address: settings.address ?? '',
      bank_details: settings.bank_details ?? '',
      airtel_money: settings.airtel_money ?? '',
      tnm_mpamba: settings.tnm_mpamba ?? '',
      currency: settings.currency,
    },
  });

  useEffect(() => {
    reset({
      company_name: settings.company_name,
      tagline: settings.tagline ?? '',
      phone: settings.phone ?? '',
      whatsapp: settings.whatsapp ?? '',
      email: settings.email ?? '',
      address: settings.address ?? '',
      bank_details: settings.bank_details ?? '',
      airtel_money: settings.airtel_money ?? '',
      tnm_mpamba: settings.tnm_mpamba ?? '',
      currency: settings.currency,
    });
  }, [settings, reset]);

  const { data: services, loading: servicesLoading, refresh: refreshServices } = useAsync(
    () => listServices(true),
    []
  );

  const save = handleSubmit(async (values) => {
    setError(null);
    setSuccess(null);
    try {
      await updateCompanySettings(values);
      await refreshSettings();
      setSuccess('Company settings saved.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Settings could not be saved.');
    }
  });

  const uploadLogo = async () => {
    setLogoBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const [asset] = await pickImages(1);
      if (!asset) return;
      const path = `branding/logo-${Date.now()}.jpg`;
      await uploadImage('vehicle-images', path, asset);
      await updateLogo(getPublicUrl('vehicle-images', path));
      await refreshSettings();
      setSuccess('Company logo updated.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The logo could not be uploaded.');
    } finally {
      setLogoBusy(false);
    }
  };

  const removeLogo = async () => {
    if (!settings.logo_url) return;
    const confirmed = await confirmAction('Remove logo', 'Remove the company logo?', 'Remove logo');
    if (!confirmed) return;
    setLogoBusy(true);
    try {
      const marker = '/vehicle-images/';
      const index = settings.logo_url.indexOf(marker);
      if (index >= 0) {
        const path = settings.logo_url.slice(index + marker.length).split('?')[0];
        await removeObject('vehicle-images', decodeURIComponent(path));
      }
      await updateLogo(null);
      await refreshSettings();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The logo could not be removed.');
    } finally {
      setLogoBusy(false);
    }
  };

  return (
    <View className="gap-5">
      <PageHeader
        title="Settings"
        subtitle="Company profile, contact details, payment instructions and workshop pricing."
      />

      {error ? <Notice tone="error" message={error} /> : null}
      {success ? <Notice tone="success" message={success} /> : null}

      <View className="flex-col gap-5 xl:flex-row">
        <View className="flex-1 gap-5">
          <View className="gap-4 rounded-2xl border border-black/[0.07] bg-white p-5 md:p-6">
            <Text variant="h4">Company details</Text>
            <View className="flex-col gap-3 md:flex-row">
              <Controller
                control={control}
                name="company_name"
                render={({ field, fieldState }) => (
                  <Input
                    label="Company name"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.error?.message}
                    containerClassName="flex-1"
                    required
                  />
                )}
              />
              <Controller
                control={control}
                name="tagline"
                render={({ field, fieldState }) => (
                  <Input
                    label="Tagline"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.error?.message}
                    containerClassName="flex-1"
                  />
                )}
              />
            </View>

            <View className="flex-col gap-3 md:flex-row">
              <Controller
                control={control}
                name="phone"
                render={({ field, fieldState }) => (
                  <Input
                    label="Phone"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.error?.message}
                    containerClassName="flex-1"
                  />
                )}
              />
              <Controller
                control={control}
                name="whatsapp"
                render={({ field, fieldState }) => (
                  <Input
                    label="WhatsApp"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.error?.message}
                    containerClassName="flex-1"
                  />
                )}
              />
            </View>

            <View className="flex-col gap-3 md:flex-row">
              <Controller
                control={control}
                name="email"
                render={({ field, fieldState }) => (
                  <Input
                    label="Email"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.error?.message}
                    containerClassName="flex-1"
                    keyboardType="email-address"
                  />
                )}
              />
              <Controller
                control={control}
                name="currency"
                render={({ field, fieldState }) => (
                  <Input
                    label="Currency code"
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={fieldState.error?.message}
                    containerClassName="md:w-[160px]"
                    autoCapitalize="characters"
                    required
                  />
                )}
              />
            </View>

            <Controller
              control={control}
              name="address"
              render={({ field, fieldState }) => (
                <Input
                  label="Address"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={fieldState.error?.message}
                />
              )}
            />

            <Text variant="h4" className="pt-2">
              Payment instructions
            </Text>
            <Controller
              control={control}
              name="bank_details"
              render={({ field, fieldState }) => (
                <TextArea
                  label="Bank transfer details"
                  value={field.value}
                  onChangeText={field.onChange}
                  error={fieldState.error?.message}
                  hint="Shown to customers when they choose bank transfer."
                />
              )}
            />
            <View className="flex-col gap-3 md:flex-row">
              <Controller
                control={control}
                name="airtel_money"
                render={({ field, fieldState }) => (
                  <TextArea
                    label="Airtel Money"
                    value={field.value}
                    onChangeText={field.onChange}
                    error={fieldState.error?.message}
                    containerClassName="flex-1"
                  />
                )}
              />
              <Controller
                control={control}
                name="tnm_mpamba"
                render={({ field, fieldState }) => (
                  <TextArea
                    label="TNM Mpamba"
                    value={field.value}
                    onChangeText={field.onChange}
                    error={fieldState.error?.message}
                    containerClassName="flex-1"
                  />
                )}
              />
            </View>

            <Button title="Save settings" loading={formState.isSubmitting} onPress={() => void save()} />
          </View>

          <View className="gap-4 rounded-2xl border border-black/[0.07] bg-white p-5 md:p-6">
            <View className="flex-row items-center gap-2">
              <Settings size={17} color="#B88A35" />
              <Text variant="h4">Service pricing</Text>
            </View>
            <Text variant="small" tone="muted">
              Update the starting price shown to customers and control which services accept new
              requests.
            </Text>

            {servicesLoading ? (
              <Text variant="small" tone="muted">
                Loading services…
              </Text>
            ) : !services || services.length === 0 ? (
              <Text variant="small" tone="muted">
                No services found. Run the seed script to add workshop services.
              </Text>
            ) : (
              <View className="gap-3">
                {services.map((service) => (
                  <ServicePricingRow
                    key={service.id}
                    service={service}
                    onSaved={() => void refreshServices()}
                  />
                ))}
              </View>
            )}
          </View>
        </View>

        <View className="w-full gap-5 xl:w-[360px]">
          <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
            <View className="flex-row items-center gap-2">
              <ImagePlus size={17} color="#B88A35" />
              <Text variant="h4">Company logo</Text>
            </View>
            {settings.logo_url ? (
              <View className="h-32 w-full overflow-hidden rounded-xl border border-black/10 bg-mist">
                <Image
                  source={{ uri: settings.logo_url }}
                  style={{ width: '100%', height: '100%' }}
                  contentFit="contain"
                />
              </View>
            ) : (
              <View className="h-32 w-full items-center justify-center rounded-xl border border-dashed border-black/15 bg-mist">
                <Text variant="caption" tone="soft">
                  No logo uploaded
                </Text>
              </View>
            )}
            <Button
              title={settings.logo_url ? 'Change logo' : 'Upload logo'}
              variant="outline"
              loading={logoBusy}
              onPress={() => void uploadLogo()}
            />
            {settings.logo_url ? (
              <Button
                title="Remove logo"
                variant="ghost"
                onPress={() => void removeLogo()}
                icon={<Trash2 size={14} color="#DC2626" />}
              />
            ) : null}
          </View>

          <View className="gap-3 rounded-2xl bg-navy p-5">
            <Text variant="small" tone="white" className="font-semibold">
              Public contact details
            </Text>
            <Text variant="caption" className="text-white/55">
              Phone, WhatsApp and email appear in the website header, footer, contact page and
              WhatsApp buttons. Keep them accurate.
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function ServicePricingRow({ service, onSaved }: { service: Service; onSaved: () => void }) {
  const [price, setPrice] = useState(
    service.base_price_from ? String(service.base_price_from) : ''
  );
  const [active, setActive] = useState(service.is_active);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await updateServicePricing(
        service.id,
        price.trim() === '' ? null : Number(price.replace(/[^\d.]/g, '')),
        active
      );
      onSaved();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not update this service.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="gap-2 rounded-xl border border-black/[0.06] bg-mist/40 p-3">
      <View className="flex-row flex-wrap items-center gap-3">
        <View className="min-w-[160px] flex-1">
          <Text variant="small" className="font-semibold">
            {service.name}
          </Text>
          <Text variant="caption" tone="soft">
            {service.estimated_duration ?? 'Duration on request'}
          </Text>
        </View>
        <Input
          value={price}
          onChangeText={setPrice}
          placeholder="Starting price"
          keyboardType="numeric"
          containerClassName="w-[150px]"
        />
        <Pressable
          onPress={() => setActive((current) => !current)}
          className={`flex-row items-center gap-1.5 rounded-lg border px-3 py-2 ${
            active ? 'border-success/30 bg-success/10' : 'border-black/10 bg-white'
          }`}
        >
          {active ? <Check size={13} color="#16A34A" /> : null}
          <Text variant="caption" tone={active ? 'success' : 'muted'} className="font-semibold">
            {active ? 'Active' : 'Inactive'}
          </Text>
        </Pressable>
        <Button title="Save" size="sm" loading={saving} onPress={() => void save()} />
      </View>
      {error ? (
        <Text variant="caption" tone="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

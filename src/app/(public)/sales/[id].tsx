import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Check, MapPin, ShieldCheck } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { Input } from '@/components/common/Input';
import { Container } from '@/components/common/Layout';
import { Text } from '@/components/common/Text';
import { TextArea } from '@/components/common/TextArea';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { SpecGrid } from '@/components/vehicles/SpecGrid';
import { VehicleGallery } from '@/components/vehicles/VehicleGallery';
import { useAsync } from '@/hooks/useAsync';
import { useAuth } from '@/lib/auth';
import { formatCurrency, formatNumber } from '@/lib/format';
import { useSettings } from '@/lib/settings';
import { salesEnquirySchema, type SalesEnquiryInput } from '@/lib/validations';
import { vehicleEnquiryMessage } from '@/lib/whatsapp';
import { createSalesEnquiry } from '@/services/salesService';
import { getPublicVehicle } from '@/services/vehicleService';
import type { VehicleWithImages } from '@/types';

export default function SaleDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { data: vehicle, loading, error, refresh } = useAsync(
    () => (id ? getPublicVehicle(id) : Promise.resolve(null)),
    [id]
  );

  if (loading) {
    return (
      <Container className="py-16">
        <LoadingState label="Loading vehicle details…" />
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-16">
        <ErrorState message={error} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
      </Container>
    );
  }

  if (!vehicle) {
    return (
      <Container className="py-16">
        <EmptyState
          title="Vehicle not available"
          description="This vehicle may have been sold or removed from the showroom."
          action={<Button title="Browse vehicles for sale" href="/sales" />}
        />
      </Container>
    );
  }

  return (
    <Container className="py-8 md:py-10">
      <Pressable onPress={() => router.push('/sales')} className="mb-5 flex-row items-center gap-1.5">
        <ArrowLeft size={15} color="#6B7280" />
        <Text variant="caption" tone="muted">
          Back to showroom
        </Text>
      </Pressable>

      <View className="flex-col gap-8 lg:flex-row">
        <View className="flex-1 gap-6">
          <VehicleGallery images={vehicle.images} title={`${vehicle.make} ${vehicle.model}`} />

          <View className="gap-3">
            <View className="flex-row flex-wrap items-center gap-2">
              <Badge label="For sale" tone="gold" />
              {vehicle.listing_status === 'reserved' ? <Badge label="Reserved" tone="navy" /> : null}
              {vehicle.is_featured ? <Badge label="Featured" tone="success" /> : null}
            </View>
            <Text variant="h1">
              {vehicle.make} {vehicle.model}
            </Text>
            <View className="flex-row flex-wrap items-center gap-4">
              <Text variant="h3" tone="navy">
                {formatCurrency(vehicle.sale_price)}
              </Text>
              <Text variant="small" tone="muted">
                {vehicle.year} · {formatNumber(vehicle.mileage)} km
              </Text>
            </View>
          </View>

          <SpecGrid vehicle={vehicle} />

          {vehicle.description ? (
            <View className="gap-2">
              <Text variant="h4">Vehicle description</Text>
              <Text variant="body" tone="muted">
                {vehicle.description}
              </Text>
            </View>
          ) : null}

          {vehicle.features.length ? (
            <View className="gap-3">
              <Text variant="h4">Features</Text>
              <View className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {vehicle.features.map((feature) => (
                  <View key={feature} className="flex-row items-center gap-2">
                    <Check size={15} color="#16A34A" />
                    <Text variant="small" tone="muted">
                      {feature}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          <View className="flex-row flex-wrap gap-4 rounded-xl border border-black/[0.06] bg-mist/70 p-4">
            <View className="flex-row items-center gap-2">
              <ShieldCheck size={15} color="#B88A35" />
              <Text variant="caption" tone="muted">
                Viewing by appointment
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              <MapPin size={15} color="#B88A35" />
              <Text variant="caption" tone="muted">
                Inspect the vehicle before purchase
              </Text>
            </View>
          </View>

          <WhatsAppButton
            message={vehicleEnquiryMessage(vehicle, 'sale')}
            label="Ask about this vehicle on WhatsApp"
          />
        </View>

        <View className="w-full lg:w-[390px]">
          <EnquiryPanel vehicle={vehicle} />
        </View>
      </View>
    </Container>
  );
}

function EnquiryPanel({ vehicle }: { vehicle: VehicleWithImages }) {
  const router = useRouter();
  const { session, profile } = useAuth();
  const { settings } = useSettings();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  const { control, handleSubmit, setValue, formState } = useForm<SalesEnquiryInput>({
    resolver: zodResolver(salesEnquirySchema),
    defaultValues: { message: '', contact_phone: '', offered_price: '' },
  });

  useEffect(() => {
    if (profile?.phone) setValue('contact_phone', profile.phone);
  }, [profile?.phone, setValue]);

  const onSubmit = handleSubmit(async (values) => {
    if (!session?.user) {
      router.push(`/login?redirect=${encodeURIComponent(`/sales/${vehicle.id}`)}` as never);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const enquiry = await createSalesEnquiry(
        {
          vehicleId: vehicle.id,
          message: values.message,
          contactPhone: values.contact_phone,
          offeredPrice:
            typeof values.offered_price === 'number' ? values.offered_price : null,
        },
        session.user.id
      );
      setReference(enquiry.reference);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Your enquiry could not be submitted.');
    } finally {
      setSubmitting(false);
    }
  });

  if (reference) {
    return (
      <View className="gap-4 rounded-2xl border border-success/25 bg-white p-5">
        <Notice
          tone="success"
          title="Enquiry received"
          message={`Reference ${reference}. Our sales team will contact you to arrange a viewing. You can track it in My enquiries.`}
        />
        <Button title="View my enquiries" href="/enquiries" fullWidth />
        <Button title="Browse more vehicles" variant="outline" href="/sales" fullWidth />
        <WhatsAppButton message={vehicleEnquiryMessage(vehicle, 'sale')} label="Chat with sales" />
      </View>
    );
  }

  return (
    <View className="gap-4 rounded-2xl border border-black/[0.07] bg-white p-5">
      <View className="gap-1">
        <Text variant="label" tone="gold">
          Make an enquiry
        </Text>
        <Text variant="h3">{formatCurrency(vehicle.sale_price)}</Text>
        <Text variant="caption" tone="soft">
          No payment is taken online. Our team will confirm the price and viewing details.
        </Text>
      </View>

      {vehicle.listing_status === 'reserved' ? (
        <Notice
          tone="warning"
          title="This vehicle is reserved"
          message="A sale is being finalised. You can still enquire and we will contact you if it becomes available."
        />
      ) : null}

      {!session ? (
        <Notice
          tone="info"
          title="Sign in to enquire"
          message="A customer account lets you track this enquiry and any future purchases."
          action={
            <View className="mt-2 gap-2">
              <Button
                title="Sign in"
                size="sm"
                href={`/login?redirect=${encodeURIComponent(`/sales/${vehicle.id}`)}`}
              />
              <Button title="Create account" size="sm" variant="outline" href="/register" />
            </View>
          }
        />
      ) : null}

      {error ? <Notice tone="error" message={error} /> : null}

      <View className={session ? 'gap-4' : 'gap-4 opacity-50'}>
        <Controller
          control={control}
          name="contact_phone"
          render={({ field, fieldState }) => (
            <Input
              label="Contact phone"
              placeholder="+265 999 000 000"
              keyboardType="phone-pad"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              required
            />
          )}
        />
        <Controller
          control={control}
          name="offered_price"
          render={({ field, fieldState }) => (
            <Input
              label="Your offer (optional)"
              placeholder="e.g. 20500000"
              keyboardType="numeric"
              value={field.value === undefined || field.value === '' ? '' : String(field.value)}
              onChangeText={(text) => field.onChange(text === '' ? '' : Number(text))}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              hint="Leave blank to enquire at the listed price."
            />
          )}
        />
        <Controller
          control={control}
          name="message"
          render={({ field, fieldState }) => (
            <TextArea
              label="Message"
              placeholder="Tell us when you would like to view the vehicle and any questions you have."
              value={field.value}
              onChangeText={field.onChange}
              error={fieldState.error?.message}
              required
            />
          )}
        />

        <Button
          title={session ? 'Submit enquiry' : 'Sign in to enquire'}
          size="lg"
          fullWidth
          loading={submitting || formState.isSubmitting}
          disabled={!session}
          onPress={() => void onSubmit()}
        />
        <Text variant="caption" tone="soft" className="text-center">
          Enquiries are not a reservation. A vehicle is only marked reserved once our team confirms.
        </Text>
      </View>

      {settings.whatsapp ? (
        <WhatsAppButton message={vehicleEnquiryMessage(vehicle, 'sale')} label="Chat with sales" />
      ) : null}
    </View>
  );
}

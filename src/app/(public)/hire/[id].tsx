import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Check, Clock, MapPin, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { Container } from '@/components/common/Layout';
import { Select } from '@/components/common/Select';
import { Text } from '@/components/common/Text';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { DateField } from '@/components/common/DateField';
import { TextArea } from '@/components/common/TextArea';
import { VehicleGallery } from '@/components/vehicles/VehicleGallery';
import { SpecGrid } from '@/components/vehicles/SpecGrid';
import { PICKUP_LOCATIONS } from '@/constants';
import { useAsync } from '@/hooks/useAsync';
import { useAuth } from '@/lib/auth';
import {
  addDaysISO,
  daysBetween,
  formatCurrency,
  formatDate,
  todayISO,
} from '@/lib/format';
import { useSettings } from '@/lib/settings';
import { rentalBookingSchema, type RentalBookingInput } from '@/lib/validations';
import { vehicleEnquiryMessage } from '@/lib/whatsapp';
import { createRentalBooking, getMyRental } from '@/services/rentalService';
import { getPublicVehicle } from '@/services/vehicleService';
import type { VehicleWithImages } from '@/types';

export default function HireDetailScreen() {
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
          description="This vehicle may have been booked, sold or removed from the hire fleet."
          action={<Button title="Browse hire fleet" href="/hire" />}
        />
      </Container>
    );
  }

  return (
    <Container className="py-8 md:py-10">
      <Pressable onPress={() => router.push('/hire')} className="mb-5 flex-row items-center gap-1.5">
        <ArrowLeft size={15} color="#6B7280" />
        <Text variant="caption" tone="muted">
          Back to hire fleet
        </Text>
      </Pressable>

      <View className="flex-col gap-8 lg:flex-row">
        <View className="flex-1 gap-6">
          <VehicleGallery images={vehicle.images} title={`${vehicle.make} ${vehicle.model}`} />

          <View className="gap-3">
            <View className="flex-row flex-wrap items-center gap-2">
              <Badge label="For hire" tone="gold" />
              <Badge
                label={vehicle.is_available ? 'Available' : 'Unavailable'}
                tone={vehicle.is_available ? 'success' : 'danger'}
              />
              {vehicle.is_featured ? <Badge label="Featured" tone="navy" /> : null}
            </View>
            <Text variant="h1">
              {vehicle.make} {vehicle.model}
            </Text>
            <View className="flex-row flex-wrap items-center gap-4">
              <Text variant="h3" tone="navy">
                {formatCurrency(vehicle.daily_rate)}
                <Text variant="small" tone="muted">
                  {' '}
                  / day
                </Text>
              </Text>
              <View className="flex-row items-center gap-1.5">
                <MapPin size={14} color="#6B7280" />
                <Text variant="caption" tone="muted">
                  Pickup across Lilongwe, Blantyre & Mzuzu
                </Text>
              </View>
            </View>
          </View>

          <SpecGrid vehicle={vehicle} />

          {vehicle.description ? (
            <View className="gap-2">
              <Text variant="h4">About this vehicle</Text>
              <Text variant="body" tone="muted">
                {vehicle.description}
              </Text>
            </View>
          ) : null}

          {vehicle.features.length ? (
            <View className="gap-3">
              <Text variant="h4">Included features</Text>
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
            <Info icon={<ShieldCheck size={15} color="#B88A35" />} text="Inspected and serviced before every hire" />
            <Info icon={<Clock size={15} color="#B88A35" />} text="Flexible daily and weekly arrangements" />
            <Info icon={<MapPin size={15} color="#B88A35" />} text="Airport and city pickup available" />
          </View>

          <WhatsAppButton
            message={vehicleEnquiryMessage(vehicle, 'hire')}
            label="Ask about this vehicle on WhatsApp"
            variant="outline"
          />
        </View>

        <View className="w-full lg:w-[390px]">
          <BookingPanel vehicle={vehicle} />
        </View>
      </View>
    </Container>
  );
}

function Info({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <View className="flex-row items-center gap-2">
      {icon}
      <Text variant="caption" tone="muted">
        {text}
      </Text>
    </View>
  );
}

function BookingPanel({ vehicle }: { vehicle: VehicleWithImages }) {
  const router = useRouter();
  const { session } = useAuth();
  const { settings } = useSettings();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successRef, setSuccessRef] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const { control, handleSubmit, watch, formState } = useForm<RentalBookingInput>({
    resolver: zodResolver(rentalBookingSchema),
    defaultValues: {
      pickup_date: addDaysISO(todayISO(), 1),
      return_date: addDaysISO(todayISO(), 4),
      pickup_location: '',
      return_location: '',
      customer_notes: '',
    },
  });

  const pickup = watch('pickup_date');
  const ret = watch('return_date');
  const days = pickup && ret ? Math.max(0, daysBetween(pickup, ret)) : 0;
  const total = days * Number(vehicle.daily_rate ?? 0);
  const available = vehicle.is_available && vehicle.listing_status !== 'reserved';

  const onSubmit = handleSubmit(async (values) => {
    if (!session?.user) {
      router.push(`/login?redirect=${encodeURIComponent(`/hire/${vehicle.id}`)}` as never);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const bookingId = await createRentalBooking({
        vehicleId: vehicle.id,
        pickupDate: values.pickup_date,
        returnDate: values.return_date,
        pickupLocation: values.pickup_location,
        returnLocation: values.return_location,
        notes: values.customer_notes || undefined,
      });
      const booking = await getMyRental(bookingId, session.user.id);
      setSuccessId(bookingId);
      setSuccessRef(booking?.booking_ref ?? 'BM-R');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Your booking could not be submitted.');
    } finally {
      setSubmitting(false);
    }
  });

  if (successRef) {
    return (
      <View className="gap-4 rounded-2xl border border-success/25 bg-white p-5">
        <Notice
          tone="success"
          title="Booking request received"
          message={`Reference ${successRef}. Our team will review availability and confirm your booking shortly. You can track it in My rentals.`}
        />
        <Button title="View my rentals" href="/rentals" fullWidth />
        {successId ? (
          <Button title="Book another vehicle" variant="outline" href="/hire" fullWidth />
        ) : null}
        <WhatsAppButton message={vehicleEnquiryMessage(vehicle, 'hire')} label="Follow up on WhatsApp" />
      </View>
    );
  }

  return (
    <View
      className="gap-4 rounded-2xl border border-black/[0.07] bg-white p-5"
      style={{
        shadowColor: '#101820',
        shadowOpacity: 0.08,
        shadowRadius: 24,
        shadowOffset: { width: 0, height: 10 },
        elevation: 3,
      }}
    >
      <View className="gap-1">
        <Text variant="label" tone="gold">
          Book this vehicle
        </Text>
        <Text variant="h3">{formatCurrency(vehicle.daily_rate)} / day</Text>
        <Text variant="caption" tone="soft">
          Rates shown in Malawian Kwacha. Final amount is calculated by our system.
        </Text>
      </View>

      {!available ? (
        <Notice
          tone="warning"
          title="Currently unavailable"
          message="This vehicle is reserved or off the road. Contact us to arrange an alternative."
        />
      ) : null}

      {!session ? (
        <Notice
          tone="info"
          title="Sign in to book"
          message="You need a customer account to submit a rental booking. It only takes a minute."
          action={
            <View className="mt-2 gap-2">
              <Button
                title="Sign in"
                size="sm"
                href={`/login?redirect=${encodeURIComponent(`/hire/${vehicle.id}`)}`}
              />
              <Button title="Create account" size="sm" variant="outline" href="/register" />
            </View>
          }
        />
      ) : null}

      {error ? <Notice tone="error" message={error} /> : null}

      <View className={available && session ? 'gap-4' : 'gap-4 opacity-50'}>
        <Controller
          control={control}
          name="pickup_date"
          render={({ field, fieldState }) => (
            <DateField
              label="Pickup date"
              value={field.value}
              onChange={field.onChange}
              min={todayISO()}
              error={fieldState.error?.message}
              required
            />
          )}
        />
        <Controller
          control={control}
          name="return_date"
          render={({ field, fieldState }) => (
            <DateField
              label="Return date"
              value={field.value}
              onChange={field.onChange}
              min={addDaysISO(todayISO(), 1)}
              error={fieldState.error?.message}
              required
            />
          )}
        />
        <Controller
          control={control}
          name="pickup_location"
          render={({ field, fieldState }) => (
            <Select
              label="Pickup location"
              value={field.value}
              onChange={field.onChange}
              options={PICKUP_LOCATIONS.map((location) => ({ value: location, label: location }))}
              placeholder="Select pickup location"
              error={fieldState.error?.message}
              required
            />
          )}
        />
        <Controller
          control={control}
          name="return_location"
          render={({ field, fieldState }) => (
            <Select
              label="Return location"
              value={field.value}
              onChange={field.onChange}
              options={PICKUP_LOCATIONS.map((location) => ({ value: location, label: location }))}
              placeholder="Select return location"
              error={fieldState.error?.message}
              required
            />
          )}
        />
        <Controller
          control={control}
          name="customer_notes"
          render={({ field, fieldState }) => (
            <TextArea
              label="Notes (optional)"
              placeholder="Driver required, child seat, delivery instructions…"
              value={field.value}
              onChangeText={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />

        <View className="gap-2 rounded-xl bg-mist p-4">
          <Row label="Daily rate" value={formatCurrency(vehicle.daily_rate)} />
          <Row label="Number of days" value={String(days)} />
          <View className="my-1 h-px bg-black/10" />
          <View className="flex-row items-center justify-between">
            <Text variant="small" className="font-semibold">
              Estimated total
            </Text>
            <Text variant="h4" tone="navy">
              {formatCurrency(total)}
            </Text>
          </View>
          <Text variant="caption" tone="soft">
            {pickup && ret && days > 0
              ? `${formatDate(pickup)} to ${formatDate(ret)}`
              : 'Select valid dates to see the total.'}
          </Text>
        </View>

        <Button
          title={session ? 'Request booking' : 'Sign in to book'}
          size="lg"
          fullWidth
          loading={submitting || formState.isSubmitting}
          disabled={!available || !session}
          onPress={() => void onSubmit()}
        />
        <Text variant="caption" tone="soft" className="text-center">
          Bookings are confirmed by our team after availability is verified. No payment is taken
          here.
        </Text>
      </View>

      {settings.whatsapp ? (
        <WhatsAppButton message={vehicleEnquiryMessage(vehicle, 'hire')} label="Ask a question" />
      ) : null}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text variant="small" tone="muted">
        {label}
      </Text>
      <Text variant="small" className="font-medium">
        {value}
      </Text>
    </View>
  );
}

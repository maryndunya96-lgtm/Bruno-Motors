import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { CalendarCheck, MessageCircle, XCircle } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { DEFAULT_SERVICE_IMAGES } from '@/constants';
import { useAsync } from '@/hooks/useAsync';
import { useAuth } from '@/lib/auth';
import { confirmAction } from '@/lib/confirm';
import { formatCurrency, formatDate } from '@/lib/format';
import { useSettings } from '@/lib/settings';
import { bookingMessage } from '@/lib/whatsapp';
import { cancelRentalBooking, listMyRentals } from '@/services/rentalService';
import type { RentalStatus } from '@/types/database';

const FILTERS: { value: RentalStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function MyRentalsScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const { settings } = useSettings();
  const [filter, setFilter] = useState<RentalStatus | 'all'>('all');
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, loading, error, refresh } = useAsync(
    () => (profile?.id ? listMyRentals(profile.id) : Promise.resolve([])),
    [profile?.id]
  );

  const cancel = async (id: string) => {
    const confirmed = await confirmAction(
      'Cancel booking',
      'This will cancel your pending rental booking. You can submit a new booking at any time.',
      'Cancel booking'
    );
    if (!confirmed) return;
    setBusyId(id);
    setActionError(null);
    try {
      await cancelRentalBooking(id);
      await refresh();
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : 'The booking could not be cancelled.');
    } finally {
      setBusyId(null);
    }
  };

  const rentals = (data ?? []).filter((rental) => filter === 'all' || rental.status === filter);

  return (
    <View className="gap-5">
      <PageHeader
        title="My rentals"
        subtitle="Track every hire booking, its status and payment progress."
        actions={<Button title="Book a vehicle" href="/hire" size="sm" />}
      />

      <View className="flex-row flex-wrap gap-2">
        {FILTERS.map((option) => (
          <Pressable
            key={option.value}
            onPress={() => setFilter(option.value)}
            className={`rounded-full border px-3.5 py-1.5 ${
              filter === option.value
                ? 'border-navy bg-navy'
                : 'border-black/10 bg-white hover:border-gold/50'
            }`}
          >
            <Text
              variant="caption"
              tone={filter === option.value ? 'white' : 'muted'}
              className="font-semibold"
            >
              {option.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {actionError ? <Notice tone="error" message={actionError} /> : null}

      {loading ? (
        <LoadingState label="Loading your rentals…" />
      ) : error ? (
        <ErrorState message={error} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
      ) : rentals.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck size={28} color="#6B7280" />}
          title={filter === 'all' ? 'No rental bookings yet' : 'No bookings in this status'}
          description="Browse the hire fleet and submit a booking. Our team reviews every request before confirming."
          action={<Button title="Browse hire fleet" href="/hire" />}
        />
      ) : (
        <View className="gap-4">
          {rentals.map((rental) => {
            const image = DEFAULT_SERVICE_IMAGES[0];
            return (
              <View
                key={rental.id}
                className="flex-col gap-4 rounded-2xl border border-black/[0.07] bg-white p-4 md:flex-row md:items-center"
              >
                <Image
                  source={{ uri: image }}
                  style={{ width: 150, height: 100, borderRadius: 10 }}
                  contentFit="cover"
                />
                <View className="flex-1 gap-1.5">
                  <View className="flex-row flex-wrap items-center gap-2">
                    <Text variant="h4">
                      {rental.vehicle
                        ? `${rental.vehicle.make} ${rental.vehicle.model}`
                        : 'Vehicle'}
                    </Text>
                    <StatusBadge kind="rental" status={rental.status} />
                  </View>
                  <Text variant="caption" tone="muted">
                    {rental.booking_ref} · {rental.days} day{rental.days === 1 ? '' : 's'} ·{' '}
                    {formatCurrency(rental.total_amount)}
                  </Text>
                  <Text variant="small" tone="muted">
                    {formatDate(rental.pickup_date)} → {formatDate(rental.return_date)}
                  </Text>
                  <Text variant="caption" tone="soft">
                    Pickup: {rental.pickup_location} · Return: {rental.return_location}
                  </Text>
                  {rental.customer_notes ? (
                    <Text variant="caption" tone="soft">
                      Notes: {rental.customer_notes}
                    </Text>
                  ) : null}
                </View>

                <View className="gap-2 md:w-[190px]">
                  {rental.status === 'pending' ? (
                    <Button
                      title="Cancel booking"
                      variant="outline"
                      size="sm"
                      loading={busyId === rental.id}
                      onPress={() => void cancel(rental.id)}
                      icon={<XCircle size={14} color="#DC2626" />}
                      className="border-danger/30"
                    />
                  ) : null}
                  {rental.vehicle ? (
                    <WhatsAppButton
                      message={bookingMessage(rental.booking_ref, rental.vehicle)}
                      label="Follow up"
                      variant="link"
                    />
                  ) : null}
                  {['approved', 'active', 'completed'].includes(rental.status) ? (
                    <Button
                      title="Make a payment"
                      variant="secondary"
                      size="sm"
                      href="/payments"
                      icon={<MessageCircle size={14} color="#FFFFFF" />}
                    />
                  ) : null}
                  <Pressable onPress={() => router.push('/hire')}>
                    <Text variant="caption" tone="soft" className="text-center">
                      View hire fleet
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

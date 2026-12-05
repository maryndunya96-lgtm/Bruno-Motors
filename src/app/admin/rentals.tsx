import { useRouter } from 'expo-router';
import { CalendarCheck, Check, MessageCircle, Search } from 'lucide-react-native';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { Select } from '@/components/common/Select';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { StatusDialog } from '@/components/forms/StatusDialog';
import { RENTAL_STATUS } from '@/constants';
import { useAsync, useDebouncedValue } from '@/hooks/useAsync';
import { formatCurrency, formatDate } from '@/lib/format';
import { openWhatsApp } from '@/lib/whatsapp';
import { adminUpdateRentalStatus, listAdminRentals } from '@/services/rentalService';
import type { AdminRentalRow } from '@/types';
import type { RentalStatus } from '@/types/database';

export default function AdminRentalsScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<RentalStatus | 'all'>('all');
  const [selected, setSelected] = useState<AdminRentalRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, loading, error: loadError, refresh } = useAsync(
    () => listAdminRentals({ search: debouncedSearch, status }),
    [debouncedSearch, status]
  );

  const quickApprove = async (rental: AdminRentalRow) => {
    setBusyId(rental.id);
    setError(null);
    try {
      await adminUpdateRentalStatus(rental.id, 'approved');
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The booking could not be approved.');
    } finally {
      setBusyId(null);
    }
  };

  const saveStatus = async (rental: AdminRentalRow, next: string, notes: string) => {
    await adminUpdateRentalStatus(rental.id, next as RentalStatus, notes);
    await refresh();
  };

  return (
    <View className="gap-5">
      <PageHeader
        title="Rentals"
        subtitle="Review hire bookings, confirm availability and manage each rental through its lifecycle."
      />

      {error ? <Notice tone="error" message={error} /> : null}

      <View className="flex-col gap-3 rounded-2xl border border-black/[0.07] bg-white p-4 md:flex-row md:items-center">
        <View className="flex-1 flex-row items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5">
          <Search size={17} color="#9AA1AA" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search reference, customer or vehicle"
            placeholderTextColor="#9AA1AA"
            className="flex-1 py-3 text-[15px] text-ink"
          />
        </View>
        <Select
          value={status}
          onChange={(value) => setStatus(value as RentalStatus | 'all')}
          options={[
            { value: 'all', label: 'All statuses' },
            ...Object.entries(RENTAL_STATUS).map(([value, config]) => ({
              value,
              label: config.label,
            })),
          ]}
          containerClassName="md:w-[210px]"
        />
      </View>

      {loading ? (
        <LoadingState label="Loading rental bookings…" />
      ) : loadError ? (
        <ErrorState message={loadError} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck size={28} color="#6B7280" />}
          title="No rental bookings found"
          description="New bookings will appear here for review."
        />
      ) : (
        <View className="gap-3">
          {data.map((rental) => (
            <View
              key={rental.id}
              className="flex-col gap-4 rounded-2xl border border-black/[0.07] bg-white p-4 xl:flex-row xl:items-center"
            >
              <View className="flex-1 gap-1.5">
                <View className="flex-row flex-wrap items-center gap-2">
                  <Text variant="h4">{rental.booking_ref}</Text>
                  <StatusBadge kind="rental" status={rental.status} />
                </View>
                <Text variant="small" className="font-medium">
                  {rental.customer?.full_name ?? 'Customer'}
                  {rental.customer?.phone ? ` · ${rental.customer.phone}` : ''}
                  {rental.customer?.email ? ` · ${rental.customer.email}` : ''}
                </Text>
                <Text variant="caption" tone="muted">
                  {rental.vehicle
                    ? `${rental.vehicle.make} ${rental.vehicle.model} (${rental.vehicle.year})`
                    : 'Vehicle'}{' '}
                  · {formatDate(rental.pickup_date)} → {formatDate(rental.return_date)} ·{' '}
                  {rental.days} day{rental.days === 1 ? '' : 's'}
                </Text>
                <Text variant="caption" tone="soft">
                  {rental.pickup_location} → {rental.return_location} ·{' '}
                  {formatCurrency(rental.total_amount)}
                </Text>
                {rental.customer_notes ? (
                  <Text variant="caption" tone="muted">
                    Customer notes: {rental.customer_notes}
                  </Text>
                ) : null}
                {rental.admin_notes ? (
                  <Text variant="caption" tone="gold">
                    Admin notes: {rental.admin_notes}
                  </Text>
                ) : null}
              </View>

              <View className="flex-row flex-wrap items-center gap-2 xl:w-[420px] xl:justify-end">
                {rental.status === 'pending' ? (
                  <Button
                    title="Approve"
                    size="sm"
                    loading={busyId === rental.id}
                    onPress={() => void quickApprove(rental)}
                    icon={<Check size={14} color="#101820" />}
                  />
                ) : null}
                <Button
                  title="Update status"
                  variant="outline"
                  size="sm"
                  onPress={() => setSelected(rental)}
                />
                {rental.customer?.phone ? (
                  <Button
                    title="WhatsApp"
                    variant="ghost"
                    size="sm"
                    onPress={() =>
                      void openWhatsApp(
                        rental.customer?.phone,
                        `Hello ${rental.customer?.full_name ?? ''}, this is Bruno Motor regarding rental booking ${rental.booking_ref}.`
                      )
                    }
                    icon={<MessageCircle size={14} color="#16A34A" />}
                  />
                ) : null}
                {rental.vehicle ? (
                  <Button
                    title="Vehicle"
                    variant="ghost"
                    size="sm"
                    onPress={() => router.push(`/admin/vehicles/${rental.vehicle_id}` as never)}
                  />
                ) : null}
              </View>
            </View>
          ))}
        </View>
      )}

      {selected ? (
        <StatusDialog
          visible={Boolean(selected)}
          title={`Update ${selected.booking_ref}`}
          subtitle="Change the rental status and leave a note for the team."
          options={Object.entries(RENTAL_STATUS).map(([value, config]) => ({
            value,
            label: config.label,
          }))}
          initialStatus={selected.status}
          initialNotes={selected.admin_notes}
          onClose={() => setSelected(null)}
          onSave={(next, notes) => saveStatus(selected, next, notes)}
        />
      ) : null}
    </View>
  );
}

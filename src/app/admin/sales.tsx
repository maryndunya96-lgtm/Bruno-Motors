import { useRouter } from 'expo-router';
import { CheckCircle2, MessageCircle, Search, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { Select } from '@/components/common/Select';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { StatusDialog } from '@/components/forms/StatusDialog';
import { ENQUIRY_STATUS } from '@/constants';
import { useAsync, useDebouncedValue } from '@/hooks/useAsync';
import { confirmAction } from '@/lib/confirm';
import { formatCurrency, formatDate } from '@/lib/format';
import { openWhatsApp } from '@/lib/whatsapp';
import {
  adminUpdateEnquiry,
  completeVehicleSale,
  listAdminEnquiries,
  markVehicleReserved,
} from '@/services/salesService';
import type { AdminEnquiryRow } from '@/types';
import type { SalesEnquiryStatus } from '@/types/database';

export default function AdminSalesScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<SalesEnquiryStatus | 'all'>('all');
  const [selected, setSelected] = useState<AdminEnquiryRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, loading, error: loadError, refresh } = useAsync(
    () => listAdminEnquiries({ search: debouncedSearch, status }),
    [debouncedSearch, status]
  );

  const run = async (id: string, action: () => Promise<void>) => {
    setBusyId(id);
    setError(null);
    try {
      await action();
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The enquiry could not be updated.');
    } finally {
      setBusyId(null);
    }
  };

  const reserve = async (enquiry: AdminEnquiryRow) => {
    const confirmed = await confirmAction(
      'Reserve vehicle',
      'Mark this vehicle as reserved? It will stay visible but show as reserved to customers.',
      'Reserve vehicle'
    );
    if (!confirmed) return;
    await run(enquiry.id, async () => {
      await markVehicleReserved(enquiry.vehicle_id);
      await adminUpdateEnquiry(enquiry.id, 'reserved', enquiry.admin_notes ?? undefined);
    });
  };

  const complete = async (enquiry: AdminEnquiryRow) => {
    const confirmed = await confirmAction(
      'Complete sale',
      'Mark this sale as completed? The vehicle will be marked as sold and removed from active listings.',
      'Complete sale'
    );
    if (!confirmed) return;
    await run(enquiry.id, () => completeVehicleSale(enquiry.id, enquiry.vehicle_id));
  };

  const saveStatus = async (enquiry: AdminEnquiryRow, next: string, notes: string) => {
    await adminUpdateEnquiry(enquiry.id, next as SalesEnquiryStatus, notes);
    await refresh();
  };

  return (
    <View className="gap-5">
      <PageHeader
        title="Vehicle sales"
        subtitle="Follow up on purchase enquiries, reserve vehicles and record completed sales."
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
          onChange={(value) => setStatus(value as SalesEnquiryStatus | 'all')}
          options={[
            { value: 'all', label: 'All statuses' },
            ...Object.entries(ENQUIRY_STATUS).map(([value, config]) => ({
              value,
              label: config.label,
            })),
          ]}
          containerClassName="md:w-[210px]"
        />
      </View>

      {loading ? (
        <LoadingState label="Loading sales enquiries…" />
      ) : loadError ? (
        <ErrorState message={loadError} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={<MessageCircle size={28} color="#6B7280" />}
          title="No sales enquiries found"
          description="New purchase enquiries will appear here."
        />
      ) : (
        <View className="gap-3">
          {data.map((enquiry) => (
            <View
              key={enquiry.id}
              className="flex-col gap-4 rounded-2xl border border-black/[0.07] bg-white p-4 xl:flex-row xl:items-start"
            >
              <View className="flex-1 gap-1.5">
                <View className="flex-row flex-wrap items-center gap-2">
                  <Text variant="h4">{enquiry.reference}</Text>
                  <StatusBadge kind="enquiry" status={enquiry.status} />
                </View>
                <Text variant="small" className="font-medium">
                  {enquiry.customer?.full_name ?? 'Customer'}
                  {enquiry.customer?.phone ? ` · ${enquiry.customer.phone}` : ''}
                  {enquiry.contact_phone ? ` · Enquiry phone ${enquiry.contact_phone}` : ''}
                </Text>
                <Text variant="caption" tone="muted">
                  {enquiry.vehicle
                    ? `${enquiry.vehicle.make} ${enquiry.vehicle.model} (${enquiry.vehicle.year})`
                    : 'Vehicle'}{' '}
                  · {formatDate(enquiry.created_at)}
                  {enquiry.vehicle?.sale_price
                    ? ` · Listed ${formatCurrency(enquiry.vehicle.sale_price)}`
                    : ''}
                </Text>
                {enquiry.offered_price ? (
                  <Text variant="small" tone="navy" className="font-semibold">
                    Customer offer: {formatCurrency(enquiry.offered_price)}
                  </Text>
                ) : null}
                <Text variant="small" tone="muted">
                  {enquiry.message}
                </Text>
                {enquiry.admin_notes ? (
                  <Text variant="caption" tone="gold">
                    Admin notes: {enquiry.admin_notes}
                  </Text>
                ) : null}
              </View>

              <View className="flex-row flex-wrap items-center gap-2 xl:w-[420px] xl:justify-end">
                <Button
                  title="Update status"
                  variant="outline"
                  size="sm"
                  onPress={() => setSelected(enquiry)}
                />
                {enquiry.status !== 'completed' && enquiry.status !== 'closed' ? (
                  <Button
                    title="Reserve"
                    variant="ghost"
                    size="sm"
                    loading={busyId === enquiry.id}
                    onPress={() => void reserve(enquiry)}
                    icon={<ShieldCheck size={14} color="#B88A35" />}
                  />
                ) : null}
                {enquiry.status !== 'completed' ? (
                  <Button
                    title="Complete sale"
                    variant="secondary"
                    size="sm"
                    loading={busyId === enquiry.id}
                    onPress={() => void complete(enquiry)}
                    icon={<CheckCircle2 size={14} color="#FFFFFF" />}
                  />
                ) : null}
                {enquiry.contact_phone ? (
                  <Button
                    title="WhatsApp"
                    variant="ghost"
                    size="sm"
                    onPress={() =>
                      void openWhatsApp(
                        enquiry.contact_phone,
                        `Hello ${enquiry.customer?.full_name ?? ''}, this is Bruno Motor regarding enquiry ${enquiry.reference}.`
                      )
                    }
                    icon={<MessageCircle size={14} color="#16A34A" />}
                  />
                ) : null}
                {enquiry.vehicle ? (
                  <Button
                    title="Vehicle"
                    variant="ghost"
                    size="sm"
                    onPress={() => router.push(`/admin/vehicles/${enquiry.vehicle_id}` as never)}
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
          title={`Update ${selected.reference}`}
          subtitle="Change the enquiry status and keep internal notes for the sales team."
          options={Object.entries(ENQUIRY_STATUS).map(([value, config]) => ({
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

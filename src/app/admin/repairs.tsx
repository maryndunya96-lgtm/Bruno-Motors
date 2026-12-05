import { useRouter } from 'expo-router';
import { ArrowRight, MessageCircle, Search, Wrench } from 'lucide-react-native';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { Select } from '@/components/common/Select';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { REPAIR_STATUS } from '@/constants';
import { useAsync, useDebouncedValue } from '@/hooks/useAsync';
import { formatCurrency, formatDate } from '@/lib/format';
import { openWhatsApp } from '@/lib/whatsapp';
import { listAdminRepairs } from '@/services/repairService';
import type { RepairStatus } from '@/types/database';

export default function AdminRepairsScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<RepairStatus | 'all'>('all');
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, loading, error, refresh } = useAsync(
    () => listAdminRepairs({ search: debouncedSearch, status }),
    [debouncedSearch, status]
  );

  return (
    <View className="gap-5">
      <PageHeader
        title="Repairs"
        subtitle="Review workshop requests, send quotations and keep customers updated on progress."
      />

      <View className="flex-col gap-3 rounded-2xl border border-black/[0.07] bg-white p-4 md:flex-row md:items-center">
        <View className="flex-1 flex-row items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5">
          <Search size={17} color="#9AA1AA" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search reference, customer, registration or make"
            placeholderTextColor="#9AA1AA"
            className="flex-1 py-3 text-[15px] text-ink"
          />
        </View>
        <Select
          value={status}
          onChange={(value) => setStatus(value as RepairStatus | 'all')}
          options={[
            { value: 'all', label: 'All statuses' },
            ...Object.entries(REPAIR_STATUS).map(([value, config]) => ({
              value,
              label: config.label,
            })),
          ]}
          containerClassName="md:w-[210px]"
        />
      </View>

      {loading ? (
        <LoadingState label="Loading repair requests…" />
      ) : error ? (
        <ErrorState message={error} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={<Wrench size={28} color="#6B7280" />}
          title="No repair requests found"
          description="New workshop requests will appear here."
        />
      ) : (
        <View className="gap-3">
          {data.map((repair) => (
            <View
              key={repair.id}
              className="flex-col gap-4 rounded-2xl border border-black/[0.07] bg-white p-4 xl:flex-row xl:items-center"
            >
              <View className="flex-1 gap-1.5">
                <View className="flex-row flex-wrap items-center gap-2">
                  <Text variant="h4">{repair.reference}</Text>
                  <StatusBadge kind="repair" status={repair.status} />
                  {repair.quotation_amount ? (
                    <Text variant="caption" tone="gold" className="font-semibold">
                      Quoted {formatCurrency(repair.quotation_amount)}
                    </Text>
                  ) : null}
                </View>
                <Text variant="small" className="font-medium">
                  {repair.customer?.full_name ?? 'Customer'}
                  {repair.customer?.phone ? ` · ${repair.customer.phone}` : ''}
                </Text>
                <Text variant="caption" tone="muted">
                  {repair.service?.name ?? 'Repair service'} · {repair.vehicle_make}{' '}
                  {repair.vehicle_model} · {repair.vehicle_registration} · Preferred{' '}
                  {formatDate(repair.preferred_date)}
                </Text>
                <Text variant="small" tone="muted" numberOfLines={2}>
                  {repair.description}
                </Text>
                {repair.admin_notes ? (
                  <Text variant="caption" tone="gold">
                    Admin notes: {repair.admin_notes}
                  </Text>
                ) : null}
              </View>

              <View className="flex-row flex-wrap items-center gap-2 xl:w-[360px] xl:justify-end">
                <Button
                  title="Open"
                  variant="outline"
                  size="sm"
                  onPress={() => router.push(`/admin/repairs/${repair.id}` as never)}
                  iconRight={<ArrowRight size={14} color="#20252B" />}
                />
                {repair.customer?.phone ? (
                  <Button
                    title="WhatsApp"
                    variant="ghost"
                    size="sm"
                    onPress={() =>
                      void openWhatsApp(
                        repair.customer?.phone,
                        `Hello ${repair.customer?.full_name ?? ''}, this is Bruno Motor regarding your repair request ${repair.reference}.`
                      )
                    }
                    icon={<MessageCircle size={14} color="#16A34A" />}
                  />
                ) : null}
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

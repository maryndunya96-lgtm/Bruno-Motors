import { useRouter } from 'expo-router';
import { ArrowRight, Wrench, XCircle } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { useAsync } from '@/hooks/useAsync';
import { useAuth } from '@/lib/auth';
import { confirmAction } from '@/lib/confirm';
import { formatCurrency, formatDate } from '@/lib/format';
import { repairMessage } from '@/lib/whatsapp';
import { cancelRepairRequest, listMyRepairs } from '@/services/repairService';

export default function MyRepairsScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const { data, loading, error: loadError, refresh } = useAsync(
    () => (profile?.id ? listMyRepairs(profile.id) : Promise.resolve([])),
    [profile?.id]
  );

  const cancel = async (id: string) => {
    const confirmed = await confirmAction(
      'Cancel repair request',
      'This will cancel your repair request. If work has already started, contact the workshop first.',
      'Cancel request'
    );
    if (!confirmed) return;
    setBusyId(id);
    setError(null);
    try {
      await cancelRepairRequest(id);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The request could not be cancelled.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <View className="gap-5">
      <PageHeader
        title="My repairs"
        subtitle="Track workshop requests, quotations and progress in one place."
        actions={<Button title="Request a repair" href="/repairs" size="sm" />}
      />

      {error ? <Notice tone="error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading your repair requests…" />
      ) : loadError ? (
        <ErrorState message={loadError} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={<Wrench size={28} color="#6B7280" />}
          title="No repair requests yet"
          description="Book your vehicle in for diagnostics, servicing or repairs. You will receive a quotation before work begins."
          action={<Button title="Request a repair" href="/repairs" />}
        />
      ) : (
        <View className="gap-4">
          {data.map((repair) => (
            <View
              key={repair.id}
              className="flex-col gap-4 rounded-2xl border border-black/[0.07] bg-white p-4 md:flex-row md:items-center"
            >
              <View className="h-14 w-14 items-center justify-center rounded-xl bg-gold/10">
                <Wrench size={22} color="#B88A35" />
              </View>

              <View className="flex-1 gap-1.5">
                <View className="flex-row flex-wrap items-center gap-2">
                  <Text variant="h4">{repair.service?.name ?? 'Repair service'}</Text>
                  <StatusBadge kind="repair" status={repair.status} />
                </View>
                <Text variant="caption" tone="muted">
                  {repair.reference} · {repair.vehicle_make} {repair.vehicle_model} ·{' '}
                  {repair.vehicle_registration}
                </Text>
                <Text variant="small" tone="muted" numberOfLines={2}>
                  {repair.description}
                </Text>
                <Text variant="caption" tone="soft">
                  Preferred date: {formatDate(repair.preferred_date)}
                  {repair.quotation_amount
                    ? ` · Quotation ${formatCurrency(repair.quotation_amount)}`
                    : ''}
                </Text>
              </View>

              <View className="gap-2 md:w-[180px]">
                <Button
                  title="View details"
                  variant="outline"
                  size="sm"
                  onPress={() => router.push(`/my-repairs/${repair.id}` as never)}
                  iconRight={<ArrowRight size={14} color="#20252B" />}
                />
                {['quoted', 'approved', 'in_progress', 'completed'].includes(repair.status) ? (
                  <Button title="Make a payment" variant="secondary" size="sm" href="/payments" />
                ) : null}
                <WhatsAppButton
                  message={repairMessage(repair.reference)}
                  label="Follow up"
                  variant="link"
                />
                {repair.status === 'pending' ? (
                  <Button
                    title="Cancel request"
                    variant="outline"
                    size="sm"
                    loading={busyId === repair.id}
                    onPress={() => void cancel(repair.id)}
                    icon={<XCircle size={14} color="#DC2626" />}
                    className="border-danger/30"
                  />
                ) : null}
              </View>
            </View>
          ))}
        </View>
      )}

      <Pressable onPress={() => router.push('/repairs')}>
        <Text variant="caption" tone="soft">
          Need to book another vehicle in? Start a new repair request.
        </Text>
      </Pressable>
    </View>
  );
}

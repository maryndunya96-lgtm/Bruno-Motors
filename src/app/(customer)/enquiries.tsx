import { Image } from 'expo-image';
import { MessageSquare, XCircle } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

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
import { vehicleEnquiryMessage } from '@/lib/whatsapp';
import { closeEnquiry, listMyEnquiries } from '@/services/salesService';

export default function MyEnquiriesScreen() {
  const { profile } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const { data, loading, error: loadError, refresh } = useAsync(
    () => (profile?.id ? listMyEnquiries(profile.id) : Promise.resolve([])),
    [profile?.id]
  );

  const close = async (id: string) => {
    const confirmed = await confirmAction(
      'Close enquiry',
      'Close this purchase enquiry? You can submit a new enquiry at any time.',
      'Close enquiry'
    );
    if (!confirmed) return;
    setBusyId(id);
    setError(null);
    try {
      await closeEnquiry(id);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The enquiry could not be closed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <View className="gap-5">
      <PageHeader
        title="My purchase enquiries"
        subtitle="Every vehicle you have enquired about, with its latest status."
        actions={<Button title="Browse vehicles for sale" href="/sales" size="sm" />}
      />

      {error ? <Notice tone="error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading your enquiries…" />
      ) : loadError ? (
        <ErrorState message={loadError} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={<MessageSquare size={28} color="#6B7280" />}
          title="No purchase enquiries yet"
          description="When you find a vehicle you like, submit an enquiry and our sales team will contact you."
          action={<Button title="Browse showroom" href="/sales" />}
        />
      ) : (
        <View className="gap-4">
          {data.map((enquiry) => (
            <View
              key={enquiry.id}
              className="flex-col gap-4 rounded-2xl border border-black/[0.07] bg-white p-4 md:flex-row"
            >
              <Image
                source={{
                  uri: DEFAULT_SERVICE_IMAGES[0],
                }}
                style={{ width: 150, height: 100, borderRadius: 10 }}
                contentFit="cover"
              />
              <View className="flex-1 gap-1.5">
                <View className="flex-row flex-wrap items-center gap-2">
                  <Text variant="h4">
                    {enquiry.vehicle
                      ? `${enquiry.vehicle.make} ${enquiry.vehicle.model}`
                      : 'Vehicle'}
                  </Text>
                  <StatusBadge kind="enquiry" status={enquiry.status} />
                </View>
                <Text variant="caption" tone="muted">
                  {enquiry.reference} · Submitted {formatDate(enquiry.created_at)}
                </Text>
                {enquiry.vehicle?.sale_price ? (
                  <Text variant="small" tone="navy" className="font-semibold">
                    Listed at {formatCurrency(enquiry.vehicle.sale_price)}
                  </Text>
                ) : null}
                {enquiry.offered_price ? (
                  <Text variant="caption" tone="muted">
                    Your offer: {formatCurrency(enquiry.offered_price)}
                  </Text>
                ) : null}
                <Text variant="small" tone="muted">
                  {enquiry.message}
                </Text>
              </View>
              <View className="gap-2 md:w-[190px]">
                {enquiry.vehicle ? (
                  <Button
                    title="View vehicle"
                    variant="outline"
                    size="sm"
                    href={`/sales/${enquiry.vehicle_id}`}
                  />
                ) : null}
                {enquiry.vehicle ? (
                  <WhatsAppButton
                    message={vehicleEnquiryMessage(enquiry.vehicle, 'sale')}
                    label="Chat with sales"
                    variant="link"
                  />
                ) : null}
                {['new', 'contacted'].includes(enquiry.status) ? (
                  <Button
                    title="Close enquiry"
                    variant="outline"
                    size="sm"
                    loading={busyId === enquiry.id}
                    onPress={() => void close(enquiry.id)}
                    icon={<XCircle size={14} color="#DC2626" />}
                    className="border-danger/30"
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

import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, ImageOff, MessageCircle, Send, Wrench } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { Divider, PageHeader } from '@/components/common/Layout';
import { Input } from '@/components/common/Input';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { TextArea } from '@/components/common/TextArea';
import { StatusDialog } from '@/components/forms/StatusDialog';
import { REPAIR_STATUS } from '@/constants';
import { useAsync } from '@/hooks/useAsync';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format';
import { openWhatsApp } from '@/lib/whatsapp';
import {
  adminSendQuotation,
  adminUpdateRepairStatus,
  getAdminRepair,
  getRepairImages,
} from '@/services/repairService';
import type { RepairStatus } from '@/types/database';

export default function AdminRepairDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const { data, loading, error: loadError, refresh } = useAsync(async () => {
    if (typeof id !== 'string') return null;
    const repair = await getAdminRepair(id);
    if (!repair) return null;
    const images = await getRepairImages(repair.id);
    return { repair, images };
  }, [id]);

  if (loading) return <LoadingState label="Loading repair request…" />;
  if (loadError)
    return (
      <ErrorState
        message={loadError}
        action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />}
      />
    );
  if (!data)
    return (
      <EmptyState
        icon={<Wrench size={28} color="#6B7280" />}
        title="Repair request not found"
        description="This request may have been deleted."
        action={<Button title="Back to repairs" href="/admin/repairs" />}
      />
    );

  const { repair, images } = data;

  const sendQuotation = async () => {
    const value = Number(amount.replace(/[^\d.]/g, ''));
    if (!value || value <= 0) {
      setError('Enter a quotation amount greater than zero.');
      return;
    }
    setSending(true);
    setError(null);
    setSuccess(null);
    try {
      await adminSendQuotation(repair.id, value, notes);
      setSuccess('Quotation sent to the customer.');
      setAmount('');
      setNotes('');
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The quotation could not be sent.');
    } finally {
      setSending(false);
    }
  };

  const saveStatus = async (next: string, adminNotes: string) => {
    await adminUpdateRepairStatus(repair.id, next as RepairStatus, adminNotes);
    await refresh();
  };

  return (
    <View className="gap-5">
      <Button
        title="Back to repairs"
        variant="ghost"
        size="sm"
        onPress={() => router.push('/admin/repairs' as never)}
        icon={<ArrowLeft size={15} color="#20252B" />}
      />

      <PageHeader
        title={repair.reference}
        subtitle={`${repair.service?.name ?? 'Repair service'} · ${repair.vehicle_make} ${repair.vehicle_model} · ${repair.vehicle_registration}`}
        actions={
          <>
            <Button title="Update status" size="sm" onPress={() => setDialogOpen(true)} />
            {repair.customer?.phone ? (
              <Button
                title="WhatsApp customer"
                variant="outline"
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
          </>
        }
      />

      {error ? <Notice tone="error" message={error} /> : null}
      {success ? <Notice tone="success" message={success} /> : null}

      <View className="flex-col gap-5 xl:flex-row">
        <View className="flex-1 gap-5">
          <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
            <View className="flex-row flex-wrap items-center gap-2">
              <StatusBadge kind="repair" status={repair.status} />
              <Text variant="caption" tone="soft">
                Submitted {formatDateTime(repair.created_at)} · Preferred{' '}
                {formatDate(repair.preferred_date)}
              </Text>
            </View>
            <Divider />
            <Text variant="h4">Reported problem</Text>
            <Text variant="small" tone="muted">
              {repair.description}
            </Text>
          </View>

          <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
            <Text variant="h4">Customer photos</Text>
            {images.length === 0 ? (
              <View className="flex-row items-center gap-2">
                <ImageOff size={16} color="#9AA1AA" />
                <Text variant="small" tone="muted">
                  No photos were attached.
                </Text>
              </View>
            ) : (
              <View className="flex-row flex-wrap gap-3">
                {images.map((image) => (
                  <View
                    key={image.id}
                    className="h-32 w-40 overflow-hidden rounded-xl border border-black/[0.06] bg-mist"
                  >
                    {image.url ? (
                      <Image
                        source={{ uri: image.url }}
                        style={{ width: '100%', height: '100%' }}
                        contentFit="cover"
                      />
                    ) : (
                      <View className="flex-1 items-center justify-center">
                        <ImageOff size={18} color="#9AA1AA" />
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>

          <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
            <Text variant="h4">Current quotation</Text>
            {repair.quotation_amount ? (
              <>
                <Text variant="h2" tone="navy">
                  {formatCurrency(repair.quotation_amount)}
                </Text>
                {repair.quotation_notes ? (
                  <Text variant="small" tone="muted">
                    {repair.quotation_notes}
                  </Text>
                ) : null}
              </>
            ) : (
              <Text variant="small" tone="muted">
                No quotation has been sent yet.
              </Text>
            )}
            {repair.admin_notes ? (
              <>
                <Divider />
                <Text variant="small" className="font-semibold">
                  Internal notes
                </Text>
                <Text variant="small" tone="muted">
                  {repair.admin_notes}
                </Text>
              </>
            ) : null}
          </View>
        </View>

        <View className="w-full gap-5 xl:w-[360px]">
          <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
            <Text variant="h4">Customer</Text>
            <Text variant="small" className="font-semibold">
              {repair.customer?.full_name ?? 'Customer'}
            </Text>
            <Text variant="caption" tone="muted">
              {repair.customer?.phone ?? 'No phone'} · {repair.customer?.email ?? 'No email'}
            </Text>
            {repair.customer ? (
              <Button
                title="View customer profile"
                variant="outline"
                size="sm"
                href={`/admin/customers/${repair.customer.id}`}
              />
            ) : null}
          </View>

          <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
            <View className="flex-row items-center gap-2">
              <Send size={16} color="#B88A35" />
              <Text variant="h4">Send quotation</Text>
            </View>
            <Text variant="small" tone="muted">
              The customer is notified automatically. Work should only begin after approval.
            </Text>
            <Input
              label="Quotation amount (MWK)"
              placeholder="e.g. 250000"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              required
            />
            <TextArea
              label="Quotation notes"
              placeholder="Parts, labour and any assumptions."
              value={notes}
              onChangeText={setNotes}
            />
            <Button
              title={repair.quotation_amount ? 'Update quotation' : 'Send quotation'}
              loading={sending}
              onPress={() => void sendQuotation()}
            />
          </View>
        </View>
      </View>

      <StatusDialog
        visible={dialogOpen}
        title={`Update ${repair.reference}`}
        subtitle="Set the workshop status and leave internal notes."
        options={Object.entries(REPAIR_STATUS).map(([value, config]) => ({
          value,
          label: config.label,
        }))}
        initialStatus={repair.status}
        initialNotes={repair.admin_notes}
        onClose={() => setDialogOpen(false)}
        onSave={saveStatus}
      />
    </View>
  );
}

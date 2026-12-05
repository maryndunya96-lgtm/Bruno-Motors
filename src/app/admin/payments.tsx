import { Banknote, Check, CreditCard, Search, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Modal, Pressable, TextInput, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { TextArea } from '@/components/common/TextArea';
import { StatusDialog } from '@/components/forms/StatusDialog';
import { PAYMENT_METHODS, PAYMENT_STATUS } from '@/constants';
import { useAsync, useDebouncedValue } from '@/hooks/useAsync';
import { useAuth } from '@/lib/auth';
import { formatCurrency, formatDateTime } from '@/lib/format';
import {
  getOutstandingBalances,
  listAdminPayments,
  recordCashPayment,
  verifyPayment,
  type OutstandingRow,
} from '@/services/paymentService';
import type { PaymentStatus } from '@/types/database';

function outstandingKey(row: OutstandingRow) {
  const prefix = row.type === 'Rental' ? 'rental' : row.type === 'Repair' ? 'repair' : 'sale';
  return `${prefix}:${row.id}`;
}

export default function AdminPaymentsScreen() {
  const { profile } = useAuth();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<PaymentStatus | 'all'>('pending');
  const [selected, setSelected] = useState<
    Awaited<ReturnType<typeof listAdminPayments>>[number] | null
  >(null);
  const [cashOpen, setCashOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, loading, error: loadError, refresh } = useAsync(async () => {
    const [payments, outstanding] = await Promise.all([
      listAdminPayments({ search: debouncedSearch, status }),
      getOutstandingBalances(),
    ]);
    return { payments, outstanding };
  }, [debouncedSearch, status]);

  const quickVerify = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      await verifyPayment(id, 'verified');
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The payment could not be verified.');
    } finally {
      setBusyId(null);
    }
  };

  const saveVerification = async (
    paymentId: string,
    next: string,
    notes: string
  ) => {
    await verifyPayment(paymentId, next as 'verified' | 'rejected', notes);
    await refresh();
  };

  return (
    <View className="gap-5">
      <PageHeader
        title="Payments"
        subtitle="Verify customer payments, record cash received and keep balances accurate."
        actions={
          <Button
            title="Record cash payment"
            size="sm"
            onPress={() => setCashOpen(true)}
            icon={<Banknote size={15} color="#101820" />}
          />
        }
      />

      {error ? <Notice tone="error" message={error} /> : null}

      <View className="flex-col gap-3 rounded-2xl border border-black/[0.07] bg-white p-4 md:flex-row md:items-center">
        <View className="flex-1 flex-row items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5">
          <Search size={17} color="#9AA1AA" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search reference, customer or booking"
            placeholderTextColor="#9AA1AA"
            className="flex-1 py-3 text-[15px] text-ink"
          />
        </View>
        <Select
          value={status}
          onChange={(value) => setStatus(value as PaymentStatus | 'all')}
          options={[
            { value: 'all', label: 'All statuses' },
            ...Object.entries(PAYMENT_STATUS).map(([value, config]) => ({
              value,
              label: config.label,
            })),
          ]}
          containerClassName="md:w-[210px]"
        />
      </View>

      {loading ? (
        <LoadingState label="Loading payments…" />
      ) : loadError ? (
        <ErrorState message={loadError} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
      ) : !data || data.payments.length === 0 ? (
        <EmptyState
          icon={<CreditCard size={28} color="#6B7280" />}
          title="No payments found"
          description="Customer payment submissions will appear here for verification."
        />
      ) : (
        <View className="gap-3">
          {data.payments.map((payment) => {
            const method =
              PAYMENT_METHODS.find((option) => option.value === payment.method)?.label ??
              payment.method;
            return (
              <View
                key={payment.id}
                className="flex-col gap-4 rounded-2xl border border-black/[0.07] bg-white p-4 xl:flex-row xl:items-center"
              >
                <View className="flex-1 gap-1">
                  <View className="flex-row flex-wrap items-center gap-2">
                    <Text variant="h4">{formatCurrency(payment.amount)}</Text>
                    <StatusBadge kind="payment" status={payment.status} />
                    <Text variant="caption" tone="soft">
                      {method}
                    </Text>
                  </View>
                  <Text variant="small" className="font-medium">
                    {payment.customer?.full_name ?? 'Customer'}
                    {payment.customer?.phone ? ` · ${payment.customer.phone}` : ''}
                  </Text>
                  <Text variant="caption" tone="muted">
                    {payment.purposeLabel}
                    {payment.purposeReference ? ` · ${payment.purposeReference}` : ''} · Ref{' '}
                    {payment.reference} · {formatDateTime(payment.created_at)}
                  </Text>
                  {payment.notes ? (
                    <Text variant="caption" tone="soft">
                      Customer notes: {payment.notes}
                    </Text>
                  ) : null}
                  {payment.admin_notes ? (
                    <Text variant="caption" tone="gold">
                      Admin notes: {payment.admin_notes}
                    </Text>
                  ) : null}
                </View>

                <View className="flex-row flex-wrap items-center gap-2 xl:w-[330px] xl:justify-end">
                  {payment.status === 'pending' ? (
                    <>
                      <Button
                        title="Verify"
                        size="sm"
                        loading={busyId === payment.id}
                        onPress={() => void quickVerify(payment.id)}
                        icon={<Check size={14} color="#101820" />}
                      />
                      <Button
                        title="Reject"
                        variant="outline"
                        size="sm"
                        onPress={() => setSelected(payment)}
                        icon={<X size={14} color="#DC2626" />}
                        className="border-danger/30"
                      />
                    </>
                  ) : (
                    <Button
                      title="Review again"
                      variant="ghost"
                      size="sm"
                      onPress={() => setSelected(payment)}
                    />
                  )}
                </View>
              </View>
            );
          })}
        </View>
      )}

      {selected ? (
        <StatusDialog
          visible={Boolean(selected)}
          title="Verify payment"
          subtitle={`${formatCurrency(selected.amount)} from ${selected.customer?.full_name ?? 'customer'}.`}
          options={[
            { value: 'verified', label: 'Verified' },
            { value: 'rejected', label: 'Rejected' },
          ]}
          initialStatus={selected.status === 'rejected' ? 'rejected' : 'verified'}
          initialNotes={selected.admin_notes}
          notesLabel="Verification notes"
          saveLabel="Save verification"
          onClose={() => setSelected(null)}
          onSave={(next, notes) => saveVerification(selected.id, next, notes)}
        />
      ) : null}

      <CashPaymentDialog
        visible={cashOpen}
        outstanding={data?.outstanding ?? []}
        adminId={profile?.id ?? ''}
        onClose={() => setCashOpen(false)}
        onSaved={() => void refresh()}
      />
    </View>
  );
}

function CashPaymentDialog({
  visible,
  outstanding,
  adminId,
  onClose,
  onSaved,
}: {
  visible: boolean;
  outstanding: OutstandingRow[];
  adminId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [purpose, setPurpose] = useState('');
  const [amount, setAmount] = useState('');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      const first = outstanding[0];
      setPurpose(first ? outstandingKey(first) : '');
      setAmount(first ? String(first.balance) : '');
      setReference('');
      setNotes('');
      setError(null);
      setSaving(false);
    }
  }, [visible, outstanding]);

  const save = async () => {
    const [kind, id] = purpose.split(':');
    const row = outstanding.find((item) => outstandingKey(item) === purpose);
    const value = Number(amount.replace(/[^\d.]/g, ''));
    if (!row || !id) {
      setError('Select the balance this payment settles.');
      return;
    }
    if (!value || value <= 0) {
      setError('Enter the cash amount received.');
      return;
    }
    if (reference.trim().length < 3) {
      setError('Enter a receipt or reference number.');
      return;
    }
    if (!adminId) {
      setError('You need to sign in again.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await recordCashPayment(
        {
          amount: value,
          method: 'cash',
          reference,
          notes,
          rentalBookingId: kind === 'rental' ? id : null,
          repairBookingId: kind === 'repair' ? id : null,
          salesEnquiryId: kind === 'sale' ? id : null,
        },
        row.customerId,
        adminId
      );
      onSaved();
      onClose();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The payment could not be recorded.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 items-center justify-center bg-navy/60 p-4" onPress={onClose}>
        <Pressable
          className="w-full max-w-lg gap-4 rounded-2xl bg-white p-5"
          onPress={(event) => event.stopPropagation()}
        >
          <View className="gap-1">
            <Text variant="h3">Record cash payment</Text>
            <Text variant="small" tone="muted">
              Cash payments are recorded as verified immediately. Issue a receipt to the customer.
            </Text>
          </View>

          {error ? <Notice tone="error" message={error} /> : null}

          {outstanding.length === 0 ? (
            <Notice tone="info" message="There are no outstanding balances to record against." />
          ) : (
            <>
              <Select
                label="Outstanding balance"
                value={purpose}
                onChange={(value) => {
                  setPurpose(value);
                  const row = outstanding.find((item) => outstandingKey(item) === value);
                  if (row) setAmount(String(row.balance));
                }}
                options={outstanding.map((row) => ({
                  value: outstandingKey(row),
                  label: `${row.customerName} · ${row.type} ${row.reference}`,
                  description: `Balance ${formatCurrency(row.balance)}`,
                }))}
                required
              />
              <View className="flex-row gap-3">
                <Input
                  label="Amount received (MWK)"
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                  containerClassName="flex-1"
                  required
                />
                <Input
                  label="Receipt / reference"
                  value={reference}
                  onChangeText={setReference}
                  placeholder="e.g. RCPT-1042"
                  containerClassName="flex-1"
                  required
                />
              </View>
              <TextArea
                label="Notes"
                value={notes}
                onChangeText={setNotes}
                placeholder="Anything the finance team should know."
              />
            </>
          )}

          <View className="flex-row justify-end gap-2">
            <Button title="Cancel" variant="ghost" onPress={onClose} />
            <Button
              title="Record payment"
              loading={saving}
              disabled={outstanding.length === 0}
              onPress={() => void save()}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

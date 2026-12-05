import { CreditCard, ReceiptText } from 'lucide-react-native';
import { View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { StatCard } from '@/components/dashboard/StatCard';
import { PaymentForm } from '@/components/forms/PaymentForm';
import { PAYMENT_METHODS } from '@/constants';
import { useAsync } from '@/hooks/useAsync';
import { useAuth } from '@/lib/auth';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { getOutstandingBalances, listMyPayments } from '@/services/paymentService';
import type { PaymentMethod } from '@/types/database';

export default function PaymentsScreen() {
  const { profile } = useAuth();

  const { data, loading, error, refresh } = useAsync(async () => {
    if (!profile?.id) return { outstanding: [], payments: [] };
    const [outstanding, payments] = await Promise.all([
      getOutstandingBalances(),
      listMyPayments(profile.id),
    ]);
    return {
      outstanding: outstanding.filter((row) => row.customerId === profile.id),
      payments,
    };
  }, [profile?.id]);

  if (loading) return <LoadingState label="Loading your payments…" />;
  if (error)
    return (
      <ErrorState
        message={error}
        action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />}
      />
    );

  const outstanding = data?.outstanding ?? [];
  const payments = data?.payments ?? [];
  const totalOutstanding = outstanding.reduce((sum, row) => sum + row.balance, 0);
  const totalVerified = payments
    .filter((payment) => payment.status === 'verified')
    .reduce((sum, payment) => sum + Number(payment.amount), 0);
  const pending = payments.filter((payment) => payment.status === 'pending');

  return (
    <View className="gap-6">
      <PageHeader
        title="Payments"
        subtitle="Settle hire, repair and purchase balances and track every payment you have submitted."
        actions={<Button title="View my rentals" variant="outline" size="sm" href="/rentals" />}
      />

      <View className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard
          label="Outstanding balance"
          value={formatCurrency(totalOutstanding, 'MWK', { compact: true })}
          icon={<CreditCard size={16} color="#B88A35" />}
          tone="gold"
        />
        <StatCard
          label="Verified payments"
          value={formatCurrency(totalVerified, 'MWK', { compact: true })}
          icon={<ReceiptText size={16} color="#16A34A" />}
          tone="success"
        />
        <StatCard
          label="Awaiting verification"
          value={pending.length}
          icon={<ReceiptText size={16} color="#101820" />}
        />
      </View>

      {profile?.id ? (
        <PaymentForm
          outstanding={outstanding}
          userId={profile.id}
          onSubmitted={() => void refresh()}
        />
      ) : null}

      <View className="gap-3">
        <Text variant="h4">Payment history</Text>
        {payments.length === 0 ? (
          <EmptyState
            icon={<ReceiptText size={26} color="#6B7280" />}
            title="No payments submitted yet"
            description="Once you submit a payment it will appear here with its verification status."
          />
        ) : (
          <View className="gap-3">
            {payments.map((payment) => {
              const method =
                PAYMENT_METHODS.find((option) => option.value === (payment.method as PaymentMethod))
                  ?.label ?? payment.method;
              return (
                <View
                  key={payment.id}
                  className="flex-col gap-3 rounded-2xl border border-black/[0.07] bg-white p-4 md:flex-row md:items-center"
                >
                  <View className="flex-1 gap-1">
                    <View className="flex-row flex-wrap items-center gap-2">
                      <Text variant="h4">{formatCurrency(payment.amount)}</Text>
                      <StatusBadge kind="payment" status={payment.status} />
                    </View>
                    <Text variant="caption" tone="muted">
                      {payment.purposeLabel}
                      {payment.purposeReference ? ` · ${payment.purposeReference}` : ''} · {method}
                    </Text>
                    <Text variant="caption" tone="soft">
                      Reference: {payment.reference} · {formatDateTime(payment.created_at)}
                    </Text>
                    {payment.notes ? (
                      <Text variant="caption" tone="soft">
                        Notes: {payment.notes}
                      </Text>
                    ) : null}
                  </View>
                  <Text
                    variant="small"
                    tone={
                      payment.status === 'verified'
                        ? 'success'
                        : payment.status === 'rejected'
                          ? 'danger'
                          : 'gold'
                    }
                    className="font-semibold capitalize"
                  >
                    {payment.status === 'pending'
                      ? 'Being reviewed'
                      : payment.status === 'rejected'
                        ? 'Contact us for details'
                        : 'Confirmed'}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
}

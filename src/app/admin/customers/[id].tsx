import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Mail, MessageCircle, Phone, Users } from 'lucide-react-native';
import { View } from 'react-native';

import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/Feedback';
import { Divider, PageHeader } from '@/components/common/Layout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { StatCard } from '@/components/dashboard/StatCard';
import { useAsync } from '@/hooks/useAsync';
import { formatCurrency, formatDate } from '@/lib/format';
import { openWhatsApp } from '@/lib/whatsapp';
import { getCustomerDetail } from '@/services/profileService';

export default function AdminCustomerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data, loading, error, refresh } = useAsync(
    () => (typeof id === 'string' ? getCustomerDetail(id) : Promise.resolve(null)),
    [id]
  );

  if (loading) return <LoadingState label="Loading customer…" />;
  if (error)
    return (
      <ErrorState
        message={error}
        action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />}
      />
    );
  if (!data || !data.profile)
    return (
      <EmptyState
        icon={<Users size={28} color="#6B7280" />}
        title="Customer not found"
        description="This account may have been deleted."
        action={<Button title="Back to customers" href="/admin/customers" />}
      />
    );

  const { profile, rentals, enquiries, repairs, payments } = data;
  const verifiedPaid = payments
    .filter((payment) => payment.status === 'verified')
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  return (
    <View className="gap-5">
      <Button
        title="Back to customers"
        variant="ghost"
        size="sm"
        onPress={() => router.push('/admin/customers' as never)}
        icon={<ArrowLeft size={15} color="#20252B" />}
      />

      <PageHeader
        title={profile.full_name}
        subtitle={`Customer since ${formatDate(profile.created_at)}`}
        actions={
          profile.phone ? (
            <Button
              title="WhatsApp customer"
              size="sm"
              onPress={() =>
                void openWhatsApp(
                  profile.phone,
                  `Hello ${profile.full_name}, this is Bruno Motor.`
                )
              }
              icon={<MessageCircle size={14} color="#101820" />}
            />
          ) : null
        }
      />

      <View className="flex-col gap-4 rounded-2xl border border-black/[0.07] bg-white p-5 md:flex-row md:items-center">
        <Avatar name={profile.full_name} uri={profile.avatar_url} size={64} />
        <View className="flex-1 gap-1">
          <Text variant="h4">{profile.full_name}</Text>
          <View className="flex-row flex-wrap gap-4">
            {profile.email ? (
              <View className="flex-row items-center gap-1.5">
                <Mail size={13} color="#6B7280" />
                <Text variant="caption" tone="muted">
                  {profile.email}
                </Text>
              </View>
            ) : null}
            {profile.phone ? (
              <View className="flex-row items-center gap-1.5">
                <Phone size={13} color="#6B7280" />
                <Text variant="caption" tone="muted">
                  {profile.phone}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
        <Text variant="caption" tone="soft" className="capitalize">
          {profile.role} account
        </Text>
      </View>

      <View className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Rental bookings" value={rentals.length} />
        <StatCard label="Purchase enquiries" value={enquiries.length} />
        <StatCard label="Repair requests" value={repairs.length} />
        <StatCard
          label="Verified payments"
          value={formatCurrency(verifiedPaid, 'MWK', { compact: true })}
          tone="success"
        />
      </View>

      <View className="flex-col gap-5 xl:flex-row">
        <View className="flex-1 gap-4">
          <Section title="Rentals">
            {rentals.length === 0 ? (
              <Text variant="small" tone="muted">
                No rental bookings.
              </Text>
            ) : (
              rentals.map((rental) => (
                <Row
                  key={rental.id}
                  title={rental.booking_ref}
                  subtitle={`${rental.vehicle ? `${rental.vehicle.make} ${rental.vehicle.model}` : 'Vehicle'} · ${formatDate(rental.pickup_date)} → ${formatDate(rental.return_date)}`}
                  right={`${formatCurrency(rental.total_amount)}`}
                  badge={<StatusBadge kind="rental" status={rental.status} />}
                />
              ))
            )}
          </Section>

          <Section title="Purchase enquiries">
            {enquiries.length === 0 ? (
              <Text variant="small" tone="muted">
                No purchase enquiries.
              </Text>
            ) : (
              enquiries.map((enquiry) => (
                <Row
                  key={enquiry.id}
                  title={enquiry.reference}
                  subtitle={`${enquiry.vehicle ? `${enquiry.vehicle.make} ${enquiry.vehicle.model}` : 'Vehicle'} · ${formatDate(enquiry.created_at)}`}
                  right={enquiry.offered_price ? formatCurrency(enquiry.offered_price) : undefined}
                  badge={<StatusBadge kind="enquiry" status={enquiry.status} />}
                />
              ))
            )}
          </Section>
        </View>

        <View className="flex-1 gap-4">
          <Section title="Repairs">
            {repairs.length === 0 ? (
              <Text variant="small" tone="muted">
                No repair requests.
              </Text>
            ) : (
              repairs.map((repair) => (
                <Row
                  key={repair.id}
                  title={repair.reference}
                  subtitle={`${repair.service?.name ?? 'Repair'} · ${repair.vehicle_make} ${repair.vehicle_model}`}
                  right={
                    repair.quotation_amount ? formatCurrency(repair.quotation_amount) : undefined
                  }
                  badge={<StatusBadge kind="repair" status={repair.status} />}
                />
              ))
            )}
          </Section>

          <Section title="Payments">
            {payments.length === 0 ? (
              <Text variant="small" tone="muted">
                No payments submitted.
              </Text>
            ) : (
              payments.map((payment) => (
                <Row
                  key={payment.id}
                  title={formatCurrency(payment.amount)}
                  subtitle={`${payment.method.replace('_', ' ')} · ${formatDate(payment.created_at)} · ${payment.reference}`}
                  badge={<StatusBadge kind="payment" status={payment.status} />}
                />
              ))
            )}
          </Section>
        </View>
      </View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
      <Text variant="h4">{title}</Text>
      <Divider />
      <View className="gap-3">{children}</View>
    </View>
  );
}

function Row({
  title,
  subtitle,
  right,
  badge,
}: {
  title: string;
  subtitle: string;
  right?: string;
  badge?: React.ReactNode;
}) {
  return (
    <View className="flex-row items-center gap-3">
      <View className="flex-1 gap-0.5">
        <Text variant="small" className="font-semibold">
          {title}
        </Text>
        <Text variant="caption" tone="soft">
          {subtitle}
        </Text>
      </View>
      {right ? (
        <Text variant="small" className="font-semibold">
          {right}
        </Text>
      ) : null}
      {badge}
    </View>
  );
}

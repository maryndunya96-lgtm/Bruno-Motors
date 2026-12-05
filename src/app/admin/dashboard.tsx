import { useRouter } from 'expo-router';
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CarFront,
  CreditCard,
  MessageSquare,
  Plus,
  TrendingUp,
  Users,
  Wallet,
  Wrench,
} from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { BarChart } from '@/components/dashboard/BarChart';
import { StatCard } from '@/components/dashboard/StatCard';
import { useAsync } from '@/hooks/useAsync';
import { formatCurrency, formatDate } from '@/lib/format';
import {
  getDashboardStats,
  getRentalSeries,
  getRepairSeries,
  getRevenueSeries,
  getSalesSeries,
} from '@/services/reportService';
import { listAdminRentals } from '@/services/rentalService';
import { listAdminRepairs } from '@/services/repairService';
import { listAdminEnquiries } from '@/services/salesService';
import { listAdminPayments } from '@/services/paymentService';

export default function AdminDashboard() {
  const router = useRouter();

  const { data, loading, error, refresh } = useAsync(async () => {
    const [stats, revenue, rentalsSeries, salesSeries, repairsSeries, rentals, enquiries, repairs, payments] =
      await Promise.all([
        getDashboardStats(),
        getRevenueSeries(),
        getRentalSeries(),
        getSalesSeries(),
        getRepairSeries(),
        listAdminRentals({ status: 'pending' }),
        listAdminEnquiries({ status: 'new' }),
        listAdminRepairs({ status: 'pending' }),
        listAdminPayments({ status: 'pending' }),
      ]);
    return {
      stats,
      revenue,
      rentalsSeries,
      salesSeries,
      repairsSeries,
      rentals: rentals.slice(0, 4),
      enquiries: enquiries.slice(0, 4),
      repairs: repairs.slice(0, 4),
      payments: payments.slice(0, 4),
      enquiriesCount: enquiries.length,
    };
  }, []);

  if (loading) return <LoadingState label="Loading business overview…" />;
  if (error)
    return (
      <ErrorState
        message={error}
        action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />}
      />
    );
  if (!data) return null;

  const { stats } = data;

  return (
    <View className="gap-6">
      <PageHeader
        title="Business overview"
        subtitle="Bookings, sales, workshop activity and cash flow at a glance."
        actions={
          <>
            <Button title="Add vehicle" size="sm" href="/admin/vehicles/new" icon={<Plus size={14} color="#101820" />} />
            <Button title="View reports" variant="outline" size="sm" href="/admin/reports" />
          </>
        }
      />

      <View className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Verified revenue"
          value={formatCurrency(stats.verifiedRevenue, 'MWK', { compact: true })}
          hint="All confirmed payments"
          icon={<TrendingUp size={16} color="#16A34A" />}
          tone="success"
        />
        <StatCard
          label="Outstanding"
          value={formatCurrency(stats.outstanding, 'MWK', { compact: true })}
          hint="Across rentals, repairs and sales"
          icon={<Wallet size={16} color="#B88A35" />}
          tone="gold"
        />
        <StatCard
          label="Pending payments"
          value={stats.pendingPayments}
          hint="Awaiting verification"
          icon={<CreditCard size={16} color="#101820" />}
        />
        <StatCard
          label="Customers"
          value={stats.totalCustomers}
          hint="Registered customer accounts"
          icon={<Users size={16} color="#101820" />}
        />
      </View>

      <View className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Vehicles"
          value={stats.totalVehicles}
          hint={`${stats.hireVehicles} hire · ${stats.saleVehicles} sale`}
          icon={<CarFront size={16} color="#101820" />}
        />
        <StatCard
          label="Pending rentals"
          value={stats.pendingRentals}
          hint={`${stats.activeRentals} active`}
          icon={<CalendarCheck size={16} color="#B88A35" />}
          tone="gold"
        />
        <StatCard
          label="Pending repairs"
          value={stats.pendingRepairs}
          hint={`${stats.completedRepairs} completed`}
          icon={<Wrench size={16} color="#B88A35" />}
          tone="gold"
        />
        <StatCard
          label="Open enquiries"
          value={data.enquiriesCount}
          hint="New sales enquiries"
          icon={<MessageSquare size={16} color="#101820" />}
        />
      </View>

      <View className="flex-col gap-5 xl:flex-row">
        <View className="flex-1">
          <BarChart
            title="Revenue trend"
            subtitle="Verified payments over the last 12 months"
            data={data.revenue}
            currency
            height={200}
            action={<TrendingUp size={17} color="#16A34A" />}
          />
        </View>
        <View className="flex-1">
          <BarChart
            title="New rental bookings"
            subtitle="Bookings created over the last 6 months"
            data={data.rentalsSeries}
            color="#101820"
            height={200}
          />
        </View>
      </View>

      <View className="flex-col gap-5 lg:flex-row">
        <View className="flex-1">
          <BarChart
            title="Sales enquiries"
            subtitle="Enquiries created over the last 6 months"
            data={data.salesSeries}
            color="#D6A64F"
          />
        </View>
        <View className="flex-1">
          <BarChart
            title="Repair requests"
            subtitle="Workshop requests over the last 6 months"
            data={data.repairsSeries}
            color="#16A34A"
          />
        </View>
      </View>

      <View className="flex-col gap-5 xl:flex-row">
        <View className="flex-1 gap-3">
          <View className="flex-row items-center justify-between">
            <Text variant="h4">Pending rentals</Text>
            <Pressable onPress={() => router.push('/admin/rentals' as never)}>
              <Text variant="caption" tone="gold" className="font-semibold">
                Manage all
              </Text>
            </Pressable>
          </View>
          {data.rentals.length === 0 ? (
            <EmptyState title="No pending rentals" description="New hire bookings will appear here." />
          ) : (
            <View className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white">
              {data.rentals.map((rental, index) => (
                <Pressable
                  key={rental.id}
                  onPress={() => router.push('/admin/rentals' as never)}
                  className={`flex-row items-center gap-3 p-4 hover:bg-mist ${
                    index > 0 ? 'border-t border-black/[0.05]' : ''
                  }`}
                >
                  <View className="flex-1 gap-0.5">
                    <Text variant="small" className="font-semibold">
                      {rental.customer?.full_name ?? 'Customer'} ·{' '}
                      {rental.vehicle ? `${rental.vehicle.make} ${rental.vehicle.model}` : 'Vehicle'}
                    </Text>
                    <Text variant="caption" tone="soft">
                      {rental.booking_ref} · {formatDate(rental.pickup_date)} →{' '}
                      {formatDate(rental.return_date)} · {formatCurrency(rental.total_amount)}
                    </Text>
                  </View>
                  <StatusBadge kind="rental" status={rental.status} />
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <View className="flex-1 gap-3">
          <View className="flex-row items-center justify-between">
            <Text variant="h4">Payments to verify</Text>
            <Pressable onPress={() => router.push('/admin/payments' as never)}>
              <Text variant="caption" tone="gold" className="font-semibold">
                Review payments
              </Text>
            </Pressable>
          </View>
          {data.payments.length === 0 ? (
            <EmptyState title="No pending payments" description="Submitted payments will appear here for verification." />
          ) : (
            <View className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white">
              {data.payments.map((payment, index) => (
                <Pressable
                  key={payment.id}
                  onPress={() => router.push('/admin/payments' as never)}
                  className={`flex-row items-center gap-3 p-4 hover:bg-mist ${
                    index > 0 ? 'border-t border-black/[0.05]' : ''
                  }`}
                >
                  <View className="flex-1 gap-0.5">
                    <Text variant="small" className="font-semibold">
                      {payment.customer?.full_name ?? 'Customer'} ·{' '}
                      {formatCurrency(payment.amount)}
                    </Text>
                    <Text variant="caption" tone="soft">
                      {payment.purposeLabel}
                      {payment.purposeReference ? ` · ${payment.purposeReference}` : ''} ·{' '}
                      {payment.reference}
                    </Text>
                  </View>
                  <StatusBadge kind="payment" status={payment.status} />
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </View>

      <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
        <View className="flex-row items-center justify-between">
          <Text variant="h4">Quick actions</Text>
          <BarChart3 size={17} color="#B88A35" />
        </View>
        <View className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <QuickAction label="Add a vehicle" href="/admin/vehicles/new" icon={<CarFront size={18} color="#B88A35" />} />
          <QuickAction label="Review enquiries" href="/admin/sales" icon={<MessageSquare size={18} color="#B88A35" />} />
          <QuickAction label="Workshop queue" href="/admin/repairs" icon={<Wrench size={18} color="#B88A35" />} />
          <QuickAction label="Business reports" href="/admin/reports" icon={<BarChart3 size={18} color="#B88A35" />} />
        </View>
      </View>
    </View>
  );
}

function QuickAction({
  label,
  href,
  icon,
}: {
  label: string;
  href: string;
  icon: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(href as never)}
      className="flex-row items-center gap-3 rounded-xl border border-black/[0.06] bg-mist/50 p-4 hover:border-gold/40"
    >
      <View className="h-9 w-9 items-center justify-center rounded-lg bg-white">{icon}</View>
      <Text variant="small" className="flex-1 font-medium">
        {label}
      </Text>
      <ArrowRight size={14} color="#9AA1AA" />
    </Pressable>
  );
}

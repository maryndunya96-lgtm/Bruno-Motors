import { Download, FileSpreadsheet, TrendingUp } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { DateField } from '@/components/common/DateField';
import { PageHeader } from '@/components/common/Layout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { BarChart } from '@/components/dashboard/BarChart';
import { StatCard } from '@/components/dashboard/StatCard';
import { useAsync } from '@/hooks/useAsync';
import { addDaysISO, downloadCsv, formatCurrency, formatDate, todayISO } from '@/lib/format';
import { getReportDataset, getRevenueSeries } from '@/services/reportService';

type Tab = 'rentals' | 'enquiries' | 'repairs' | 'payments' | 'customers';

const TABS: { value: Tab; label: string }[] = [
  { value: 'rentals', label: 'Rentals' },
  { value: 'enquiries', label: 'Sales' },
  { value: 'repairs', label: 'Repairs' },
  { value: 'payments', label: 'Payments' },
  { value: 'customers', label: 'Customers' },
];

export default function AdminReportsScreen() {
  const [from, setFrom] = useState(addDaysISO(todayISO(), -30));
  const [to, setTo] = useState(todayISO());
  const [tab, setTab] = useState<Tab>('rentals');
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const { data, loading, error, refresh } = useAsync(async () => {
    const [dataset, revenue] = await Promise.all([
      getReportDataset(from, to),
      getRevenueSeries(),
    ]);
    return { dataset, revenue };
  }, [from, to]);

  if (loading) return <LoadingState label="Building reports…" />;
  if (error)
    return (
      <ErrorState
        message={error}
        action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />}
      />
    );
  if (!data) return null;

  const { dataset, revenue } = data;
  const verifiedPayments = dataset.payments.filter((payment) => payment.status === 'verified');
  const verifiedRevenue = verifiedPayments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0
  );
  const outstanding = dataset.payments
    .filter((payment) => payment.status === 'pending')
    .reduce((sum, payment) => sum + Number(payment.amount), 0);

  const exportCsv = () => {
    const stamp = `${from}_to_${to}`;
    let rows: (string | number | null)[][] = [];
    let filename = `bruno-motor-${stamp}.csv`;

    if (tab === 'rentals') {
      filename = `bruno-motor-rentals-${stamp}.csv`;
      rows = [
        ['Reference', 'Customer', 'Vehicle', 'Pickup', 'Return', 'Days', 'Total (MWK)', 'Status', 'Created'],
        ...dataset.rentals.map((rental) => [
          rental.booking_ref,
          rental.customer?.full_name ?? '',
          rental.vehicle ? `${rental.vehicle.make} ${rental.vehicle.model}` : '',
          rental.pickup_date,
          rental.return_date,
          rental.days,
          Number(rental.total_amount),
          rental.status,
          rental.created_at,
        ]),
      ];
    } else if (tab === 'enquiries') {
      filename = `bruno-motor-sales-${stamp}.csv`;
      rows = [
        ['Reference', 'Customer', 'Vehicle', 'Offered (MWK)', 'Status', 'Created'],
        ...dataset.enquiries.map((enquiry) => [
          enquiry.reference,
          enquiry.customer?.full_name ?? '',
          enquiry.vehicle ? `${enquiry.vehicle.make} ${enquiry.vehicle.model}` : '',
          enquiry.offered_price ?? '',
          enquiry.status,
          enquiry.created_at,
        ]),
      ];
    } else if (tab === 'repairs') {
      filename = `bruno-motor-repairs-${stamp}.csv`;
      rows = [
        ['Reference', 'Customer', 'Vehicle', 'Registration', 'Status', 'Quotation (MWK)', 'Created'],
        ...dataset.repairs.map((repair) => [
          repair.reference,
          repair.customer?.full_name ?? '',
          `${repair.vehicle_make} ${repair.vehicle_model}`,
          repair.vehicle_registration,
          repair.status,
          repair.quotation_amount ?? '',
          repair.created_at,
        ]),
      ];
    } else if (tab === 'payments') {
      filename = `bruno-motor-payments-${stamp}.csv`;
      rows = [
        ['Reference', 'Customer', 'Amount (MWK)', 'Method', 'Status', 'Created'],
        ...dataset.payments.map((payment) => [
          payment.reference,
          payment.customer?.full_name ?? '',
          Number(payment.amount),
          payment.method,
          payment.status,
          payment.created_at,
        ]),
      ];
    } else {
      filename = `bruno-motor-customers-${stamp}.csv`;
      rows = [
        ['Name', 'Email', 'Phone', 'Joined'],
        ...dataset.customers.map((customer) => [
          customer.full_name,
          customer.email ?? '',
          customer.phone ?? '',
          customer.created_at,
        ]),
      ];
    }

    const ok = downloadCsv(filename, rows);
    setExportMessage(
      ok
        ? `Exported ${rows.length - 1} rows to ${filename}.`
        : 'CSV export is available on the web dashboard.'
    );
  };

  return (
    <View className="gap-5">
      <PageHeader
        title="Reports"
        subtitle="Business activity for a chosen period, ready to review or export."
        actions={
          <Button
            title="Export CSV"
            size="sm"
            onPress={exportCsv}
            icon={<Download size={14} color="#101820" />}
          />
        }
      />

      <View className="flex-col gap-3 rounded-2xl border border-black/[0.07] bg-white p-4 md:flex-row md:items-end">
        <DateField
          label="From"
          value={from}
          onChange={setFrom}
          max={to}
          containerClassName="flex-1"
        />
        <DateField
          label="To"
          value={to}
          onChange={setTo}
          min={from}
          max={todayISO()}
          containerClassName="flex-1"
        />
        <View className="flex-1 flex-row items-center gap-2 rounded-xl bg-mist px-4 py-3">
          <FileSpreadsheet size={16} color="#B88A35" />
          <Text variant="caption" tone="muted">
            Showing records created between {formatDate(from)} and {formatDate(to)}.
          </Text>
        </View>
      </View>

      {exportMessage ? <Notice tone="success" message={exportMessage} /> : null}
      {Platform.OS !== 'web' ? (
        <Notice tone="info" message="CSV downloads are available from the web dashboard." />
      ) : null}

      <View className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Verified revenue"
          value={formatCurrency(verifiedRevenue, 'MWK', { compact: true })}
          hint={`${verifiedPayments.length} verified payments`}
          tone="success"
          icon={<TrendingUp size={16} color="#16A34A" />}
        />
        <StatCard label="Rental bookings" value={dataset.rentals.length} hint="Created in period" />
        <StatCard label="Repair requests" value={dataset.repairs.length} hint="Created in period" />
        <StatCard
          label="Pending payment value"
          value={formatCurrency(outstanding, 'MWK', { compact: true })}
          hint="Awaiting verification"
          tone="gold"
        />
      </View>

      <BarChart
        title="Revenue trend"
        subtitle="Verified payments over the last 12 months"
        data={revenue}
        currency
        height={180}
      />

      <View className="gap-3">
        <View className="flex-row flex-wrap gap-2">
          {TABS.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => {
                setTab(option.value);
                setExportMessage(null);
              }}
              className={`rounded-full border px-4 py-2 ${
                tab === option.value
                  ? 'border-navy bg-navy'
                  : 'border-black/10 bg-white hover:border-gold/50'
              }`}
            >
              <Text
                variant="caption"
                tone={tab === option.value ? 'white' : 'muted'}
                className="font-semibold"
              >
                {option.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <View className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white">
          {tab === 'rentals' ? (
            dataset.rentals.length === 0 ? (
              <EmptyState title="No rentals in this period" />
            ) : (
              dataset.rentals.map((rental, index) => (
                <ReportRow
                  key={rental.id}
                  first={index === 0}
                  title={`${rental.booking_ref} · ${rental.customer?.full_name ?? 'Customer'}`}
                  subtitle={`${rental.vehicle ? `${rental.vehicle.make} ${rental.vehicle.model}` : 'Vehicle'} · ${formatDate(rental.pickup_date)} → ${formatDate(rental.return_date)}`}
                  value={formatCurrency(rental.total_amount)}
                  badge={<StatusBadge kind="rental" status={rental.status} />}
                />
              ))
            )
          ) : null}

          {tab === 'enquiries' ? (
            dataset.enquiries.length === 0 ? (
              <EmptyState title="No sales enquiries in this period" />
            ) : (
              dataset.enquiries.map((enquiry, index) => (
                <ReportRow
                  key={enquiry.id}
                  first={index === 0}
                  title={`${enquiry.reference} · ${enquiry.customer?.full_name ?? 'Customer'}`}
                  subtitle={`${enquiry.vehicle ? `${enquiry.vehicle.make} ${enquiry.vehicle.model}` : 'Vehicle'} · ${formatDate(enquiry.created_at)}`}
                  value={
                    enquiry.offered_price ? formatCurrency(enquiry.offered_price) : undefined
                  }
                  badge={<StatusBadge kind="enquiry" status={enquiry.status} />}
                />
              ))
            )
          ) : null}

          {tab === 'repairs' ? (
            dataset.repairs.length === 0 ? (
              <EmptyState title="No repairs in this period" />
            ) : (
              dataset.repairs.map((repair, index) => (
                <ReportRow
                  key={repair.id}
                  first={index === 0}
                  title={`${repair.reference} · ${repair.customer?.full_name ?? 'Customer'}`}
                  subtitle={`${repair.vehicle_make} ${repair.vehicle_model} · ${repair.vehicle_registration} · ${formatDate(repair.created_at)}`}
                  value={
                    repair.quotation_amount
                      ? formatCurrency(repair.quotation_amount)
                      : undefined
                  }
                  badge={<StatusBadge kind="repair" status={repair.status} />}
                />
              ))
            )
          ) : null}

          {tab === 'payments' ? (
            dataset.payments.length === 0 ? (
              <EmptyState title="No payments in this period" />
            ) : (
              dataset.payments.map((payment, index) => (
                <ReportRow
                  key={payment.id}
                  first={index === 0}
                  title={`${formatCurrency(payment.amount)} · ${payment.customer?.full_name ?? 'Customer'}`}
                  subtitle={`${payment.reference} · ${payment.method.replace('_', ' ')} · ${formatDate(payment.created_at)}`}
                  badge={<StatusBadge kind="payment" status={payment.status} />}
                />
              ))
            )
          ) : null}

          {tab === 'customers' ? (
            dataset.customers.length === 0 ? (
              <EmptyState title="No new customers in this period" />
            ) : (
              dataset.customers.map((customer, index) => (
                <ReportRow
                  key={customer.id}
                  first={index === 0}
                  title={customer.full_name}
                  subtitle={`${customer.email ?? 'No email'} · ${customer.phone ?? 'No phone'}`}
                  value={formatDate(customer.created_at)}
                />
              ))
            )
          ) : null}
        </View>
      </View>
    </View>
  );
}

function ReportRow({
  first,
  title,
  subtitle,
  value,
  badge,
}: {
  first: boolean;
  title: string;
  subtitle: string;
  value?: string;
  badge?: React.ReactNode;
}) {
  return (
    <View
      className={`flex-row items-center gap-3 p-4 ${first ? '' : 'border-t border-black/[0.05]'}`}
    >
      <View className="flex-1 gap-0.5">
        <Text variant="small" className="font-semibold">
          {title}
        </Text>
        <Text variant="caption" tone="soft">
          {subtitle}
        </Text>
      </View>
      {value ? (
        <Text variant="small" className="font-semibold">
          {value}
        </Text>
      ) : null}
      {badge}
    </View>
  );
}

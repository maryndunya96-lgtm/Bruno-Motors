import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  CarFront,
  Clock,
  CreditCard,
  MessageSquare,
  Wrench,
} from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { StatCard } from '@/components/dashboard/StatCard';
import { DEFAULT_SERVICE_IMAGES } from '@/constants';
import { useAsync } from '@/hooks/useAsync';
import { useAuth } from '@/lib/auth';
import { formatCurrency, formatDate, timeAgo } from '@/lib/format';
import { useSettings } from '@/lib/settings';
import { generalEnquiryMessage } from '@/lib/whatsapp';
import { listNotifications } from '@/services/notificationService';
import { listMyRentals } from '@/services/rentalService';
import { listMyRepairs } from '@/services/repairService';
import { listMyEnquiries } from '@/services/salesService';

export default function CustomerDashboard() {
  const router = useRouter();
  const { profile } = useAuth();
  const { settings } = useSettings();

  const { data, loading, error, refresh } = useAsync(async () => {
    if (!profile?.id) {
      return { rentals: [], enquiries: [], repairs: [], notifications: [] };
    }
    const [rentals, enquiries, repairs, notifications] = await Promise.all([
      listMyRentals(profile.id),
      listMyEnquiries(profile.id),
      listMyRepairs(profile.id),
      listNotifications(6),
    ]);
    return { rentals, enquiries, repairs, notifications };
  }, [profile?.id]);

  if (loading) return <LoadingState label="Loading your dashboard…" />;
  if (error)
    return (
      <ErrorState
        message={error}
        action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />}
      />
    );

  const rentals = data?.rentals ?? [];
  const enquiries = data?.enquiries ?? [];
  const repairs = data?.repairs ?? [];
  const notifications = data?.notifications ?? [];

  const activeRentals = rentals.filter((rental) => rental.status === 'active');
  const pendingRentals = rentals.filter((rental) => rental.status === 'pending');
  const unread = notifications.filter((notification) => !notification.is_read);

  return (
    <View className="gap-6">
      <PageHeader
        title={`Welcome back, ${profile?.full_name?.split(' ')[0] ?? 'driver'}.`}
        subtitle="Here is a snapshot of your Bruno Motor activity."
        actions={
          <>
            <Button title="Hire a vehicle" href="/hire" size="sm" />
            <Button title="Book a repair" variant="outline" size="sm" href="/repairs" />
          </>
        }
      />

      <View className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Rental bookings"
          value={rentals.length}
          icon={<CalendarCheck size={16} color="#B88A35" />}
          tone="gold"
        />
        <StatCard
          label="Active rentals"
          value={activeRentals.length}
          icon={<CarFront size={16} color="#16A34A" />}
          tone="success"
        />
        <StatCard
          label="Pending rentals"
          value={pendingRentals.length}
          icon={<Clock size={16} color="#B88A35" />}
          tone="gold"
        />
        <StatCard
          label="Purchase enquiries"
          value={enquiries.length}
          icon={<MessageSquare size={16} color="#101820" />}
        />
        <StatCard
          label="Repair requests"
          value={repairs.length}
          icon={<Wrench size={16} color="#101820" />}
        />
      </View>

      <View className="flex-col gap-6 xl:flex-row">
        <View className="flex-1 gap-4">
          <View className="flex-row items-center justify-between">
            <Text variant="h4">Recent rentals</Text>
            <Pressable onPress={() => router.push('/rentals')} className="flex-row items-center gap-1">
              <Text variant="caption" tone="gold" className="font-semibold">
                View all
              </Text>
              <ArrowRight size={13} color="#B88A35" />
            </Pressable>
          </View>

          {rentals.length === 0 ? (
            <EmptyState
              icon={<CarFront size={26} color="#6B7280" />}
              title="No rental bookings yet"
              description="Browse the hire fleet and submit your first booking. Our team will confirm availability."
              action={<Button title="Browse hire fleet" href="/hire" size="sm" />}
            />
          ) : (
            <View className="gap-3">
              {rentals.slice(0, 3).map((rental) => {
                const image = DEFAULT_SERVICE_IMAGES[0];
                return (
                  <Pressable
                    key={rental.id}
                    onPress={() => router.push('/rentals')}
                    className="flex-row items-center gap-4 rounded-xl border border-black/[0.06] bg-white p-3 hover:border-gold/40"
                  >
                    <Image
                      source={{ uri: image }}
                      style={{ width: 84, height: 60, borderRadius: 8 }}
                      contentFit="cover"
                    />
                    <View className="flex-1 gap-0.5">
                      <Text variant="small" className="font-semibold">
                        {rental.vehicle
                          ? `${rental.vehicle.make} ${rental.vehicle.model}`
                          : 'Vehicle'}
                      </Text>
                      <Text variant="caption" tone="muted">
                        {formatDate(rental.pickup_date)} → {formatDate(rental.return_date)} ·{' '}
                        {rental.days} day{rental.days === 1 ? '' : 's'}
                      </Text>
                      <Text variant="caption" tone="soft">
                        {rental.booking_ref} · {formatCurrency(rental.total_amount)}
                      </Text>
                    </View>
                    <StatusBadge kind="rental" status={rental.status} />
                  </Pressable>
                );
              })}
            </View>
          )}

          <View className="mt-2 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <QuickAction
              icon={<CarFront size={18} color="#B88A35" />}
              label="Browse vehicles"
              href="/browse"
            />
            <QuickAction
              icon={<MessageSquare size={18} color="#B88A35" />}
              label="My enquiries"
              href="/enquiries"
            />
            <QuickAction
              icon={<Wrench size={18} color="#B88A35" />}
              label="My repairs"
              href="/my-repairs"
            />
            <QuickAction
              icon={<CreditCard size={18} color="#B88A35" />}
              label="Payments"
              href="/payments"
            />
          </View>
        </View>

        <View className="w-full gap-4 xl:w-[360px]">
          <View className="flex-row items-center justify-between">
            <Text variant="h4">Notifications</Text>
            <Pressable onPress={() => router.push('/notifications')}>
              <Text variant="caption" tone="gold" className="font-semibold">
                View all {unread.length ? `(${unread.length} unread)` : ''}
              </Text>
            </Pressable>
          </View>

          <View className="rounded-2xl border border-black/[0.06] bg-white">
            {notifications.length === 0 ? (
              <View className="items-center gap-2 p-6">
                <Bell size={20} color="#9AA1AA" />
                <Text variant="small" tone="muted">
                  You have no notifications yet.
                </Text>
              </View>
            ) : (
              notifications.slice(0, 5).map((notification, index) => (
                <Pressable
                  key={notification.id}
                  onPress={() => router.push('/notifications')}
                  className={`gap-1 p-4 ${index > 0 ? 'border-t border-black/[0.05]' : ''}`}
                >
                  <View className="flex-row items-center gap-2">
                    {!notification.is_read ? (
                      <View className="h-1.5 w-1.5 rounded-full bg-gold" />
                    ) : null}
                    <Text variant="small" className="flex-1 font-semibold" numberOfLines={1}>
                      {notification.title}
                    </Text>
                    <Text variant="caption" tone="soft">
                      {timeAgo(notification.created_at)}
                    </Text>
                  </View>
                  <Text variant="caption" tone="muted" numberOfLines={2}>
                    {notification.body}
                  </Text>
                </Pressable>
              ))
            )}
          </View>

          <View className="gap-3 rounded-2xl bg-navy p-5">
            <Text variant="small" tone="white" className="font-semibold">
              Need help with a booking?
            </Text>
            <Text variant="caption" className="text-white/55">
              Our team can help with dates, vehicles, quotations and payments.
            </Text>
            <WhatsAppButton
              message={generalEnquiryMessage(settings)}
              label="Chat with Bruno Motor"
              variant="solid"
            />
            <Button
              title="Contact details"
              variant="ghost"
              size="sm"
              href="/contact"
              className="border-white/20"
            />
          </View>
        </View>
      </View>
    </View>
  );
}

function QuickAction({
  icon,
  label,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  href: string;
}) {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(href as never)}
      className="flex-row items-center gap-3 rounded-xl border border-black/[0.06] bg-white p-4 hover:border-gold/40"
    >
      <View className="h-9 w-9 items-center justify-center rounded-lg bg-gold/10">{icon}</View>
      <Text variant="small" className="flex-1 font-medium">
        {label}
      </Text>
      <ArrowRight size={14} color="#9AA1AA" />
    </Pressable>
  );
}

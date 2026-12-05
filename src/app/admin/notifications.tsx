import { useRouter } from 'expo-router';
import {
  Bell,
  CarFront,
  CheckCheck,
  CreditCard,
  MessageSquare,
  Wrench,
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { Text } from '@/components/common/Text';
import { useAsync } from '@/hooks/useAsync';
import { useAuth } from '@/lib/auth';
import { timeAgo } from '@/lib/format';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  subscribeToNotifications,
} from '@/services/notificationService';
import type { Notification } from '@/types';

const ICONS: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  rental: CarFront,
  sales: MessageSquare,
  repair: Wrench,
  payment: CreditCard,
  general: Bell,
};

function targetFor(notification: Notification): string | null {
  if (notification.entity_type === 'repair_booking' && notification.entity_id) {
    return `/admin/repairs/${notification.entity_id}`;
  }
  if (notification.entity_type === 'rental_booking') return '/admin/rentals';
  if (notification.entity_type === 'sales_enquiry') return '/admin/sales';
  if (notification.entity_type === 'payment') return '/admin/payments';
  return null;
}

export default function AdminNotificationsScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const [live, setLive] = useState<Notification[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [marking, setMarking] = useState(false);

  const { data, loading, error: loadError, refresh } = useAsync(
    () => listNotifications(100),
    []
  );

  useEffect(() => {
    if (!profile?.id) return;
    return subscribeToNotifications(profile.id, (notification) => {
      setLive((current) => [
        notification,
        ...current.filter((item) => item.id !== notification.id),
      ]);
    });
  }, [profile?.id]);

  const items = useMemo(() => {
    const merged = [...live, ...(data ?? [])];
    const seen = new Set<string>();
    return merged
      .filter((notification) => {
        if (seen.has(notification.id)) return false;
        seen.add(notification.id);
        return true;
      })
      .map((notification) => ({
        ...notification,
        is_read: notification.is_read || readIds.has(notification.id),
      }))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [live, data, readIds]);

  const unread = items.filter((notification) => !notification.is_read);

  const open = async (notification: Notification) => {
    if (!notification.is_read) {
      setReadIds((current) => new Set(current).add(notification.id));
      try {
        await markNotificationRead(notification.id);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : 'Could not update this notification.');
      }
    }
    const target = targetFor(notification);
    if (target) router.push(target as never);
  };

  const markAll = async () => {
    setMarking(true);
    setError(null);
    try {
      await markAllNotificationsRead();
      setReadIds(new Set(items.map((notification) => notification.id)));
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not mark notifications as read.');
    } finally {
      setMarking(false);
    }
  };

  return (
    <View className="gap-5">
      <PageHeader
        title="Notifications"
        subtitle={
          unread.length
            ? `${unread.length} unread operational update${unread.length === 1 ? '' : 's'}.`
            : 'No unread operational updates.'
        }
        actions={
          <Button
            title="Mark all as read"
            variant="outline"
            size="sm"
            disabled={unread.length === 0}
            loading={marking}
            onPress={() => void markAll()}
            icon={<CheckCheck size={15} color="#20252B" />}
          />
        }
      />

      {error ? <Notice tone="error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading notifications…" />
      ) : loadError ? (
        <ErrorState message={loadError} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bell size={28} color="#6B7280" />}
          title="No notifications yet"
          description="New bookings, enquiries, repair requests and payment submissions will appear here."
        />
      ) : (
        <View className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white">
          {items.map((notification, index) => {
            const Icon = ICONS[notification.type] ?? Bell;
            return (
              <Pressable
                key={notification.id}
                onPress={() => void open(notification)}
                className={`flex-row gap-3 p-4 hover:bg-mist ${
                  index > 0 ? 'border-t border-black/[0.05]' : ''
                } ${!notification.is_read ? 'bg-gold/[0.04]' : ''}`}
              >
                <View
                  className={`mt-0.5 h-9 w-9 items-center justify-center rounded-full ${
                    notification.is_read ? 'bg-navy/5' : 'bg-gold/15'
                  }`}
                >
                  <Icon size={16} color={notification.is_read ? '#6B7280' : '#B88A35'} />
                </View>
                <View className="flex-1 gap-0.5">
                  <View className="flex-row items-center gap-2">
                    <Text
                      variant="small"
                      className={`flex-1 ${notification.is_read ? '' : 'font-semibold'}`}
                    >
                      {notification.title}
                    </Text>
                    <Text variant="caption" tone="soft">
                      {timeAgo(notification.created_at)}
                    </Text>
                  </View>
                  <Text variant="small" tone="muted">
                    {notification.body}
                  </Text>
                </View>
                {!notification.is_read ? (
                  <View className="mt-2 h-2 w-2 rounded-full bg-gold" />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

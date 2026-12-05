import { usePathname, useRouter } from 'expo-router';
import {
  BarChart3,
  Bell,
  CalendarCheck,
  CarFront,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  User,
  Users,
  Wrench,
  X,
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';

import { Avatar } from '@/components/common/Avatar';
import { Logo } from '@/components/common/Logo';
import { Text } from '@/components/common/Text';
import { confirmAction } from '@/lib/confirm';
import { useAuth } from '@/lib/auth';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { getUnreadCount, subscribeToNotifications } from '@/services/notificationService';

type IconComponent = React.ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
}>;

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: IconComponent;
};

export const CUSTOMER_NAV: DashboardNavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Browse vehicles', href: '/browse', icon: CarFront },
  { label: 'My rentals', href: '/rentals', icon: CalendarCheck },
  { label: 'My enquiries', href: '/enquiries', icon: MessageSquare },
  { label: 'My repairs', href: '/my-repairs', icon: Wrench },
  { label: 'Payments', href: '/payments', icon: CreditCard },
  { label: 'Notifications', href: '/notifications', icon: Bell },
  { label: 'My profile', href: '/profile', icon: User },
];

export const ADMIN_NAV: DashboardNavItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Vehicles', href: '/admin/vehicles', icon: CarFront },
  { label: 'Rentals', href: '/admin/rentals', icon: CalendarCheck },
  { label: 'Sales', href: '/admin/sales', icon: MessageSquare },
  { label: 'Repairs', href: '/admin/repairs', icon: Wrench },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Payments', href: '/admin/payments', icon: CreditCard },
  { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
  { label: 'Notifications', href: '/admin/notifications', icon: Bell },
];

export function DashboardShell({
  nav,
  role,
  children,
}: {
  nav: DashboardNavItem[];
  role: 'customer' | 'admin';
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, signOut } = useAuth();
  const { isDesktop } = useBreakpoint();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  const active = useMemo(() => {
    const matches = nav
      .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
      .sort((a, b) => b.href.length - a.href.length);
    return matches[0] ?? nav[0];
  }, [nav, pathname]);

  useEffect(() => {
    let mounted = true;
    if (!profile?.id) return;
    void getUnreadCount().then((count) => {
      if (mounted) setUnread(count);
    });
    const unsubscribe = subscribeToNotifications(profile.id, () => {
      if (mounted) setUnread((current) => current + 1);
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [profile?.id, pathname]);

  const handleLogout = async () => {
    const confirmed = await confirmAction('Sign out', 'Are you sure you want to sign out?', 'Sign out');
    if (!confirmed) return;
    await signOut();
    router.replace('/');
  };

  const sidebar = (
    <View className="h-full w-[268px] bg-navy px-4 py-6">
      <View className="px-2">
        <Logo light onPress={() => router.push('/')} />
      </View>
      <View className="mt-8 flex-1">
        <Text variant="label" className="px-3 text-white/35">
          {role === 'admin' ? 'Administration' : 'My account'}
        </Text>
        <ScrollView className="mt-3" showsVerticalScrollIndicator={false}>
          <View className="gap-1">
            {nav.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Pressable
                  key={item.href}
                  onPress={() => {
                    setDrawerOpen(false);
                    router.push(item.href as never);
                  }}
                  className={`flex-row items-center gap-3 rounded-lg px-3 py-2.5 ${
                    isActive ? 'bg-white/10' : 'hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon size={18} color={isActive ? '#D6A64F' : 'rgba(255,255,255,0.55)'} />
                  <Text
                    variant="small"
                    className={isActive ? 'font-semibold text-white' : 'text-white/60'}
                  >
                    {item.label}
                  </Text>
                  {item.label === 'Notifications' && unread > 0 ? (
                    <View className="ml-auto min-w-[20px] items-center rounded-full bg-gold px-1.5 py-0.5">
                      <Text className="text-[10px] font-bold" tone="navy">
                        {unread > 9 ? '9+' : unread}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>

      <View className="mt-4 gap-3 border-t border-white/10 pt-4">
        <View className="flex-row items-center gap-3 px-2">
          <Avatar name={profile?.full_name} uri={profile?.avatar_url} size={38} />
          <View className="flex-1">
            <Text variant="small" tone="white" className="font-semibold" numberOfLines={1}>
              {profile?.full_name || 'Bruno Motor user'}
            </Text>
            <Text variant="caption" className="capitalize text-white/45">
              {role}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={() => void handleLogout()}
          className="flex-row items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-white/[0.06]"
        >
          <LogOut size={17} color="rgba(255,255,255,0.55)" />
          <Text variant="small" className="text-white/60">
            Sign out
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View className="flex-1 flex-row bg-mist">
      {isDesktop ? <View className="h-full">{sidebar}</View> : null}

      <View className="flex-1">
        <View className="h-16 flex-row items-center justify-between gap-3 border-b border-black/[0.06] bg-white px-4 md:px-7">
          <View className="flex-row items-center gap-3">
            {!isDesktop ? (
              <Pressable
                onPress={() => setDrawerOpen(true)}
                className="h-9 w-9 items-center justify-center rounded-lg border border-black/10"
              >
                <Menu size={18} color="#101820" />
              </Pressable>
            ) : null}
            <View>
              <Text variant="small" className="font-semibold">
                {active.label}
              </Text>
              <Text variant="caption" tone="soft">
                {role === 'admin' ? 'Bruno Motor administration' : 'Bruno Motor customer portal'}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={() =>
                router.push((role === 'admin' ? '/admin/notifications' : '/notifications') as never)
              }
              className="relative h-9 w-9 items-center justify-center rounded-lg border border-black/10 hover:bg-mist"
            >
              <Bell size={17} color="#20252B" />
              {unread > 0 ? (
                <View className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger" />
              ) : null}
            </Pressable>
            <Pressable
              onPress={() => router.push((role === 'admin' ? '/admin/settings' : '/profile') as never)}
              className="flex-row items-center gap-2 rounded-lg border border-black/10 py-1 pl-1 pr-3 hover:bg-mist"
            >
              <Avatar name={profile?.full_name} uri={profile?.avatar_url} size={28} />
              <Text variant="caption" className="hidden font-semibold md:flex" numberOfLines={1}>
                {profile?.full_name?.split(' ')[0] || 'Account'}
              </Text>
            </Pressable>
          </View>
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
          <View className="mx-auto w-full max-w-[1320px] p-4 md:p-7">{children}</View>
        </ScrollView>
      </View>

      <Modal visible={drawerOpen} transparent animationType="fade" onRequestClose={() => setDrawerOpen(false)}>
        <Pressable className="flex-1 flex-row bg-navy/60" onPress={() => setDrawerOpen(false)}>
          <Pressable className="h-full" onPress={(event) => event.stopPropagation()}>
            {sidebar}
          </Pressable>
          <Pressable
            className="mt-4 ml-4 h-10 w-10 items-center justify-center rounded-full bg-white"
            onPress={() => setDrawerOpen(false)}
          >
            <X size={20} color="#101820" />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

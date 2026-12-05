import { usePathname, useRouter } from 'expo-router';
import { Menu, MessageCircle, X } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Container } from '@/components/common/Layout';
import { Logo } from '@/components/common/Logo';
import { Text } from '@/components/common/Text';
import { PUBLIC_NAV } from '@/constants';
import { useAuth } from '@/lib/auth';
import { useSettings } from '@/lib/settings';
import { generalEnquiryMessage, openWhatsApp } from '@/lib/whatsapp';

export function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, profile, isAdmin } = useAuth();
  const { settings } = useSettings();
  const [open, setOpen] = useState(false);

  const dashboardHref = isAdmin ? '/admin/dashboard' : '/dashboard';

  return (
    <View
      className="z-50 border-b border-black/[0.06] bg-white/95 backdrop-blur"
      style={Platform.OS === 'web' ? ({ position: 'sticky', top: 0 } as never) : undefined}
    >
      <Container>
        <View className="h-[74px] flex-row items-center justify-between gap-4">
          <Logo onPress={() => router.push('/')} />

          <View className="hidden flex-1 flex-row items-center justify-center gap-7 lg:flex">
            {PUBLIC_NAV.map((item) => {
              const active =
                item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <Pressable
                  key={item.href}
                  onPress={() => router.push(item.href as never)}
                  className="group py-2"
                >
                  <Text
                    variant="small"
                    className={`font-medium ${active ? 'text-navy' : 'text-ink/60'}`}
                  >
                    {item.label}
                  </Text>
                  <View
                    className={`mt-1 h-[2px] rounded-full ${
                      active ? 'bg-gold' : 'bg-transparent group-hover:bg-gold/40'
                    }`}
                  />
                </Pressable>
              );
            })}
          </View>

          <View className="hidden items-center gap-2 md:flex-row md:gap-3 lg:flex">
            {settings.whatsapp ? (
              <Pressable
                accessibilityLabel="Chat on WhatsApp"
                onPress={() => void openWhatsApp(settings.whatsapp, generalEnquiryMessage(settings))}
                className="h-10 w-10 items-center justify-center rounded-full border border-success/25 bg-success/[0.06]"
              >
                <MessageCircle size={17} color="#16A34A" />
              </Pressable>
            ) : null}
            {session ? (
              <Button title={isAdmin ? 'Admin' : 'Dashboard'} variant="outline" size="sm" href={dashboardHref} />
            ) : (
              <Button title="Sign in" variant="ghost" size="sm" href="/login" />
            )}
            <Button title="Book now" size="sm" href="/hire" />
          </View>

          <Pressable
            accessibilityLabel="Open menu"
            onPress={() => setOpen((current) => !current)}
            className="h-10 w-10 items-center justify-center rounded-lg border border-black/10 lg:hidden"
          >
            {open ? <X size={20} color="#101820" /> : <Menu size={20} color="#101820" />}
          </Pressable>
        </View>
      </Container>

      {open ? (
        <View className="border-t border-black/[0.06] bg-white px-5 pb-5 pt-3 lg:hidden">
          <View className="gap-1">
            {PUBLIC_NAV.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <Pressable
                  key={item.href}
                  onPress={() => {
                    setOpen(false);
                    router.push(item.href as never);
                  }}
                  className={`rounded-lg px-3 py-3 ${active ? 'bg-mist' : ''}`}
                >
                  <Text variant="body" className={active ? 'font-semibold' : ''}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View className="mt-4 gap-2">
            {session ? (
              <Button title={isAdmin ? 'Admin dashboard' : 'My dashboard'} href={dashboardHref} fullWidth />
            ) : (
              <Button title="Sign in" variant="outline" href="/login" fullWidth />
            )}
            <Button title="Book a vehicle" variant="secondary" href="/hire" fullWidth />
          </View>
          {profile?.full_name ? (
            <Text variant="caption" tone="muted" className="mt-3 text-center">
              Signed in as {profile.full_name}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

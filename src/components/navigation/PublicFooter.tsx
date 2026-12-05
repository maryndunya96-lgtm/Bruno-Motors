import { useRouter } from 'expo-router';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Container } from '@/components/common/Layout';
import { Logo } from '@/components/common/Logo';
import { Text } from '@/components/common/Text';
import { PUBLIC_NAV } from '@/constants';
import { useSettings } from '@/lib/settings';
import { generalEnquiryMessage, openWhatsApp } from '@/lib/whatsapp';

export function PublicFooter() {
  const router = useRouter();
  const { settings } = useSettings();
  const year = new Date().getFullYear();

  return (
    <View className="bg-navy">
      <Container className="py-14">
        <View className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <View className="gap-4">
            <Logo light />
            <Text variant="small" className="max-w-xs text-white/60">
              Premium vehicle hire, quality cars for sale and trusted automotive repairs in Malawi.
            </Text>
            {settings.whatsapp ? (
              <Pressable
                onPress={() => void openWhatsApp(settings.whatsapp, generalEnquiryMessage(settings))}
                className="flex-row items-center gap-2 self-start rounded-lg bg-success/15 px-3 py-2"
              >
                <MessageCircle size={15} color="#4ADE80" />
                <Text variant="caption" tone="white" className="font-semibold">
                  WhatsApp us
                </Text>
              </Pressable>
            ) : null}
          </View>

          <View className="gap-3">
            <Text variant="label" tone="gold">
              Explore
            </Text>
            {PUBLIC_NAV.map((item) => (
              <Pressable key={item.href} onPress={() => router.push(item.href as never)}>
                <Text variant="small" className="text-white/65 hover:text-white">
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View className="gap-3">
            <Text variant="label" tone="gold">
              Services
            </Text>
            {[
              { label: 'Car hire & rentals', href: '/hire' },
              { label: 'Vehicles for sale', href: '/sales' },
              { label: 'Repairs & maintenance', href: '/repairs' },
              { label: 'Request a quotation', href: '/repairs' },
              { label: 'Customer portal', href: '/dashboard' },
            ].map((item) => (
              <Pressable key={item.label} onPress={() => router.push(item.href as never)}>
                <Text variant="small" className="text-white/65 hover:text-white">
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View className="gap-3">
            <Text variant="label" tone="gold">
              Contact
            </Text>
            {settings.phone ? (
              <ContactRow icon={<Phone size={14} color="#D6A64F" />} value={settings.phone} />
            ) : null}
            {settings.email ? (
              <ContactRow icon={<Mail size={14} color="#D6A64F" />} value={settings.email} />
            ) : null}
            {settings.address ? (
              <ContactRow icon={<MapPin size={14} color="#D6A64F" />} value={settings.address} />
            ) : null}
            {!settings.phone && !settings.email && !settings.address ? (
              <Text variant="small" className="text-white/50">
                Contact details will appear here once configured by the administrator.
              </Text>
            ) : null}
          </View>
        </View>

        <View className="mt-12 flex-col gap-3 border-t border-white/10 pt-6 md:flex-row md:items-center md:justify-between">
          <Text variant="caption" className="text-white/45">
            © {year} {settings.company_name}. All rights reserved.
          </Text>
          <Text variant="caption" className="text-white/45">
            Payments: Cash · Bank transfer · Airtel Money · TNM Mpamba
          </Text>
        </View>
      </Container>
    </View>
  );
}

function ContactRow({ icon, value }: { icon: React.ReactNode; value: string }) {
  return (
    <View className="flex-row items-start gap-2">
      <View className="mt-0.5">{icon}</View>
      <Text variant="small" className="flex-1 text-white/65">
        {value}
      </Text>
    </View>
  );
}

import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react-native';
import { useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Feedback';
import { Input } from '@/components/common/Input';
import { Container, Section, SectionHeading } from '@/components/common/Layout';
import { PageHero } from '@/components/common/PageHero';
import { Text } from '@/components/common/Text';
import { TextArea } from '@/components/common/TextArea';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { useSettings } from '@/lib/settings';
import { openWhatsApp } from '@/lib/whatsapp';

const CONTACT_HERO =
  'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=2000&q=80';

export default function ContactScreen() {
  const { settings } = useSettings();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const send = async () => {
    setNotice(null);
    if (!name.trim() || !message.trim()) {
      setNotice('Please add your name and a short message.');
      return;
    }
    if (!settings.whatsapp) {
      setNotice('WhatsApp is not configured yet. Please use the phone or email details shown.');
      return;
    }
    const text = `Hello ${settings.company_name}, my name is ${name.trim()}${
      phone.trim() ? ` (${phone.trim()})` : ''
    }. ${message.trim()}`;
    const opened = await openWhatsApp(settings.whatsapp, text);
    if (!opened) {
      setNotice('WhatsApp could not be opened. Please use the phone or email details shown.');
      return;
    }
    setNotice('WhatsApp opened with your message. Send it to reach our team.');
    setName('');
    setPhone('');
    setMessage('');
  };

  const contactItems = [
    settings.phone
      ? {
          icon: <Phone size={18} color="#B88A35" />,
          label: 'Call us',
          value: settings.phone,
          onPress: () => void Linking.openURL(`tel:${settings.phone?.replace(/\s/g, '')}`),
        }
      : null,
    settings.whatsapp
      ? {
          icon: <MessageCircle size={18} color="#B88A35" />,
          label: 'WhatsApp',
          value: settings.whatsapp,
          onPress: () => void openWhatsApp(settings.whatsapp, `Hello ${settings.company_name}, I would like to enquire.`),
        }
      : null,
    settings.email
      ? {
          icon: <Mail size={18} color="#B88A35" />,
          label: 'Email',
          value: settings.email,
          onPress: () => void Linking.openURL(`mailto:${settings.email}`),
        }
      : null,
    settings.address
      ? {
          icon: <MapPin size={18} color="#B88A35" />,
          label: 'Visit us',
          value: settings.address,
          onPress: undefined,
        }
      : null,
  ].filter(Boolean) as {
    icon: React.ReactNode;
    label: string;
    value: string;
    onPress?: () => void;
  }[];

  return (
    <View>
      <PageHero
        eyebrow="Contact"
        title="Let’s get you moving."
        description="Questions about a hire, a vehicle for sale or a repair? Reach the Bruno Motor team directly — we will respond as quickly as possible."
        image={CONTACT_HERO}
      />

      <Section>
        <Container>
          <View className="flex-col gap-10 lg:flex-row">
            <View className="flex-1 gap-6">
              <SectionHeading
                eyebrow="Reach us"
                title="Direct contact details."
                subtitle="These details are managed by our administrator, so they are always current."
              />

              {contactItems.length ? (
                <View className="gap-3">
                  {contactItems.map((item) => (
                    <Pressable
                      key={item.label}
                      onPress={item.onPress}
                      className="flex-row items-center gap-4 rounded-xl border border-black/[0.06] bg-white p-4 hover:border-gold/40"
                    >
                      <View className="h-11 w-11 items-center justify-center rounded-lg bg-gold/10">
                        {item.icon}
                      </View>
                      <View className="flex-1">
                        <Text variant="caption" tone="muted">
                          {item.label}
                        </Text>
                        <Text variant="small" className="font-semibold">
                          {item.value}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              ) : (
                <Notice
                  tone="warning"
                  message="Contact details have not been configured yet. An administrator can add them under Company Settings."
                />
              )}

              <View className="gap-3 rounded-xl bg-mist p-5">
                <Text variant="small" className="font-semibold">
                  Need a quotation?
                </Text>
                <Text variant="small" tone="muted">
                  For repairs, include your vehicle registration, make, model and a description of
                  the problem. For hire, tell us your dates and preferred vehicle.
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  <Button title="Book a repair" variant="outline" size="sm" href="/repairs" />
                  <Button title="Browse hire fleet" variant="outline" size="sm" href="/hire" />
                </View>
              </View>
            </View>

            <View className="flex-1">
              <View className="gap-4 rounded-2xl border border-black/[0.07] bg-white p-6">
                <View className="gap-1">
                  <Text variant="label" tone="gold">
                    Send a message
                  </Text>
                  <Text variant="h3">We will take it from here.</Text>
                  <Text variant="caption" tone="soft">
                    This form opens WhatsApp with your message ready to send to our team.
                  </Text>
                </View>

                {notice ? <Notice tone="info" message={notice} /> : null}

                <Input label="Your name" placeholder="Full name" value={name} onChangeText={setName} required />
                <Input
                  label="Phone number (optional)"
                  placeholder="+265 999 000 000"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />
                <TextArea
                  label="Message"
                  placeholder="Tell us what you need…"
                  value={message}
                  onChangeText={setMessage}
                  required
                />
                <Button title="Send via WhatsApp" size="lg" fullWidth onPress={() => void send()} />
                <WhatsAppButton message={`Hello ${settings.company_name}, I would like to enquire.`} label="Open WhatsApp directly" />
              </View>
            </View>
          </View>
        </Container>
      </Section>
    </View>
  );
}

import { Image } from 'expo-image';
import { Award, HeartHandshake, MapPin, ShieldCheck, Wrench } from 'lucide-react-native';
import { View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Container, Grid, Section, SectionHeading } from '@/components/common/Layout';
import { PageHero } from '@/components/common/PageHero';
import { Text } from '@/components/common/Text';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { useSettings } from '@/lib/settings';
import { generalEnquiryMessage } from '@/lib/whatsapp';

const ABOUT_IMAGE =
  'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1600&q=80';

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Safety first',
    body: 'Vehicles are inspected and maintained before they are hired or sold. Repairs are done properly, not patched over.',
  },
  {
    icon: HeartHandshake,
    title: 'Honest dealing',
    body: 'Clear pricing, documented payments and straight answers. If something is not right, we tell you before you commit.',
  },
  {
    icon: Wrench,
    title: 'Practical expertise',
    body: 'Our workshop team works on the vehicles Malawians drive every day — from sedans to pickups and minibuses.',
  },
  {
    icon: Award,
    title: 'Personal service',
    body: 'One team handles your hire, purchase and repair needs, so you are never passed between departments.',
  },
];

export default function AboutScreen() {
  const { settings } = useSettings();

  return (
    <View>
      <PageHero
        eyebrow="About Bruno Motor"
        title="A motoring partner built for Malawi."
        description="Bruno Motor brings vehicle hire, vehicle sales and workshop services together under one roof, with a simple promise: drive with confidence."
        image={ABOUT_IMAGE}
      />

      <Section>
        <Container>
          <View className="flex-col gap-10 lg:flex-row lg:items-center">
            <View className="flex-1 gap-5">
              <SectionHeading
                eyebrow="Our story"
                title="One standard across every service."
                subtitle="We started with a straightforward observation: customers want vehicles they can trust and people who answer when they call."
              />
              <Text variant="body" tone="muted">
                Bruno Motor serves individuals, families and businesses across Malawi. Our hire
                fleet supports business travel, airport transfers and family journeys. Our
                showroom helps customers buy with confidence. Our workshop keeps vehicles on the
                road with diagnostics, servicing and repairs.
              </Text>
              <Text variant="body" tone="muted">
                Every booking, enquiry and repair request is tracked in this platform. That means
                you can see the status of your request, your quotation and your payment history at
                any time — and our team can respond faster.
              </Text>
              <View className="flex-row flex-wrap gap-3">
                <Button title="Browse vehicles" href="/sales" />
                <Button title="Talk to us" variant="outline" href="/contact" />
              </View>
            </View>
            <View className="h-[300px] flex-1 overflow-hidden rounded-2xl bg-mist lg:h-[420px]">
              <Image
                source={{ uri: ABOUT_IMAGE }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
                transition={250}
              />
            </View>
          </View>
        </Container>
      </Section>

      <Section tone="mist">
        <Container>
          <SectionHeading
            eyebrow="What guides us"
            title="Values you can see on the road."
            align="center"
          />
          <Grid columns={2} gap="gap-5">
            {VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <View key={value.title} className="gap-3 rounded-2xl border border-black/[0.06] bg-white p-6">
                  <View className="h-11 w-11 items-center justify-center rounded-lg bg-gold/15">
                    <Icon size={20} color="#B88A35" />
                  </View>
                  <Text variant="h4">{value.title}</Text>
                  <Text variant="small" tone="muted">
                    {value.body}
                  </Text>
                </View>
              );
            })}
          </Grid>
        </Container>
      </Section>

      <Section>
        <Container>
          <View className="flex-col gap-6 rounded-2xl border border-black/[0.07] bg-white p-6 md:flex-row md:items-center md:justify-between md:p-10">
            <View className="max-w-2xl gap-3">
              <Text variant="label" tone="gold">
                Where we work
              </Text>
              <Text variant="h3">Serving customers across Malawi.</Text>
              <Text variant="body" tone="muted">
                Our hire and sales operations support Lilongwe, Blantyre and Mzuzu, with
                arrangements for airport transfers and upcountry trips. Workshop appointments are
                scheduled with our team.
              </Text>
              <View className="flex-row flex-wrap gap-4 pt-1">
                {['Lilongwe', 'Blantyre', 'Mzuzu'].map((city) => (
                  <View key={city} className="flex-row items-center gap-1.5">
                    <MapPin size={14} color="#B88A35" />
                    <Text variant="small" tone="muted">
                      {city}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
            <View className="gap-3">
              <WhatsAppButton message={generalEnquiryMessage(settings)} label="Chat with Bruno Motor" />
              <Button title="Contact details" variant="outline" href="/contact" />
            </View>
          </View>
        </Container>
      </Section>
    </View>
  );
}

import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CarFront,
  Clock,
  Search,
  ShieldCheck,
  Star,
  Wrench,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, LoadingState } from '@/components/common/Feedback';
import { Container, Grid, Section, SectionHeading } from '@/components/common/Layout';
import { Text } from '@/components/common/Text';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { VehicleCard } from '@/components/vehicles/VehicleCard';
import { HERO_IMAGE } from '@/constants';
import { useAsync } from '@/hooks/useAsync';
import { useAuth } from '@/lib/auth';
import { useSettings } from '@/lib/settings';
import { generalEnquiryMessage } from '@/lib/whatsapp';
import { listPublishedReviews } from '@/services/reviewService';
import { listFeaturedVehicles } from '@/services/vehicleService';

const SERVICES = [
  {
    eyebrow: 'Module 01',
    title: 'Car hire & rentals',
    description:
      'Self-drive and chauffeur-driven vehicles for business travel, airport transfers, weddings and upcountry trips.',
    href: '/hire',
    image:
      'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80',
    cta: 'Browse hire fleet',
  },
  {
    eyebrow: 'Module 02',
    title: 'Vehicles for sale',
    description:
      'Carefully selected sedans, SUVs and pickups with transparent pricing, full specifications and viewing appointments.',
    href: '/sales',
    image:
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80',
    cta: 'View cars for sale',
  },
  {
    eyebrow: 'Module 03',
    title: 'Repairs & maintenance',
    description:
      'Diagnostics, servicing, brakes, tyres, suspension and electrical work delivered by an experienced workshop team.',
    href: '/repairs',
    image:
      'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1200&q=80',
    cta: 'Book a repair',
  },
];

const REASONS = [
  {
    icon: ShieldCheck,
    title: 'Verified, road-ready vehicles',
    body: 'Every hire vehicle is serviced and inspected before it leaves our yard.',
  },
  {
    icon: BadgeCheck,
    title: 'Transparent MWK pricing',
    body: 'Clear daily rates, selling prices and quotations — no hidden charges.',
  },
  {
    icon: Clock,
    title: 'Fast, personal service',
    body: 'A dedicated team responds to bookings, enquiries and repair requests quickly.',
  },
  {
    icon: Banknote,
    title: 'Secure manual payments',
    body: 'Cash, bank transfer, Airtel Money and TNM Mpamba, each verified by our finance team.',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Choose your service',
    body: 'Browse the hire fleet, vehicles for sale or workshop services and pick what you need.',
  },
  {
    number: '02',
    title: 'Submit your request',
    body: 'Create a free account, send a booking, purchase enquiry or repair request in minutes.',
  },
  {
    number: '03',
    title: 'Drive with confidence',
    body: 'Track approvals, quotations and payments in your dashboard while we handle the rest.',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { settings } = useSettings();
  const { session, isAdmin } = useAuth();
  const [purpose, setPurpose] = useState<'hire' | 'sale'>('hire');
  const [term, setTerm] = useState('');

  const { data: featured, loading } = useAsync(() => listFeaturedVehicles(6), []);
  const { data: reviews } = useAsync(() => listPublishedReviews(4), []);

  const runSearch = () => {
    const path = purpose === 'hire' ? '/hire' : '/sales';
    router.push((term.trim() ? `${path}?search=${encodeURIComponent(term.trim())}` : path) as never);
  };

  return (
    <View>
      <View className="relative overflow-hidden bg-navy pb-24">
        <Image
          source={{ uri: HERO_IMAGE }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={300}
        />
        <LinearGradient
          colors={['rgba(16,24,32,0.96)', 'rgba(16,24,32,0.72)', 'rgba(16,24,32,0.88)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <Container className="pb-16 pt-16 md:pb-24 md:pt-24">
          <View className="max-w-3xl gap-5">
            <View className="flex-row items-center gap-2">
              <View className="h-px w-8 bg-gold" />
              <Text variant="label" tone="gold">
                Car hire · Vehicle sales · Repairs
              </Text>
            </View>
            <Text variant="display" tone="white" className="max-w-2xl">
              Your Journey. Our Priority.
            </Text>
            <Text variant="bodyLg" className="max-w-xl text-white/70">
              Premium vehicle hire, quality cars for sale and trusted automotive repairs — all from
              one team in Malawi. Drive with confidence, every kilometre.
            </Text>
            <View className="mt-2 flex-col gap-3 sm:flex-row">
              <Button title="Explore vehicles" size="lg" href="/sales" />
              <Button
                title="Hire a car"
                size="lg"
                variant="light"
                href="/hire"
                icon={<CarFront size={18} color="#101820" />}
              />
              <Button
                title="Book a repair"
                size="lg"
                variant="outline"
                href="/repairs"
                icon={<Wrench size={18} color="#FFFFFF" />}
                className="border-white/25"
              />
            </View>

            <View className="mt-4 flex-row flex-wrap gap-x-6 gap-y-2">
              {['Serviced fleet', 'Verified payments', 'Licensed workshop'].map((item) => (
                <View key={item} className="flex-row items-center gap-1.5">
                  <BadgeCheck size={14} color="#D6A64F" />
                  <Text variant="caption" className="text-white/55">
                    {item}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </Container>
      </View>

      <Container className="relative z-10 -mt-14">
        <View
          className="rounded-2xl border border-black/[0.06] bg-white p-4 md:p-5"
          style={{
            shadowColor: '#101820',
            shadowOpacity: 0.12,
            shadowRadius: 30,
            shadowOffset: { width: 0, height: 14 },
            elevation: 6,
          }}
        >
          <View className="flex-row gap-2">
            {(
              [
                { value: 'hire', label: 'Hire a vehicle' },
                { value: 'sale', label: 'Buy a vehicle' },
              ] as const
            ).map((option) => (
              <Pressable
                key={option.value}
                onPress={() => setPurpose(option.value)}
                className={`rounded-lg px-4 py-2 ${
                  purpose === option.value ? 'bg-navy' : 'bg-mist'
                }`}
              >
                <Text
                  variant="small"
                  tone={purpose === option.value ? 'white' : 'muted'}
                  className="font-semibold"
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <View className="mt-3 flex-col gap-2 md:flex-row">
            <View className="flex-1 flex-row items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5">
              <Search size={17} color="#9AA1AA" />
              <TextInput
                value={term}
                onChangeText={setTerm}
                placeholder="Search by make or model, e.g. Toyota Prado"
                placeholderTextColor="#9AA1AA"
                className="flex-1 py-3 text-[15px] text-ink"
                onSubmitEditing={runSearch}
                returnKeyType="search"
              />
            </View>
            <Button title="Search vehicles" size="md" onPress={runSearch} />
          </View>
        </View>
      </Container>

      <Section>
        <Container>
          <SectionHeading
            eyebrow="Featured vehicles"
            title="A fleet worth arriving in."
            subtitle="A selection of vehicles currently available for hire or purchase. Every listing is managed live from our inventory."
            action={
              <Button
                title="View all vehicles"
                variant="outline"
                size="sm"
                href="/sales"
                iconRight={<ArrowRight size={15} color="#20252B" />}
              />
            }
          />
          <View className="mt-8">
            {loading ? (
              <LoadingState label="Loading featured vehicles…" />
            ) : featured && featured.length > 0 ? (
              <Grid columns={3}>
                {featured.map((vehicle) => (
                  <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    context={vehicle.purpose === 'sale' ? 'sale' : 'hire'}
                  />
                ))}
              </Grid>
            ) : (
              <EmptyState
                icon={<CarFront size={28} color="#6B7280" />}
                title="New stock is on the way"
                description="Our next vehicles are being prepared for listing. Talk to us about current availability or place a specific request."
                action={<WhatsAppButton message={generalEnquiryMessage(settings)} />}
              />
            )}
          </View>
        </Container>
      </Section>

      <Section tone="mist">
        <Container>
          <SectionHeading
            eyebrow="What we do"
            title="Three services. One standard."
            subtitle="Whether you need wheels for the week, your next vehicle or a trusted workshop, Bruno Motor has you covered."
          />
          <View className="mt-8 gap-5">
            {SERVICES.map((service) => (
              <Pressable
                key={service.href}
                onPress={() => router.push(service.href as never)}
                className="group overflow-hidden rounded-2xl border border-black/[0.06] bg-white hover:border-gold/50 lg:flex-row"
              >
                <View className="h-52 w-full overflow-hidden bg-mist lg:h-auto lg:w-[42%]">
                  <Image
                    source={{ uri: service.image }}
                    style={{ width: '100%', height: '100%' }}
                    contentFit="cover"
                    transition={200}
                  />
                </View>
                <View className="flex-1 gap-3 p-6 md:p-8">
                  <Text variant="label" tone="gold">
                    {service.eyebrow}
                  </Text>
                  <Text variant="h3">{service.title}</Text>
                  <Text variant="body" tone="muted" className="max-w-xl">
                    {service.description}
                  </Text>
                  <View className="mt-1 flex-row items-center gap-2">
                    <Text variant="small" tone="navy" className="font-semibold">
                      {service.cta}
                    </Text>
                    <ArrowRight size={15} color="#D6A64F" />
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        </Container>
      </Section>

      <Section>
        <Container>
          <View className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
            <View className="gap-5">
              <SectionHeading
                eyebrow="Why Bruno Motor"
                title="Built on trust, not shortcuts."
                subtitle="We run a disciplined operation: inspected vehicles, documented payments and a team that answers the phone."
              />
              <View className="gap-5">
                {REASONS.map((reason) => {
                  const Icon = reason.icon;
                  return (
                    <View key={reason.title} className="flex-row gap-3">
                      <View className="h-10 w-10 items-center justify-center rounded-lg bg-gold/15">
                        <Icon size={18} color="#B88A35" />
                      </View>
                      <View className="flex-1 gap-0.5">
                        <Text variant="small" className="font-semibold">
                          {reason.title}
                        </Text>
                        <Text variant="small" tone="muted">
                          {reason.body}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>

            <View className="gap-5 rounded-2xl bg-mist p-6 md:p-8">
              <SectionHeading eyebrow="How it works" title="From request to road." />
              <View className="gap-5">
                {STEPS.map((step) => (
                  <View key={step.number} className="flex-row gap-4">
                    <Text variant="h3" tone="gold" className="w-10">
                      {step.number}
                    </Text>
                    <View className="flex-1 gap-1 border-b border-black/[0.06] pb-4">
                      <Text variant="small" className="font-semibold">
                        {step.title}
                      </Text>
                      <Text variant="small" tone="muted">
                        {step.body}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
              <Button
                title={session ? (isAdmin ? 'Open admin dashboard' : 'Go to my dashboard') : 'Create a free account'}
                href={session ? (isAdmin ? '/admin/dashboard' : '/dashboard') : '/register'}
                iconRight={<ArrowRight size={16} color="#101820" />}
              />
            </View>
          </View>
        </Container>
      </Section>

      {reviews && reviews.length > 0 ? (
        <Section tone="mist">
          <Container>
            <SectionHeading
              eyebrow="Customer testimonials"
              title="Experiences from the road."
              subtitle="Reviews published by our customers after completing a rental, purchase or repair."
              align="center"
            />
            <View className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
              {reviews.map((review) => (
                <View
                  key={review.id}
                  className="gap-3 rounded-2xl border border-black/[0.06] bg-white p-6"
                >
                  <View className="flex-row gap-0.5">
                    {Array.from({ length: review.rating }).map((_, index) => (
                      <Star key={index} size={14} color="#D6A64F" fill="#D6A64F" />
                    ))}
                  </View>
                  <Text variant="body" className="italic">
                    “{review.comment}”
                  </Text>
                  <Text variant="caption" tone="soft">
                    Verified Bruno Motor customer
                  </Text>
                </View>
              ))}
            </View>
          </Container>
        </Section>
      ) : null}

      <View className="bg-navy">
        <Container className="py-14 md:py-16">
          <View className="flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <View className="max-w-2xl gap-3">
              <Text variant="label" tone="gold">
                Ready when you are
              </Text>
              <Text variant="h2" tone="white">
                Speak to the Bruno Motor team.
              </Text>
              <Text variant="body" className="max-w-xl text-white/60">
                Tell us what you need — a vehicle for the weekend, a car to buy or a workshop
                appointment. We will confirm availability and pricing directly.
              </Text>
            </View>
            <View className="flex-col gap-3 sm:flex-row">
              <WhatsAppButton
                message={generalEnquiryMessage(settings)}
                label="Chat on WhatsApp"
                variant="solid"
                className="px-6 py-4"
              />
              <Button title="Contact us" size="lg" variant="outline" href="/contact" className="border-white/25" />
            </View>
          </View>
        </Container>
      </View>
    </View>
  );
}

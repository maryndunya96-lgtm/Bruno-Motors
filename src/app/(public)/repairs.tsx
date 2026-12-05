import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Clock, Wrench } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Platform, Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { Input } from '@/components/common/Input';
import { Container, Grid, Section, SectionHeading } from '@/components/common/Layout';
import { PageHero } from '@/components/common/PageHero';
import { Select } from '@/components/common/Select';
import { Text } from '@/components/common/Text';
import { TextArea } from '@/components/common/TextArea';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { DateField } from '@/components/common/DateField';
import { ImagePickerField } from '@/components/forms/ImagePickerField';
import { DEFAULT_SERVICE_IMAGES, SERVICE_IMAGES } from '@/constants';
import { useAsync } from '@/hooks/useAsync';
import { useAuth } from '@/lib/auth';
import { formatCurrency, todayISO } from '@/lib/format';
import { useSettings } from '@/lib/settings';
import { repairRequestSchema, type RepairRequestInput } from '@/lib/validations';
import { generalEnquiryMessage } from '@/lib/whatsapp';
import { createRepairRequest, listServices } from '@/services/repairService';
import type { Service } from '@/types';
import type { PickedImage } from '@/lib/images';

const REPAIR_HERO =
  'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=2000&q=80';

export default function RepairsScreen() {
  const { settings } = useSettings();
  const [selectedService, setSelectedService] = useState<string>('');
  const { data: services, loading, error, refresh } = useAsync(() => listServices(), []);

  const chooseService = (service: Service) => {
    setSelectedService(service.id);
    if (Platform.OS === 'web') {
      (globalThis as unknown as { document?: { getElementById: (id: string) => { scrollIntoView: (options: { behavior: string }) => void } | null } }).document
        ?.getElementById('repair-form')
        ?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <View>
      <PageHero
        eyebrow="Repairs & maintenance"
        title="A workshop that treats your car like ours."
        description="From routine servicing to diagnostics and major repairs, our team keeps your vehicle safe, reliable and ready for the road."
        image={REPAIR_HERO}
      >
        <View className="mt-3 flex-row flex-wrap gap-3">
          <Button title="Request a repair" href="#repair-form" />
          <WhatsAppButton message={generalEnquiryMessage(settings)} label="Talk to the workshop" />
        </View>
      </PageHero>

      <Section>
        <Container>
          <SectionHeading
            eyebrow="Our services"
            title="Everything your vehicle needs."
            subtitle="Select a service to start a repair request. Quotations are provided before any work is approved."
          />

          <View className="mt-8">
            {loading ? (
              <LoadingState label="Loading workshop services…" />
            ) : error ? (
              <ErrorState message={error} action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />} />
            ) : services && services.length > 0 ? (
              <Grid columns={3}>
                {services.map((service, index) => {
                  const image =
                    service.image_url ??
                    SERVICE_IMAGES[service.slug] ??
                    DEFAULT_SERVICE_IMAGES[index % DEFAULT_SERVICE_IMAGES.length];
                  return (
                    <View
                      key={service.id}
                      className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white"
                    >
                      <View className="h-40 w-full overflow-hidden bg-mist">
                        <Image
                          source={{ uri: image }}
                          style={{ width: '100%', height: '100%' }}
                          contentFit="cover"
                          transition={200}
                        />
                      </View>
                      <View className="flex-1 gap-2 p-5">
                        <Text variant="h4">{service.name}</Text>
                        <Text variant="small" tone="muted" className="flex-1">
                          {service.description}
                        </Text>
                        <View className="mt-1 flex-row flex-wrap items-center gap-3">
                          {service.base_price_from ? (
                            <Text variant="caption" tone="navy" className="font-semibold">
                              From {formatCurrency(service.base_price_from)}
                            </Text>
                          ) : null}
                          {service.estimated_duration ? (
                            <View className="flex-row items-center gap-1">
                              <Clock size={12} color="#6B7280" />
                              <Text variant="caption" tone="soft">
                                {service.estimated_duration}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <Button
                          title="Book this service"
                          variant="outline"
                          size="sm"
                          onPress={() => chooseService(service)}
                        />
                      </View>
                    </View>
                  );
                })}
              </Grid>
            ) : (
              <EmptyState
                icon={<Wrench size={28} color="#6B7280" />}
                title="Workshop services are being updated"
                description="Contact us directly to discuss a repair or maintenance request."
                action={<WhatsAppButton message={generalEnquiryMessage(settings)} />}
              />
            )}
          </View>
        </Container>
      </Section>

      <Section tone="mist">
        <Container>
          <View className="flex-col gap-8 lg:flex-row" id="repair-form">
            <View className="flex-1 gap-4">
              <SectionHeading
                eyebrow="Request a repair"
                title="Tell us what is happening."
                subtitle="Describe the problem, upload photos if you have them, and choose a preferred date. We will review the request and send a quotation."
              />
              <View className="gap-3 rounded-xl border border-black/[0.06] bg-white p-5">
                <Text variant="small" className="font-semibold">
                  How repairs work
                </Text>
                {[
                  'Submit your request with as much detail as possible.',
                  'We review the vehicle information and send a quotation.',
                  'Once approved, our workshop schedules the work.',
                  'Track progress and pay only through verified channels.',
                ].map((step, index) => (
                  <View key={step} className="flex-row gap-3">
                    <Text variant="small" tone="gold" className="font-semibold">
                      0{index + 1}
                    </Text>
                    <Text variant="small" tone="muted" className="flex-1">
                      {step}
                    </Text>
                  </View>
                ))}
              </View>
              <WhatsAppButton message={generalEnquiryMessage(settings)} label="Ask a question first" />
            </View>

            <View className="flex-1">
              <RepairForm
                services={services ?? []}
                selectedService={selectedService}
                onServiceChange={setSelectedService}
              />
            </View>
          </View>
        </Container>
      </Section>
    </View>
  );
}

function RepairForm({
  services,
  selectedService,
  onServiceChange,
}: {
  services: Service[];
  selectedService: string;
  onServiceChange: (value: string) => void;
}) {
  const router = useRouter();
  const { session } = useAuth();
  const [images, setImages] = useState<PickedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [uploadWarning, setUploadWarning] = useState<string | null>(null);

  const { control, handleSubmit, reset, formState } = useForm<RepairRequestInput>({
    resolver: zodResolver(repairRequestSchema),
    defaultValues: {
      service_id: selectedService,
      vehicle_registration: '',
      vehicle_make: '',
      vehicle_model: '',
      description: '',
      preferred_date: todayISO(),
    },
  });

  const submit = handleSubmit(async (values) => {
    if (!session?.user) {
      router.push(`/login?redirect=${encodeURIComponent('/repairs')}` as never);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const result = await createRepairRequest(
        {
          serviceId: values.service_id,
          vehicleRegistration: values.vehicle_registration,
          vehicleMake: values.vehicle_make,
          vehicleModel: values.vehicle_model,
          description: values.description,
          preferredDate: values.preferred_date,
        },
        session.user.id,
        images
      );
      setReference(result.repair.reference);
      setUploadWarning(
        result.uploadErrors.length
          ? 'Your request was saved, but some photos could not be uploaded. Our team may ask you to resend them.'
          : null
      );
      setImages([]);
      reset({
        service_id: values.service_id,
        vehicle_registration: '',
        vehicle_make: '',
        vehicle_model: '',
        description: '',
        preferred_date: todayISO(),
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Your repair request could not be submitted.');
    } finally {
      setSubmitting(false);
    }
  });

  if (reference) {
    return (
      <View className="gap-4 rounded-2xl border border-success/25 bg-white p-6">
        <Notice
          tone="success"
          title="Repair request received"
          message={`Reference ${reference}. We will review your request and send a quotation. You can track progress in My repairs.`}
        />
        {uploadWarning ? <Notice tone="warning" message={uploadWarning} /> : null}
        <Button title="View my repairs" href="/my-repairs" fullWidth />
        <Button title="Submit another request" variant="outline" onPress={() => setReference(null)} fullWidth />
      </View>
    );
  }

  return (
    <View className="gap-4 rounded-2xl border border-black/[0.07] bg-white p-5 md:p-6">
      <View className="gap-1">
        <Text variant="label" tone="gold">
          Repair request
        </Text>
        <Text variant="h3">Book your vehicle in</Text>
      </View>

      {!session ? (
        <Notice
          tone="info"
          title="Sign in to submit"
          message="Repair requests are linked to your customer account so you can track quotations and progress."
          action={
            <View className="mt-2 gap-2">
              <Button title="Sign in" size="sm" href={`/login?redirect=${encodeURIComponent('/repairs')}`} />
              <Button title="Create account" size="sm" variant="outline" href="/register" />
            </View>
          }
        />
      ) : null}

      {error ? <Notice tone="error" message={error} /> : null}

      <View className={session ? 'gap-4' : 'gap-4 opacity-50'}>
        <Controller
          control={control}
          name="service_id"
          render={({ field, fieldState }) => (
            <Select
              label="Service required"
              value={field.value || selectedService}
              onChange={(value) => {
                field.onChange(value);
                onServiceChange(value);
              }}
              options={services.map((service) => ({
                value: service.id,
                label: service.name,
                description: service.estimated_duration ?? undefined,
              }))}
              placeholder="Choose a service"
              error={fieldState.error?.message}
              required
            />
          )}
        />

        <View className="flex-row gap-3">
          <Controller
            control={control}
            name="vehicle_registration"
            render={({ field, fieldState }) => (
              <Input
                label="Registration"
                placeholder="e.g. LL 1234"
                autoCapitalize="characters"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                containerClassName="flex-1"
                required
              />
            )}
          />
          <Controller
            control={control}
            name="vehicle_make"
            render={({ field, fieldState }) => (
              <Input
                label="Make"
                placeholder="Toyota"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                containerClassName="flex-1"
                required
              />
            )}
          />
        </View>

        <Controller
          control={control}
          name="vehicle_model"
          render={({ field, fieldState }) => (
            <Input
              label="Model"
              placeholder="e.g. Hilux"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="preferred_date"
          render={({ field, fieldState }) => (
            <DateField
              label="Preferred appointment date"
              value={field.value}
              onChange={field.onChange}
              min={todayISO()}
              error={fieldState.error?.message}
              required
            />
          )}
        />

        <Controller
          control={control}
          name="description"
          render={({ field, fieldState }) => (
            <TextArea
              label="Describe the problem"
              placeholder="What have you noticed? When did it start? Any warning lights or noises?"
              value={field.value}
              onChangeText={field.onChange}
              error={fieldState.error?.message}
              required
            />
          )}
        />

        <ImagePickerField assets={images} onChange={setImages} />

        <Button
          title={session ? 'Submit repair request' : 'Sign in to submit'}
          size="lg"
          fullWidth
          loading={submitting || formState.isSubmitting}
          disabled={!session || services.length === 0}
          onPress={() => void submit()}
        />
        <Text variant="caption" tone="soft" className="text-center">
          A quotation will be sent before work begins. No payment is taken through this form.
        </Text>
      </View>
    </View>
  );
}

import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Check, Clock, ImageOff, Wrench } from 'lucide-react-native';
import { View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { Divider } from '@/components/common/Layout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Text } from '@/components/common/Text';
import { WhatsAppButton } from '@/components/common/WhatsAppButton';
import { REPAIR_STATUS } from '@/constants';
import { useAsync } from '@/hooks/useAsync';
import { useAuth } from '@/lib/auth';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/format';
import { repairMessage } from '@/lib/whatsapp';
import { getMyRepair } from '@/services/repairService';
import type { RepairStatus } from '@/types/database';

const TIMELINE: RepairStatus[] = ['pending', 'quoted', 'approved', 'in_progress', 'completed'];

export default function RepairDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { profile } = useAuth();

  const { data, loading, error, refresh } = useAsync(
    () =>
      profile?.id && typeof id === 'string'
        ? getMyRepair(id, profile.id)
        : Promise.resolve(null),
    [id, profile?.id]
  );

  if (loading) return <LoadingState label="Loading repair details…" />;
  if (error)
    return (
      <ErrorState
        message={error}
        action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />}
      />
    );
  if (!data)
    return (
      <EmptyState
        icon={<Wrench size={28} color="#6B7280" />}
        title="Repair request not found"
        description="This request may have been removed or belongs to another account."
        action={<Button title="Back to my repairs" href="/my-repairs" />}
      />
    );

  const currentIndex = TIMELINE.indexOf(data.status);
  const cancelled = data.status === 'cancelled';

  return (
    <View className="gap-5">
      <Button
        title="Back to my repairs"
        variant="ghost"
        size="sm"
        onPress={() => router.push('/my-repairs' as never)}
        icon={<ArrowLeft size={15} color="#20252B" />}
      />

      <View className="flex-col gap-4 rounded-2xl border border-black/[0.07] bg-white p-5 md:flex-row md:items-start md:justify-between">
        <View className="flex-1 gap-1.5">
          <View className="flex-row flex-wrap items-center gap-2">
            <Text variant="h3">{data.service?.name ?? 'Repair service'}</Text>
            <StatusBadge kind="repair" status={data.status} />
          </View>
          <Text variant="caption" tone="muted">
            {data.reference} · Submitted {formatDateTime(data.created_at)}
          </Text>
          <Text variant="body" tone="muted">
            {data.vehicle_make} {data.vehicle_model} · {data.vehicle_registration}
          </Text>
          <Text variant="small" tone="soft">
            Preferred appointment: {formatDate(data.preferred_date)}
          </Text>
        </View>
        <View className="gap-2">
          <WhatsAppButton
            message={repairMessage(data.reference)}
            label="Follow up on WhatsApp"
            variant="outline"
          />
          {['quoted', 'approved', 'in_progress', 'completed'].includes(data.status) ? (
            <Button title="Make a payment" variant="secondary" size="sm" href="/payments" />
          ) : null}
        </View>
      </View>

      <View className="flex-col gap-5 xl:flex-row">
        <View className="flex-1 gap-5">
          <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
            <Text variant="h4">Progress</Text>
            {cancelled ? (
              <Notice
                tone="error"
                title="Request cancelled"
                message="This repair request was cancelled. You can submit a new request at any time."
              />
            ) : (
              <View className="gap-0">
                {TIMELINE.map((step, index) => {
                  const done = currentIndex >= index;
                  const isLast = index === TIMELINE.length - 1;
                  return (
                    <View key={step} className="flex-row gap-3">
                      <View className="items-center">
                        <View
                          className={`h-7 w-7 items-center justify-center rounded-full border ${
                            done
                              ? 'border-success bg-success'
                              : 'border-black/15 bg-white'
                          }`}
                        >
                          {done ? (
                            <Check size={13} color="#FFFFFF" />
                          ) : (
                            <Clock size={12} color="#9AA1AA" />
                          )}
                        </View>
                        {!isLast ? (
                          <View
                            className={`w-px flex-1 ${
                              currentIndex > index ? 'bg-success' : 'bg-black/10'
                            }`}
                            style={{ minHeight: 26 }}
                          />
                        ) : null}
                      </View>
                      <View className="flex-1 pb-5">
                        <Text
                          variant="small"
                          className={done ? 'font-semibold' : 'text-ink/50'}
                        >
                          {REPAIR_STATUS[step].label}
                        </Text>
                        {step === 'quoted' && data.quotation_amount ? (
                          <Text variant="caption" tone="muted">
                            Quotation of {formatCurrency(data.quotation_amount)} issued
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
            <Text variant="h4">Reported problem</Text>
            <Text variant="small" tone="muted">
              {data.description}
            </Text>
            {data.quotation_notes ? (
              <>
                <Divider />
                <Text variant="small" className="font-semibold">
                  Quotation notes
                </Text>
                <Text variant="small" tone="muted">
                  {data.quotation_notes}
                </Text>
              </>
            ) : null}
          </View>

          <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
            <Text variant="h4">Photos you shared</Text>
            {data.images.length === 0 ? (
              <View className="flex-row items-center gap-2">
                <ImageOff size={16} color="#9AA1AA" />
                <Text variant="small" tone="muted">
                  No photos were attached to this request.
                </Text>
              </View>
            ) : (
              <View className="flex-row flex-wrap gap-3">
                {data.images.map((image) => (
                  <View
                    key={image.id}
                    className="h-32 w-40 overflow-hidden rounded-xl border border-black/[0.06] bg-mist"
                  >
                    {image.url ? (
                      <Image
                        source={{ uri: image.url }}
                        style={{ width: '100%', height: '100%' }}
                        contentFit="cover"
                      />
                    ) : (
                      <View className="flex-1 items-center justify-center">
                        <ImageOff size={18} color="#9AA1AA" />
                      </View>
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        <View className="w-full gap-4 xl:w-[340px]">
          {data.quotation_amount ? (
            <View className="gap-3 rounded-2xl bg-navy p-5">
              <Text variant="label" className="text-gold">
                Quotation
              </Text>
              <Text variant="h2" tone="white">
                {formatCurrency(data.quotation_amount)}
              </Text>
              <Text variant="caption" className="text-white/55">
                {data.status === 'quoted'
                  ? 'Review the quotation and contact us to approve the work.'
                  : 'This quotation has been approved for your repair.'}
              </Text>
              <Button title="Make a payment" href="/payments" fullWidth />
            </View>
          ) : (
            <Notice
              tone="info"
              title="Awaiting quotation"
              message="Our workshop is reviewing your request. You will be notified when a quotation is ready."
            />
          )}

          <View className="gap-2 rounded-2xl border border-black/[0.07] bg-white p-5">
            <Text variant="h4">Need to change something?</Text>
            <Text variant="small" tone="muted">
              Contact the workshop with your reference so we can update your request before work
              begins.
            </Text>
            <WhatsAppButton message={repairMessage(data.reference)} label="Message the workshop" />
            <Button title="Call the office" variant="ghost" size="sm" href="/contact" />
          </View>
        </View>
      </View>
    </View>
  );
}

import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ImagePlus, Star, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingState, Notice } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { Text } from '@/components/common/Text';
import { ImagePickerField } from '@/components/forms/ImagePickerField';
import { VehicleForm } from '@/components/forms/VehicleForm';
import { useAsync } from '@/hooks/useAsync';
import { confirmAction } from '@/lib/confirm';
import type { PickedImage } from '@/lib/images';
import type { VehicleInput } from '@/lib/validations';
import {
  deleteVehicle,
  deleteVehicleImage,
  getAdminVehicle,
  setPrimaryVehicleImage,
  updateVehicle,
  uploadVehicleImages,
} from '@/services/vehicleService';

export default function EditVehicleScreen() {
  const { id, uploadError } = useLocalSearchParams<{ id: string; uploadError?: string }>();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [assets, setAssets] = useState<PickedImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [busyImageId, setBusyImageId] = useState<string | null>(null);

  const { data, loading, error: loadError, refresh } = useAsync(
    () => (typeof id === 'string' ? getAdminVehicle(id) : Promise.resolve(null)),
    [id]
  );

  if (loading) return <LoadingState label="Loading vehicle…" />;
  if (loadError)
    return (
      <ErrorState
        message={loadError}
        action={<Button title="Try again" variant="outline" onPress={() => void refresh()} />}
      />
    );
  if (!data)
    return (
      <EmptyState
        title="Vehicle not found"
        description="This listing may have been deleted."
        action={<Button title="Back to vehicles" href="/admin/vehicles" />}
      />
    );

  const save = async (values: VehicleInput) => {
    await updateVehicle(data.id, values);
    setSuccess('Vehicle details saved.');
    await refresh();
  };

  const addImages = async () => {
    if (assets.length === 0) return;
    setUploading(true);
    setError(null);
    setSuccess(null);
    try {
      await uploadVehicleImages(data.id, assets, data.images.length);
      setAssets([]);
      await refresh();
      setSuccess('Photos uploaded.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Photos could not be uploaded.');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = async (imageId: string) => {
    const image = data.images.find((item) => item.id === imageId);
    if (!image) return;
    const confirmed = await confirmAction(
      'Remove photo',
      'Remove this photo from the listing?',
      'Remove photo'
    );
    if (!confirmed) return;
    setBusyImageId(imageId);
    setError(null);
    try {
      await deleteVehicleImage(image);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The photo could not be removed.');
    } finally {
      setBusyImageId(null);
    }
  };

  const makePrimary = async (imageId: string) => {
    const image = data.images.find((item) => item.id === imageId);
    if (!image) return;
    setBusyImageId(imageId);
    setError(null);
    try {
      await setPrimaryVehicleImage(image);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The primary photo could not be changed.');
    } finally {
      setBusyImageId(null);
    }
  };

  const removeVehicle = async () => {
    const confirmed = await confirmAction(
      'Delete vehicle',
      `Delete ${data.make} ${data.model} (${data.year})? This cannot be undone.`,
      'Delete vehicle'
    );
    if (!confirmed) return;
    try {
      await deleteVehicle(data.id);
      router.replace('/admin/vehicles' as never);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The vehicle could not be deleted.');
    }
  };

  return (
    <View className="gap-5">
      <PageHeader
        title={`${data.make} ${data.model}`}
        subtitle={`${data.year} · ${data.registration_number ?? 'No registration'} · Update listing details and photos.`}
        actions={
          <>
            <Button title="View public page" variant="outline" size="sm" href={data.purpose === 'sale' ? `/sales/${data.id}` : `/hire/${data.id}`} />
            <Button title="Back to vehicles" variant="ghost" size="sm" href="/admin/vehicles" />
          </>
        }
      />

      {uploadError ? (
        <Notice
          tone="warning"
          message="The vehicle was saved, but some photos could not be uploaded. Try adding them again below."
        />
      ) : null}
      {error ? <Notice tone="error" message={error} /> : null}
      {success ? <Notice tone="success" message={success} /> : null}

      <View className="flex-col gap-5 xl:flex-row">
        <View className="flex-1">
          <VehicleForm initial={data} submitLabel="Save changes" onSubmit={save} />
        </View>

        <View className="w-full gap-5 xl:w-[380px]">
          <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
            <View className="flex-row items-center gap-2">
              <ImagePlus size={17} color="#B88A35" />
              <Text variant="h4">Photos</Text>
            </View>

            {data.images.length === 0 ? (
              <Text variant="small" tone="muted">
                No photos yet. Add at least one clear photo before publishing.
              </Text>
            ) : (
              <View className="flex-row flex-wrap gap-2">
                {data.images.map((image) => (
                  <View
                    key={image.id}
                    className={`relative h-24 w-32 overflow-hidden rounded-lg border ${
                      image.is_primary ? 'border-gold' : 'border-black/10'
                    }`}
                  >
                    <Image
                      source={{ uri: image.url }}
                      style={{ width: '100%', height: '100%' }}
                      contentFit="cover"
                    />
                    {image.is_primary ? (
                      <View className="absolute left-1 top-1 flex-row items-center gap-1 rounded bg-gold px-1.5 py-0.5">
                        <Star size={9} color="#101820" fill="#101820" />
                        <Text className="text-[9px] font-bold" tone="navy">
                          Primary
                        </Text>
                      </View>
                    ) : null}
                    <View className="absolute bottom-1 right-1 flex-row gap-1">
                      {!image.is_primary ? (
                        <Pressable
                          onPress={() => void makePrimary(image.id)}
                          disabled={busyImageId === image.id}
                          className="h-6 w-6 items-center justify-center rounded-full bg-white/90"
                          accessibilityLabel="Set as primary photo"
                        >
                          <Star size={11} color="#B88A35" />
                        </Pressable>
                      ) : null}
                      <Pressable
                        onPress={() => void removeImage(image.id)}
                        disabled={busyImageId === image.id}
                        className="h-6 w-6 items-center justify-center rounded-full bg-white/90"
                        accessibilityLabel="Delete photo"
                      >
                        <Trash2 size={11} color="#DC2626" />
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            )}

            <ImagePickerField
              assets={assets}
              onChange={setAssets}
              max={6}
              label="Add photos"
              hint="JPG, PNG or WebP. Up to 10MB each."
            />
            {assets.length > 0 ? (
              <Button
                title="Upload selected photos"
                loading={uploading}
                onPress={() => void addImages()}
              />
            ) : null}
          </View>

          <View className="gap-3 rounded-2xl border border-danger/20 bg-danger/[0.03] p-5">
            <Text variant="h4">Danger zone</Text>
            <Text variant="small" tone="muted">
              Deleting a vehicle removes the listing and its images permanently. Existing bookings
              will still reference the deleted record.
            </Text>
            <Button
              title="Delete vehicle"
              variant="outline"
              onPress={() => void removeVehicle()}
              icon={<Trash2 size={15} color="#DC2626" />}
              className="border-danger/30"
            />
          </View>
        </View>
      </View>
    </View>
  );
}

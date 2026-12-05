import { useRouter } from 'expo-router';
import { ImagePlus } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Feedback';
import { PageHeader } from '@/components/common/Layout';
import { Text } from '@/components/common/Text';
import { ImagePickerField } from '@/components/forms/ImagePickerField';
import { VehicleForm } from '@/components/forms/VehicleForm';
import { useAuth } from '@/lib/auth';
import type { PickedImage } from '@/lib/images';
import type { VehicleInput } from '@/lib/validations';
import { createVehicle, uploadVehicleImages } from '@/services/vehicleService';

export default function NewVehicleScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const [images, setImages] = useState<PickedImage[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const submit = async (values: VehicleInput) => {
    if (!profile?.id) throw new Error('You need to sign in again.');
    setUploadError(null);
    const vehicle = await createVehicle(values, profile.id);
    let failed = false;
    if (images.length > 0) {
      try {
        await uploadVehicleImages(vehicle.id, images);
      } catch (caught) {
        failed = true;
        setUploadError(
          caught instanceof Error
            ? caught.message
            : 'The vehicle was saved but some photos could not be uploaded.'
        );
      }
    }
    router.replace(
      `/admin/vehicles/${vehicle.id}${failed ? '?uploadError=1' : ''}` as never
    );
  };

  return (
    <View className="gap-5">
      <PageHeader
        title="Add vehicle"
        subtitle="Create a hire or sale listing. You can publish it once the details and photos are ready."
        actions={<Button title="Back to vehicles" variant="outline" size="sm" href="/admin/vehicles" />}
      />

      {uploadError ? <Notice tone="error" message={uploadError} /> : null}

      <View className="flex-col gap-5 xl:flex-row">
        <View className="flex-1">
          <VehicleForm submitLabel="Save vehicle" onSubmit={submit} />
        </View>

        <View className="w-full gap-4 xl:w-[360px]">
          <View className="gap-3 rounded-2xl border border-black/[0.07] bg-white p-5">
            <View className="flex-row items-center gap-2">
              <ImagePlus size={17} color="#B88A35" />
              <Text variant="h4">Vehicle photos</Text>
            </View>
            <Text variant="small" tone="muted">
              Photos are uploaded after the vehicle is saved. The first photo becomes the primary
              image, and you can reorder or remove photos on the edit screen.
            </Text>
            <ImagePickerField assets={images} onChange={setImages} max={6} />
          </View>

          <View className="gap-2 rounded-2xl bg-navy p-5">
            <Text variant="small" tone="white" className="font-semibold">
              Listing tips
            </Text>
            <Text variant="caption" className="text-white/55">
              Use clear daylight photos showing the front three-quarter, interior and any special
              features. Complete details help customers decide faster.
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

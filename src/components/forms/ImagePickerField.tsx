import { Image } from 'expo-image';
import { ImagePlus, X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Notice } from '@/components/common/Feedback';
import { Text } from '@/components/common/Text';
import { pickImages, type PickedImage } from '@/lib/images';

export function ImagePickerField({
  label = 'Photos',
  hint = 'JPG, PNG or WebP. Up to 4 images, 10MB each.',
  assets,
  onChange,
  max = 4,
}: {
  label?: string;
  hint?: string;
  assets: PickedImage[];
  onChange: (assets: PickedImage[]) => void;
  max?: number;
}) {
  const [error, setError] = useState<string | null>(null);

  const add = async () => {
    try {
      setError(null);
      const picked = await pickImages(max - assets.length);
      onChange([...assets, ...picked].slice(0, max));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not open your photo library.');
    }
  };

  return (
    <View className="gap-2">
      <Text variant="small" className="font-semibold text-ink/80">
        {label}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {assets.map((asset, index) => (
          <View key={`${asset.uri}-${index}`} className="relative h-20 w-24 overflow-hidden rounded-lg">
            <Image source={{ uri: asset.uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
            <Pressable
              onPress={() => onChange(assets.filter((_, position) => position !== index))}
              className="absolute right-1 top-1 h-6 w-6 items-center justify-center rounded-full bg-navy/80"
              accessibilityLabel="Remove image"
            >
              <X size={13} color="#FFFFFF" />
            </Pressable>
          </View>
        ))}
        {assets.length < max ? (
          <Pressable
            onPress={() => void add()}
            className="h-20 w-24 items-center justify-center gap-1 rounded-lg border border-dashed border-black/20 bg-mist hover:border-gold"
          >
            <ImagePlus size={18} color="#6B7280" />
            <Text variant="caption" tone="muted">
              Add photo
            </Text>
          </Pressable>
        ) : null}
      </View>
      <Text variant="caption" tone="soft">
        {hint}
      </Text>
      {error ? <Notice tone="error" message={error} /> : null}
    </View>
  );
}

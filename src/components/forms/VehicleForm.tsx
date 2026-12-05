import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Feedback';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Text } from '@/components/common/Text';
import { TextArea } from '@/components/common/TextArea';
import {
  FUEL_TYPES,
  SEAT_OPTIONS,
  TRANSMISSIONS,
  VEHICLE_LISTING_STATUS,
  VEHICLE_PURPOSES,
} from '@/constants';
import { vehicleSchema, type VehicleInput } from '@/lib/validations';
import type { VehicleWithImages } from '@/types';
import type {
  FuelType,
  Transmission,
  VehicleListingStatus,
  VehiclePurpose,
} from '@/types/database';

export function VehicleForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: VehicleWithImages;
  submitLabel: string;
  onSubmit: (values: VehicleInput) => Promise<void>;
}) {
  const [error, setError] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<VehicleInput>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      make: initial?.make ?? '',
      model: initial?.model ?? '',
      year: initial?.year ?? new Date().getFullYear(),
      mileage: initial?.mileage ?? 0,
      transmission: initial?.transmission ?? 'automatic',
      fuel_type: initial?.fuel_type ?? 'petrol',
      seats: initial?.seats ?? 5,
      doors: initial?.doors ?? 4,
      color: initial?.color ?? '',
      registration_number: initial?.registration_number ?? '',
      purpose: initial?.purpose ?? 'hire',
      listing_status: initial?.listing_status ?? 'draft',
      is_available: initial?.is_available ?? true,
      is_featured: initial?.is_featured ?? false,
      daily_rate: initial?.daily_rate ?? '',
      sale_price: initial?.sale_price ?? '',
      description: initial?.description ?? '',
      features: initial?.features?.join(', ') ?? '',
    },
  });

  const purpose = useWatch({ control, name: 'purpose' }) as VehiclePurpose;

  const submit = handleSubmit(async (values) => {
    setError(null);
    try {
      await onSubmit(values);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'The vehicle could not be saved.');
    }
  });

  return (
    <View className="gap-5 rounded-2xl border border-black/[0.07] bg-white p-5 md:p-6">
      {error ? <Notice tone="error" message={error} /> : null}

      <View className="flex-col gap-3 md:flex-row">
        <Controller
          control={control}
          name="make"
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
        <Controller
          control={control}
          name="model"
          render={({ field, fieldState }) => (
            <Input
              label="Model"
              placeholder="Land Cruiser Prado"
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

      <View className="flex-col gap-3 md:flex-row">
        <Controller
          control={control}
          name="year"
          render={({ field, fieldState }) => (
            <Input
              label="Year"
              keyboardType="numeric"
              value={String(field.value || '')}
              onChangeText={(text) =>
                field.onChange(text.trim() === '' ? 0 : Number(text.replace(/[^\d]/g, '')))
              }
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              containerClassName="flex-1"
              required
            />
          )}
        />
        <Controller
          control={control}
          name="mileage"
          render={({ field, fieldState }) => (
            <Input
              label="Mileage (km)"
              keyboardType="numeric"
              value={String(field.value ?? '')}
              onChangeText={(text) =>
                field.onChange(text.trim() === '' ? 0 : Number(text.replace(/[^\d]/g, '')))
              }
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              containerClassName="flex-1"
              required
            />
          )}
        />
      </View>

      <View className="flex-col gap-3 md:flex-row">
        <Controller
          control={control}
          name="transmission"
          render={({ field, fieldState }) => (
            <Select
              label="Transmission"
              value={field.value}
              onChange={(value) => field.onChange(value as Transmission)}
              options={TRANSMISSIONS}
              error={fieldState.error?.message}
              containerClassName="flex-1"
              required
            />
          )}
        />
        <Controller
          control={control}
          name="fuel_type"
          render={({ field, fieldState }) => (
            <Select
              label="Fuel type"
              value={field.value}
              onChange={(value) => field.onChange(value as FuelType)}
              options={FUEL_TYPES}
              error={fieldState.error?.message}
              containerClassName="flex-1"
              required
            />
          )}
        />
      </View>

      <View className="flex-col gap-3 md:flex-row">
        <Controller
          control={control}
          name="seats"
          render={({ field, fieldState }) => (
            <Select
              label="Seats"
              value={String(field.value)}
              onChange={(value) => field.onChange(Number(value))}
              options={SEAT_OPTIONS.map((count) => ({
                value: String(count),
                label: `${count} seats`,
              }))}
              error={fieldState.error?.message}
              containerClassName="flex-1"
              required
            />
          )}
        />
        <Controller
          control={control}
          name="doors"
          render={({ field, fieldState }) => (
            <Input
              label="Doors"
              keyboardType="numeric"
              value={String(field.value || '')}
              onChangeText={(text) =>
                field.onChange(text.trim() === '' ? 0 : Number(text.replace(/[^\d]/g, '')))
              }
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              containerClassName="flex-1"
              required
            />
          )}
        />
      </View>

      <View className="flex-col gap-3 md:flex-row">
        <Controller
          control={control}
          name="color"
          render={({ field, fieldState }) => (
            <Input
              label="Colour"
              placeholder="Pearl white"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              containerClassName="flex-1"
            />
          )}
        />
        <Controller
          control={control}
          name="registration_number"
          render={({ field, fieldState }) => (
            <Input
              label="Registration number"
              placeholder="LL 1234"
              autoCapitalize="characters"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              containerClassName="flex-1"
            />
          )}
        />
      </View>

      <View className="flex-col gap-3 md:flex-row">
        <Controller
          control={control}
          name="purpose"
          render={({ field, fieldState }) => (
            <Select
              label="Purpose"
              value={field.value}
              onChange={(value) => field.onChange(value as VehiclePurpose)}
              options={VEHICLE_PURPOSES}
              error={fieldState.error?.message}
              containerClassName="flex-1"
              required
            />
          )}
        />
        <Controller
          control={control}
          name="listing_status"
          render={({ field, fieldState }) => (
            <Select
              label="Listing status"
              value={field.value}
              onChange={(value) => field.onChange(value as VehicleListingStatus)}
              options={Object.entries(VEHICLE_LISTING_STATUS).map(([value, config]) => ({
                value,
                label: config.label,
              }))}
              error={fieldState.error?.message}
              containerClassName="flex-1"
              required
            />
          )}
        />
      </View>

      <View className="flex-col gap-3 md:flex-row">
        {purpose !== 'sale' ? (
          <Controller
            control={control}
            name="daily_rate"
            render={({ field, fieldState }) => (
              <Input
                label="Daily hire rate (MWK)"
                keyboardType="numeric"
                placeholder="e.g. 85000"
                value={field.value === '' || field.value === undefined ? '' : String(field.value)}
                onChangeText={(text) =>
                  field.onChange(
                    text.trim() === '' ? '' : Number(text.replace(/[^\d.]/g, ''))
                  )
                }
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                containerClassName="flex-1"
                hint="Leave blank if this vehicle is not for hire"
              />
            )}
          />
        ) : null}
        {purpose !== 'hire' ? (
          <Controller
            control={control}
            name="sale_price"
            render={({ field, fieldState }) => (
              <Input
                label="Sale price (MWK)"
                keyboardType="numeric"
                placeholder="e.g. 12500000"
                value={field.value === '' || field.value === undefined ? '' : String(field.value)}
                onChangeText={(text) =>
                  field.onChange(
                    text.trim() === '' ? '' : Number(text.replace(/[^\d.]/g, ''))
                  )
                }
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                containerClassName="flex-1"
                hint="Leave blank if this vehicle is not for sale"
              />
            )}
          />
        ) : null}
      </View>

      <Controller
        control={control}
        name="description"
        render={({ field, fieldState }) => (
          <TextArea
            label="Description"
            placeholder="Condition, service history, extras and anything a customer should know."
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="features"
        render={({ field, fieldState }) => (
          <TextArea
            label="Features"
            placeholder="Air conditioning, reverse camera, Bluetooth, cruise control"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
            hint="Separate features with commas."
          />
        )}
      />

      <View className="flex-row flex-wrap gap-3">
        <Controller
          control={control}
          name="is_available"
          render={({ field }) => (
            <Toggle
              label="Available for booking"
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        <Controller
          control={control}
          name="is_featured"
          render={({ field }) => (
            <Toggle label="Featured on homepage" value={field.value} onChange={field.onChange} />
          )}
        />
      </View>

      <Button
        title={submitLabel}
        size="lg"
        loading={formState.isSubmitting}
        onPress={() => void submit()}
      />
    </View>
  );
}

function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      className={`flex-row items-center gap-2 rounded-xl border px-3.5 py-2.5 ${
        value ? 'border-gold bg-gold/10' : 'border-black/10 bg-white'
      }`}
    >
      <View
        className={`h-5 w-5 items-center justify-center rounded border ${
          value ? 'border-gold bg-gold' : 'border-black/20 bg-white'
        }`}
      >
        {value ? <Check size={13} color="#101820" /> : null}
      </View>
      <Text variant="small" className={value ? 'font-semibold' : ''}>
        {label}
      </Text>
    </Pressable>
  );
}

import { Check, ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';

import { Text } from '@/components/common/Text';

export type SelectOption = { value: string; label: string; description?: string };

type SelectProps = {
  label?: string;
  value: string;
  placeholder?: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  containerClassName?: string;
};

export function Select({
  label,
  value,
  placeholder = 'Select an option',
  options,
  onChange,
  error,
  required,
  disabled,
  containerClassName = '',
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <View className={`gap-1.5 ${containerClassName}`}>
      {label ? (
        <Text variant="small" className="font-semibold text-ink/80">
          {label}
          {required ? <Text tone="danger"> *</Text> : null}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={() => setOpen(true)}
        className={`flex-row items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-3 ${
          error ? 'border-danger' : 'border-black/10'
        } ${disabled ? 'opacity-50' : 'hover:border-gold/60'}`}
      >
        <Text variant="body" tone={selected ? 'default' : 'soft'} numberOfLines={1}>
          {selected?.label ?? placeholder}
        </Text>
        <ChevronDown size={18} color="#6B7280" />
      </Pressable>
      {error ? (
        <Text variant="caption" tone="danger">
          {error}
        </Text>
      ) : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          className="flex-1 items-center justify-center bg-navy/50 p-4"
          onPress={() => setOpen(false)}
        >
          <Pressable
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white"
            onPress={(event) => event.stopPropagation()}
          >
            <View className="border-b border-black/5 px-5 py-4">
              <Text variant="h4">{label ?? 'Choose an option'}</Text>
            </View>
            <ScrollView className="max-h-80">
              {options.map((option) => {
                const isSelected = option.value === value;
                return (
                  <Pressable
                    key={option.value}
                    className={`flex-row items-center justify-between gap-3 px-5 py-3.5 hover:bg-mist ${
                      isSelected ? 'bg-gold/10' : ''
                    }`}
                    onPress={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                  >
                    <View className="flex-1">
                      <Text variant="body" className={isSelected ? 'font-semibold' : ''}>
                        {option.label}
                      </Text>
                      {option.description ? (
                        <Text variant="caption" tone="muted">
                          {option.description}
                        </Text>
                      ) : null}
                    </View>
                    {isSelected ? <Check size={18} color="#B88A35" /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

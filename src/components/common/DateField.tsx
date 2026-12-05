import { createElement } from 'react';
import { Platform, TextInput, View } from 'react-native';

import { Text } from '@/components/common/Text';

type DateFieldProps = {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  containerClassName?: string;
};

export function DateField({
  label,
  value,
  onChange,
  min,
  max,
  error,
  hint,
  required,
  disabled,
  containerClassName = '',
}: DateFieldProps) {
  return (
    <View className={`gap-1.5 ${containerClassName}`}>
      {label ? (
        <Text variant="small" className="font-semibold text-ink/80">
          {label}
          {required ? <Text tone="danger"> *</Text> : null}
        </Text>
      ) : null}

      {Platform.OS === 'web' ? (
        createElement('input', {
          type: 'date',
          value: value || '',
          min,
          max,
          disabled,
          onChange: (event: { target: { value: string } }) => onChange(event.target.value),
          style: {
            width: '100%',
            height: 48,
            paddingLeft: 14,
            paddingRight: 14,
            borderRadius: 12,
            border: `1px solid ${error ? '#DC2626' : 'rgba(0,0,0,0.1)'}`,
            backgroundColor: '#FFFFFF',
            color: '#20252B',
            fontSize: 15,
            fontFamily: 'Inter, system-ui, sans-serif',
            outline: 'none',
            boxSizing: 'border-box',
          },
        })
      ) : (
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder="YYYY-MM-DD"
          editable={!disabled}
          placeholderTextColor="#9AA1AA"
          className={`rounded-xl border bg-white px-3.5 py-3 text-[15px] text-ink ${
            error ? 'border-danger' : 'border-black/10'
          } ${disabled ? 'opacity-50' : ''}`}
        />
      )}

      {error ? (
        <Text variant="caption" tone="danger">
          {error}
        </Text>
      ) : hint ? (
        <Text variant="caption" tone="soft">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

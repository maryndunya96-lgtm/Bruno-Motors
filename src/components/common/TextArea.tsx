import { forwardRef, type ComponentRef } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

type TextInputRef = ComponentRef<typeof TextInput>;

import { Text } from '@/components/common/Text';

type TextAreaProps = TextInputProps & {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  containerClassName?: string;
};

export const TextArea = forwardRef<TextInputRef, TextAreaProps>(function TextArea(
  { label, error, hint, required, containerClassName = '', ...props },
  ref
) {
  return (
    <View className={`gap-1.5 ${containerClassName}`}>
      {label ? (
        <Text variant="small" className="font-semibold text-ink/80">
          {label}
          {required ? <Text tone="danger"> *</Text> : null}
        </Text>
      ) : null}
      <TextInput
        ref={ref}
        multiline
        textAlignVertical="top"
        placeholderTextColor="#9AA1AA"
        className={`min-h-[110px] rounded-xl border bg-white px-3.5 py-3 text-[15px] text-ink ${
          error ? 'border-danger' : 'border-black/10'
        }`}
        {...props}
      />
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
});

import { Eye, EyeOff } from 'lucide-react-native';
import { forwardRef, useState, type ComponentRef } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';

type TextInputRef = ComponentRef<typeof TextInput>;

import { Text } from '@/components/common/Text';

type InputProps = TextInputProps & {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerClassName?: string;
  inputClassName?: string;
};

export const Input = forwardRef<TextInputRef, InputProps>(function Input(
  {
    label,
    error,
    hint,
    required,
    leftIcon,
    rightIcon,
    containerClassName = '',
    inputClassName = '',
    secureTextEntry,
    style,
    ...props
  },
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
      <View
        className={`flex-row items-center gap-2 rounded-xl border bg-white px-3.5 ${
          error ? 'border-danger' : 'border-black/10 focus-within:border-gold'
        }`}
      >
        {leftIcon ? <View className="opacity-50">{leftIcon}</View> : null}
        <TextInput
          ref={ref}
          className={`flex-1 py-3 text-[15px] text-ink ${inputClassName}`}
          placeholderTextColor="#9AA1AA"
          secureTextEntry={secureTextEntry}
          style={style}
          {...props}
        />
        {rightIcon}
      </View>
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

export const PasswordInput = forwardRef<TextInputRef, InputProps>(function PasswordInput(
  { rightIcon, ...props },
  ref
) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      ref={ref}
      secureTextEntry={!visible}
      rightIcon={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          onPress={() => setVisible((current) => !current)}
          className="p-1"
        >
          {visible ? <EyeOff size={18} color="#6B7280" /> : <Eye size={18} color="#6B7280" />}
        </Pressable>
      }
      {...props}
    />
  );
});

import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, View, type PressableProps } from 'react-native';

import { Text } from '@/components/common/Text';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'light';
type Size = 'sm' | 'md' | 'lg';

type ButtonProps = Omit<PressableProps, 'children'> & {
  title: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
  href?: string;
  className?: string;
};

const variantClasses: Record<Variant, string> = {
  primary: 'bg-gold border border-gold hover:bg-gold-light',
  secondary: 'bg-navy border border-navy hover:bg-navy-700',
  outline: 'bg-transparent border border-navy/20 hover:border-navy/50 hover:bg-navy/[0.03]',
  ghost: 'bg-transparent border border-transparent hover:bg-navy/[0.05]',
  danger: 'bg-danger border border-danger hover:bg-danger/90',
  light: 'bg-white border border-white hover:bg-mist',
};

const textTone: Record<Variant, 'navy' | 'white' | 'default' | 'danger'> = {
  primary: 'navy',
  secondary: 'white',
  outline: 'default',
  ghost: 'default',
  danger: 'white',
  light: 'navy',
};

const sizes: Record<Size, { box: string; text: string; height: number }> = {
  sm: { box: 'px-4 py-2.5 rounded-lg gap-1.5', text: 'text-[13px]', height: 38 },
  md: { box: 'px-5 py-3 rounded-xl gap-2', text: 'text-sm', height: 46 },
  lg: { box: 'px-7 py-4 rounded-xl gap-2.5', text: 'text-[15px]', height: 54 },
};

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconRight,
  fullWidth = false,
  href,
  className = '',
  disabled,
  onPress,
  ...props
}: ButtonProps) {
  const router = useRouter();
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      className={`flex-row items-center justify-center ${sizes[size].box} ${
        variantClasses[variant]
      } ${fullWidth ? 'w-full' : 'self-start'} ${isDisabled ? 'opacity-50' : 'active:opacity-85'} ${className}`}
      disabled={isDisabled}
      onPress={(event) => {
        onPress?.(event);
        if (href) router.push(href as never);
      }}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={variant === 'primary' || variant === 'light' ? '#101820' : '#FFFFFF'} />
      ) : (
        icon
      )}
      <Text
        className={`font-semibold ${sizes[size].text}`}
        tone={textTone[variant]}
        style={{ letterSpacing: 0.2 }}
      >
        {title}
      </Text>
      {iconRight ? <View>{iconRight}</View> : null}
    </Pressable>
  );
}

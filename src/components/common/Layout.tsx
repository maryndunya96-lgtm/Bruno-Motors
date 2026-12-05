import { View } from 'react-native';

import { Text } from '@/components/common/Text';

export function Container({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <View className={`mx-auto w-full max-w-[1240px] px-5 md:px-8 ${className}`}>{children}</View>;
}

export function Section({
  children,
  className = '',
  tone = 'white',
}: {
  children: React.ReactNode;
  className?: string;
  tone?: 'white' | 'mist' | 'navy';
}) {
  const tones = {
    white: 'bg-white',
    mist: 'bg-mist',
    navy: 'bg-navy',
  };
  return <View className={`${tones[tone]} py-14 md:py-20 ${className}`}>{children}</View>;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  light = false,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  light?: boolean;
  action?: React.ReactNode;
}) {
  const alignment = align === 'center' ? 'items-center text-center' : 'items-start';
  return (
    <View className={`gap-3 ${alignment}`}>
      {eyebrow ? (
        <View className="flex-row items-center gap-2">
          <View className="h-px w-6 bg-gold" />
          <Text variant="label" tone="gold">
            {eyebrow}
          </Text>
        </View>
      ) : null}
      <Text
        variant="h2"
        tone={light ? 'white' : 'default'}
        className={align === 'center' ? 'text-center' : ''}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          variant="bodyLg"
          tone={light ? 'white' : 'muted'}
          className={`max-w-2xl ${align === 'center' ? 'text-center' : ''}`}
          style={light ? { opacity: 0.75 } : undefined}
        >
          {subtitle}
        </Text>
      ) : null}
      {action ? <View className="pt-2">{action}</View> : null}
    </View>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
  className = '',
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <View className={`flex-col gap-4 md:flex-row md:items-end md:justify-between ${className}`}>
      <View className="gap-1">
        <Text variant="h2">{title}</Text>
        {subtitle ? (
          <Text variant="body" tone="muted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {actions ? <View className="flex-row flex-wrap items-center gap-2">{actions}</View> : null}
    </View>
  );
}

export function Divider({ className = '' }: { className?: string }) {
  return <View className={`h-px w-full bg-black/[0.07] ${className}`} />;
}

export function Grid({
  children,
  columns = 3,
  gap = 'gap-5',
}: {
  children: React.ReactNode;
  columns?: 2 | 3 | 4;
  gap?: string;
}) {
  const cols = {
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-2 lg:grid-cols-3',
    4: 'md:grid-cols-2 lg:grid-cols-4',
  }[columns];
  return <View className={`grid grid-cols-1 ${cols} ${gap}`}>{children}</View>;
}

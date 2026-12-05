import { Text as RNText, type TextProps } from 'react-native';

type Variant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'body'
  | 'bodyLg'
  | 'small'
  | 'caption'
  | 'label'
  | 'mono';

type Tone = 'default' | 'muted' | 'soft' | 'gold' | 'white' | 'danger' | 'success' | 'navy';

const variants: Record<Variant, string> = {
  display: 'font-display text-[44px] leading-[1.04] tracking-tight md:text-6xl',
  h1: 'font-display text-[34px] leading-tight tracking-tight md:text-[42px]',
  h2: 'font-display text-[28px] leading-tight tracking-tight md:text-[34px]',
  h3: 'font-display text-2xl leading-snug md:text-[26px]',
  h4: 'text-lg font-semibold leading-snug',
  body: 'text-[15px] leading-relaxed',
  bodyLg: 'text-[17px] leading-relaxed',
  small: 'text-[13px] leading-relaxed',
  caption: 'text-xs leading-relaxed',
  label: 'text-[11px] font-semibold uppercase tracking-[0.18em]',
  mono: 'text-[13px]',
};

const tones: Record<Tone, string> = {
  default: 'text-ink',
  muted: 'text-ink/60',
  soft: 'text-ink/45',
  gold: 'text-gold-dark',
  white: 'text-white',
  danger: 'text-danger',
  success: 'text-success',
  navy: 'text-navy',
};

export type AppTextProps = TextProps & {
  variant?: Variant;
  tone?: Tone;
  className?: string;
};

export function Text({ variant = 'body', tone = 'default', className = '', ...props }: AppTextProps) {
  return (
    <RNText
      className={`${variants[variant]} ${tones[tone]} ${className}`}
      {...props}
    />
  );
}

export { Text as AppText };

import { MessageCircle } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { Text } from '@/components/common/Text';
import { useSettings } from '@/lib/settings';
import { openWhatsApp } from '@/lib/whatsapp';

export function WhatsAppButton({
  message,
  label = 'Chat on WhatsApp',
  variant = 'outline',
  className = '',
}: {
  message: string;
  label?: string;
  variant?: 'outline' | 'solid' | 'link';
  className?: string;
}) {
  const { settings } = useSettings();
  if (!settings.whatsapp) return null;

  const styles = {
    outline:
      'flex-row items-center justify-center gap-2 rounded-xl border border-success/30 bg-success/[0.06] px-4 py-3 hover:bg-success/10',
    solid:
      'flex-row items-center justify-center gap-2 rounded-xl bg-success px-4 py-3 hover:bg-success/90',
    link: 'flex-row items-center gap-2 py-1',
  }[variant];

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={() => void openWhatsApp(settings.whatsapp, message)}
      className={`${styles} ${className}`}
    >
      <MessageCircle size={16} color={variant === 'solid' ? '#FFFFFF' : '#16A34A'} />
      <Text
        variant="small"
        tone={variant === 'solid' ? 'white' : 'success'}
        className="font-semibold"
      >
        {label}
      </Text>
    </Pressable>
  );
}

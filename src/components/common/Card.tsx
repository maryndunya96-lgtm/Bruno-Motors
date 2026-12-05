import { View, type ViewProps } from 'react-native';

type CardProps = ViewProps & {
  className?: string;
  padded?: boolean;
  hoverable?: boolean;
};

export function Card({ className = '', padded = true, hoverable = false, ...props }: CardProps) {
  return (
    <View
      className={`rounded-2xl border border-black/[0.07] bg-white ${
        padded ? 'p-5 md:p-6' : ''
      } ${hoverable ? 'hover:border-gold/50 hover:shadow-md' : ''} ${className}`}
      style={{
        shadowColor: '#101820',
        shadowOpacity: 0.05,
        shadowRadius: 18,
        shadowOffset: { width: 0, height: 6 },
        elevation: 2,
      }}
      {...props}
    />
  );
}

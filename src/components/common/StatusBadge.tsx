import { Badge } from '@/components/common/Badge';
import {
  ENQUIRY_STATUS,
  PAYMENT_STATUS,
  RENTAL_STATUS,
  REPAIR_STATUS,
  VEHICLE_LISTING_STATUS,
} from '@/constants';

type Kind = 'rental' | 'enquiry' | 'repair' | 'payment' | 'vehicle';

const maps = {
  rental: RENTAL_STATUS,
  enquiry: ENQUIRY_STATUS,
  repair: REPAIR_STATUS,
  payment: PAYMENT_STATUS,
  vehicle: VEHICLE_LISTING_STATUS,
} as const;

export function StatusBadge({ kind, status }: { kind: Kind; status: string }) {
  const map = maps[kind] as Record<string, { label: string; tone: string } | undefined>;
  const config = map[status];
  if (!config) return <Badge label={status} />;
  return <Badge label={config.label} tone={config.tone as never} />;
}

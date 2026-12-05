import { Linking, Platform } from 'react-native';

import type { CompanySettings, Service, Vehicle } from '@/types';

export function normalizeWhatsAppNumber(number: string | null | undefined): string | null {
  if (!number) return null;
  const digits = number.replace(/[^\d]/g, '');
  if (!digits) return null;
  if (digits.startsWith('0') && digits.length >= 9) return `265${digits.slice(1)}`;
  if (digits.startsWith('265')) return digits;
  if (digits.length === 9) return `265${digits}`;
  return digits;
}

export function buildWhatsAppUrl(number: string | null | undefined, message: string): string | null {
  const normalized = normalizeWhatsAppNumber(number);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export async function openWhatsApp(
  number: string | null | undefined,
  message: string
): Promise<boolean> {
  const url = buildWhatsAppUrl(number, message);
  if (!url) return false;
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
    return true;
  }
  const supported = await Linking.canOpenURL(url);
  if (!supported) return false;
  await Linking.openURL(url);
  return true;
}

export function generalEnquiryMessage(settings?: CompanySettings | null): string {
  return `Hello ${settings?.company_name ?? 'Bruno Motor'}, I would like to find out more about your vehicle hire, sales and repair services.`;
}

export function vehicleEnquiryMessage(vehicle: Vehicle, context: 'hire' | 'sale'): string {
  const price =
    context === 'hire' && vehicle.daily_rate
      ? ` The listed daily rate is MWK ${Number(vehicle.daily_rate).toLocaleString()}.`
      : context === 'sale' && vehicle.sale_price
        ? ` The listed price is MWK ${Number(vehicle.sale_price).toLocaleString()}.`
        : '';
  return `Hello Bruno Motor, I am interested in the ${vehicle.year} ${vehicle.make} ${vehicle.model} you have listed for ${context === 'hire' ? 'hire' : 'sale'}.${price} Please share more details.`;
}

export function serviceEnquiryMessage(service: Service): string {
  return `Hello Bruno Motor, I would like to book a ${service.name} service for my vehicle. Please advise on availability and pricing.`;
}

export function bookingMessage(reference: string, vehicle: Vehicle): string {
  return `Hello Bruno Motor, I would like to follow up on rental booking ${reference} for the ${vehicle.year} ${vehicle.make} ${vehicle.model}.`;
}

export function repairMessage(reference: string): string {
  return `Hello Bruno Motor, I would like to follow up on my repair request ${reference}.`;
}

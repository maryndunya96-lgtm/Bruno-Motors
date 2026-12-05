import { supabase } from '@/lib/supabase';
import type { CompanySettingsInput } from '@/lib/validations';
import type { CompanySettings } from '@/types';

export async function updateCompanySettings(
  input: CompanySettingsInput
): Promise<CompanySettings> {
  const { data, error } = await supabase
    .from('company_settings')
    .update({
      company_name: input.company_name.trim(),
      tagline: input.tagline?.trim() || 'Drive with confidence.',
      phone: input.phone?.trim() || null,
      whatsapp: input.whatsapp?.trim() || null,
      email: input.email?.trim() || null,
      address: input.address?.trim() || null,
      bank_details: input.bank_details?.trim() || null,
      airtel_money: input.airtel_money?.trim() || null,
      tnm_mpamba: input.tnm_mpamba?.trim() || null,
      currency: input.currency.trim().toUpperCase(),
    })
    .eq('id', 1)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as CompanySettings;
}

export async function updateLogo(url: string | null): Promise<void> {
  const { error } = await supabase
    .from('company_settings')
    .update({ logo_url: url })
    .eq('id', 1);
  if (error) throw new Error(error.message);
}

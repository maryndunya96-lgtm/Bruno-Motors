import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { COMPANY_FALLBACK } from '@/constants';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { CompanySettings } from '@/types';

type SettingsContextValue = {
  settings: CompanySettings;
  loading: boolean;
  refresh: () => Promise<void>;
};

const fallback: CompanySettings = {
  id: 1,
  ...COMPANY_FALLBACK,
  updated_at: new Date(0).toISOString(),
};

const SettingsContext = createContext<SettingsContextValue>({
  settings: fallback,
  loading: true,
  refresh: async () => {},
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<CompanySettings>(fallback);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('company_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();
    if (data) setSettings({ ...fallback, ...(data as CompanySettings) });
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(() => ({ settings, loading, refresh }), [settings, loading, refresh]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}

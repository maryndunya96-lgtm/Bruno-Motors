import { Redirect, Slot } from 'expo-router';
import { useEffect } from 'react';

import { FullPageLoader, NotConfiguredNotice } from '@/components/common/Guard';
import { CUSTOMER_NAV, DashboardShell } from '@/components/navigation/DashboardShell';
import { useAuth } from '@/lib/auth';

export default function CustomerLayout() {
  const { session, profile, loading, configured, isAdmin, refreshProfile, refreshProfileProgress } = useAuth();

  useEffect(() => {
    if (session && !profile && !loading && !refreshProfileProgress) {
      void refreshProfile();
    }
  }, [session, profile, loading, refreshProfileProgress, refreshProfile]);

  if (!configured) return <NotConfiguredNotice />;
  if (loading) return <FullPageLoader />;
  if (!session) return <Redirect href="/login" />;
  if (isAdmin) return <Redirect href="/admin/dashboard" />;
  if (!profile) return <FullPageLoader label="Preparing your profile…" />;

  return (
    <DashboardShell nav={CUSTOMER_NAV} role="customer">
      <Slot />
    </DashboardShell>
  );
}

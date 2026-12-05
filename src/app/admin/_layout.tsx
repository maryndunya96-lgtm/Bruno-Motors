import { Redirect, Slot } from 'expo-router';

import { FullPageLoader, NotConfiguredNotice } from '@/components/common/Guard';
import { ADMIN_NAV, DashboardShell } from '@/components/navigation/DashboardShell';
import { useAuth } from '@/lib/auth';

export default function AdminLayout() {
  const { session, profile, loading, configured, isAdmin } = useAuth();

  if (!configured) return <NotConfiguredNotice />;
  if (loading) return <FullPageLoader label="Loading administration…" />;
  if (!session) return <Redirect href="/login" />;
  if (!isAdmin) return <Redirect href="/dashboard" />;
  if (!profile) return <FullPageLoader label="Verifying administrator access…" />;

  return (
    <DashboardShell nav={ADMIN_NAV} role="admin">
      <Slot />
    </DashboardShell>
  );
}

import type { Session } from '@supabase/supabase-js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { isSupabaseConfigured, supabase, getSiteUrl } from '@/lib/supabase';
import type { Profile } from '@/types';
import type { UserRole } from '@/types/database';

type AuthResult = { error: string | null; role?: UserRole };

type AuthContextValue = {
  session: Session | null;
  profile: Profile | null;
  role: UserRole | null;
  isAdmin: boolean;
  isCustomer: boolean;
  loading: boolean;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (input: {
    full_name: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<AuthResult & { needsConfirmation?: boolean }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (password: string) => Promise<{ error: string | null }>;
  updateProfile: (input: { full_name: string; phone: string }) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
  refreshProfileProgress: boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function fetchProfile(userId: string, attempt = 0): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) return null;
  if (!data && attempt < 3) {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return fetchProfile(userId, attempt + 1);
  }
  return (data as Profile | null) ?? null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshProfile = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      const current = await supabase.auth.getUser();
      if (!current.data.user) {
        setProfile(null);
        return;
      }
      const next = await fetchProfile(current.data.user.id);
      setProfile(next);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Initialize auth on mount: first get session, then fetch profile
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    // Step 1: Get existing session from storage
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) {
        // No existing session - redirect to login
        if (setSession) setSession(null);
        if (setLoading) setLoading(false);
        return;
      }

      setSession(data.session);
      // Step 2: Fetch profile for existing session
      if (data.session?.user) {
        const next = await fetchProfile(data.session.user.id);
        setProfile(next);
      }
      // Step 3: Only set loading false AFTER profile is fetched
      if (setLoading) setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    let mounted = true;

    // Listen for auth state changes
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        void fetchProfile(nextSession.user.id).then((next) => {
          if (mounted) setProfile(next);
        });
      } else {
        setProfile(null);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) return { error: error.message };
    if (!data.user) return { error: 'User not found' };
    const nextProfile = await fetchProfile(data.user.id);
    setProfile(nextProfile);
    return { error: null, role: nextProfile?.role ?? 'customer' };
  }, []);

  const signUp = useCallback(
    async (input: {
      full_name: string;
      email: string;
      phone: string;
      password: string;
    }): Promise<AuthResult & { needsConfirmation?: boolean }> => {
      const { data, error } = await supabase.auth.signUp({
        email: input.email.trim().toLowerCase(),
        password: input.password,
        options: {
          data: { full_name: input.full_name.trim(), phone: input.phone.trim() },
          emailRedirectTo: `${getSiteUrl()}/login`,
        },
      });
      if (error) return { error: error.message };
      if (!data.session) return { error: null, needsConfirmation: true };
      if (!data.user) return { error: null, needsConfirmation: true };
      // Create profile on sign-up
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          full_name: input.full_name.trim(),
          email: input.email.trim().toLowerCase(),
          phone: input.phone.trim(),
          role: 'customer',
        });
      if (profileError) {
        // Profile creation failed, but auth user exists - still log them in
        setProfile({
          id: data.user.id,
          full_name: input.full_name.trim(),
          email: input.email.trim().toLowerCase(),
          phone: input.phone.trim(),
          avatar_url: null,
          role: 'customer',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Profile);
      } else {
        setProfile({
          id: data.user.id,
          full_name: input.full_name.trim(),
          email: input.email.trim().toLowerCase(),
          phone: input.phone.trim(),
          avatar_url: null,
          role: 'customer',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Profile);
      }
      return { error: null, role: 'customer' };
    },
    []
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setSession(null);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${getSiteUrl()}/reset-password`,
    });
    return { error: error?.message ?? null };
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    return { error: error?.message ?? null };
  }, []);

  const updateProfile = useCallback(
    async (input: { full_name: string; phone: string }) => {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) return { error: 'You need to sign in again.' };
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: input.full_name.trim(), phone: input.phone.trim() })
        .eq('id', user.id);
      if (error) return { error: error.message };
      await refreshProfile();
      return { error: null };
    },
    [refreshProfile]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      profile,
      role: profile?.role ?? null,
      isAdmin: profile?.role === 'admin',
      isCustomer: profile?.role === 'customer',
      loading,
      configured: isSupabaseConfigured,
      signIn,
      signUp,
      signOut,
      resetPassword,
      updatePassword,
      updateProfile,
      refreshProfile,
      refreshProfileProgress: isRefreshing,
    }),
    [
      session,
      profile,
      loading,
      signIn,
      signUp,
      signOut,
      resetPassword,
      updatePassword,
      updateProfile,
      refreshProfile,
      isRefreshing,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}

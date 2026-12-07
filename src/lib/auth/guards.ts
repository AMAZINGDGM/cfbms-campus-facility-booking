import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/types';

/**
 * Ensures the current request is from an authenticated Administrator.
 * Redirects unauthenticated users to login and non-admins to requester dashboard.
 */
export async function requireAdmin(): Promise<{ userId: string; profile: Profile }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'administrator') {
    redirect('/requester/dashboard');
  }

  return { userId: user.id, profile: profile as Profile };
}

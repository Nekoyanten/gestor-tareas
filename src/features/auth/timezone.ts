import 'server-only';
import type { createClient } from '@/lib/supabase/server';
import { timezoneSchema } from './schema';

/** Guarda la zona del navegador al entrar. Si falla se conserva la anterior: no impide entrar. */
export async function saveTimezone(supabase: Awaited<ReturnType<typeof createClient>>, timezone: string | null) {
  const zone = timezoneSchema.safeParse(timezone);
  const { data } = await supabase.auth.getClaims();
  if (!zone.success || !data) return;
  const { error } = await supabase.from('user_settings').update({ timezone: zone.data }).eq('user_id', data.claims.sub);
  if (error) console.error('saveTimezone', error.code, error.message);
}

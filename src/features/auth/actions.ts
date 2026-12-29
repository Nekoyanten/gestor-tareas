'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { fail, type Result } from '@/lib/result';
import { createClient } from '@/lib/supabase/server';
import { codeSchema, emailSchema, timezoneSchema } from './schema';
import { saveTimezone } from './timezone';

export async function sendAccessEmail(email: string, timezone: string): Promise<Result> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return fail('invalid', 'Escribe un correo válido, por ejemplo ana@correo.com.');

  const target = new URL('/auth/confirmar', (await headers()).get('origin') ?? 'http://localhost:3000');
  if (timezoneSchema.safeParse(timezone).success) target.searchParams.set('zona', timezone);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data,
    options: { emailRedirectTo: target.toString() },
  });
  if (!error) return { ok: true, data: undefined };
  if (error.status === 429) return fail('unavailable', 'Ya enviamos varios correos. Espera unos minutos e intenta de nuevo.');
  if (error.code === 'email_address_not_authorized') {
    return fail('invalid', 'Este servidor solo envía correos a su equipo. Configura un servicio de correo para abrirlo a más personas.');
  }
  console.error('sendAccessEmail', error.code, error.message);
  return fail('unavailable', 'No pudimos enviar el correo. Intenta de nuevo.');
}

export async function verifyCode(email: string, code: string, timezone: string): Promise<Result> {
  const parsedEmail = emailSchema.safeParse(email);
  const parsedCode = codeSchema.safeParse(code);
  if (!parsedEmail.success || !parsedCode.success) return fail('invalid', 'El código tiene al menos 6 números.');

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email: parsedEmail.data, token: parsedCode.data, type: 'email' });
  if (error?.code === 'otp_expired') return fail('invalid', 'El código no es correcto o ya venció.');
  if (error) {
    console.error('verifyCode', error.code, error.message);
    return fail('unavailable', 'No pudimos comprobar el código. Intenta de nuevo.');
  }
  await saveTimezone(supabase, timezone);
  redirect('/hoy');
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: 'local' });
  redirect('/entrar');
}

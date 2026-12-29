import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { saveTimezone } from '@/features/auth/timezone';
import { createClient } from '@/lib/supabase/server';

/** Destino del enlace que llega al correo. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get('code');
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      await saveTimezone(supabase, searchParams.get('zona'));
      redirect('/hoy');
    }
    console.error('confirmar', error.code, error.message);
  }
  redirect('/entrar?error=enlace');
}

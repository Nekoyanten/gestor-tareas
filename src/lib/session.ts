import 'server-only';
import { isAuthRetryableFetchError } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';
import { createClient } from './supabase/server';

/** Sesión actual o null. Se comprueba una vez por visita aunque varias partes la pidan. */
export const getSession = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (isAuthRetryableFetchError(error)) throw error; // sin conexión con Supabase no es lo mismo que sin sesión
  return data ? { supabase, userId: data.claims.sub } : null;
});

/** Para páginas: espera una visita real, porque la sesión no puede precargarse, y lleva a entrar si no existe. */
export async function requireSession() {
  await connection();
  return (await getSession()) ?? redirect('/entrar');
}

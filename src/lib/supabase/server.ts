import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { supabaseEnv } from '@/lib/env';
import type { Database } from './database.types';

const TIMEOUT = 10_000;

/** Actúa con la sesión de la persona, así que los permisos de la base de datos siempre se aplican. */
export async function createClient() {
  const store = await cookies();
  const { url, key } = supabaseEnv();
  return createServerClient<Database>(url, key, {
    // Un servicio caído debe mostrar «Reintentar» pronto, no dejar la pantalla cargando.
    db: { retry: false },
    global: { fetch: (input, init) => fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(TIMEOUT) }) },
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Un Server Component no puede escribir cookies. De eso se encarga proxy.ts.
        }
      },
    },
  });
}

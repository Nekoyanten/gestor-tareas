import { createServerClient } from '@supabase/ssr';
import { isAuthRetryableFetchError } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { supabaseEnv } from '@/lib/env';

/** Renueva la sesión y evita mostrar pantallas vacías a quien no ha entrado. La seguridad está en la base de datos. */
export async function proxy(request: NextRequest) {
  const { url, key } = supabaseEnv();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });
  const { data, error } = await supabase.auth.getClaims();

  // Las acciones (POST) responden por su cuenta cuando la sesión terminó, para no perder lo escrito.
  if (request.method !== 'GET' || isAuthRetryableFetchError(error)) return response;
  const { pathname } = request.nextUrl;
  const target = data
    ? pathname === '/' || pathname === '/entrar' ? '/hoy' : null
    : pathname === '/entrar' ? null : '/entrar';
  if (!target) return response;

  const redirect = NextResponse.redirect(new URL(target, request.url));
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export const config = {
  matcher: ['/((?!_next/|auth/|icon.svg|favicon.ico).*)'],
};

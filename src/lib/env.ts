/** Los nombres NEXT_PUBLIC_ se escriben completos porque Next.js los reemplaza al compilar. */
export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Faltan los datos de Supabase. Copia .env.example como .env.local y complétalo.');
  return { url, key };
}

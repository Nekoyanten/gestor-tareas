// Escribe .env.local con los datos del Supabase local. No pisa un archivo que ya exista.
import { execSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';

if (existsSync('.env.local')) {
  console.log('.env.local ya existe; no se cambió.');
} else {
  const output = execSync('npx supabase status -o json', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const { API_URL, PUBLISHABLE_KEY } = JSON.parse(output.slice(output.indexOf('{')));
  writeFileSync('.env.local', `NEXT_PUBLIC_SUPABASE_URL=${API_URL}\nNEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${PUBLISHABLE_KEY}\n`);
  console.log('.env.local listo.');
}

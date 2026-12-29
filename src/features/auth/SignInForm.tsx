'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { Button } from '@/components/Button';
import { fail, type Result } from '@/lib/result';
import { sendAccessEmail, verifyCode } from './actions';

const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const field = 'mt-1 h-12 w-full rounded-lg border border-control bg-surface px-3';

export function SignInForm({ initialError }: { initialError?: string }) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(initialError);
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<Result>, onSuccess?: () => void) =>
    startTransition(async () => {
      const result = await action().catch((e: unknown) => {
        // Next.js usa una excepción para redirigir: esa debe seguir su camino.
        if (e instanceof Error && 'digest' in e) throw e;
        return fail('unavailable', 'No hay conexión. Intenta de nuevo.');
      });
      if (!result) return;
      setError(result.ok ? undefined : result.message);
      if (result.ok) onSuccess?.();
    });

  const submitEmail = (event: FormEvent) => {
    event.preventDefault();
    run(() => sendAccessEmail(email, browserZone()), () => setSent(true));
  };
  const submitCode = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get('code'));
    run(() => verifyCode(email, code, browserZone()));
  };

  const alert = <p id="error" role="alert" className="mt-2 min-h-5 text-sm text-danger">{error}</p>;

  if (!sent) {
    return (
      <form onSubmit={submitEmail} noValidate>
        <h1 className="text-[1.75rem] font-semibold">Entra con tu correo</h1>
        <p className="mt-2 text-soft">Sin contraseña. Si es tu primera vez, tu cuenta se crea sola.</p>
        <label className="mt-8 block text-sm font-semibold" htmlFor="email">Correo</label>
        <input id="email" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} enterKeyHint="send"
          required autoFocus value={email} onChange={(e) => setEmail(e.target.value)}
          aria-describedby="error" aria-invalid={Boolean(error)} className={field} />
        {alert}
        <Button type="submit" disabled={pending} className="mt-4 w-full">{pending ? 'Enviando…' : 'Enviar correo'}</Button>
      </form>
    );
  }
  return (
    <form onSubmit={submitCode} noValidate>
      <h1 className="text-[1.75rem] font-semibold">Revisa tu correo</h1>
      <p className="mt-2 text-soft">Enviamos un mensaje a <strong className="font-semibold text-ink">{email}</strong>. Abre el enlace en este mismo navegador.</p>
      <label className="mt-8 block text-sm font-semibold" htmlFor="code">¿Trae un código? Escríbelo aquí</label>
      <input key="code" id="code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={10} required
        enterKeyHint="go" aria-describedby="error" aria-invalid={Boolean(error)} className={`${field} tracking-[0.3em]`} />
      {alert}
      <Button type="submit" disabled={pending} className="mt-4 w-full">{pending ? 'Un momento…' : 'Entrar'}</Button>
      <Button variant="quiet" disabled={pending} className="mt-2 w-full" onClick={() => { setSent(false); setError(undefined); }}>
        Usar otro correo o pedir uno nuevo
      </Button>
    </form>
  );
}

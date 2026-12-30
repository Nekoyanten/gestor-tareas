'use client';

import { Button } from '@/components/ui/Button';

export default function AppError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert">
      <h1 className="text-[2rem] leading-tight font-bold tracking-tight">Algo falló en esta pantalla</h1>
      <p className="mt-2 text-soft">Tus tareas siguen guardadas en este navegador.</p>
      <Button className="mt-6" onClick={() => retry()}>Reintentar</Button>
    </div>
  );
}

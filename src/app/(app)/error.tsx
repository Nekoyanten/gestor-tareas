'use client';

import { Button } from '@/components/Button';

export default function AppError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert">
      <h1 className="text-[1.75rem] font-semibold">No pudimos cargar tus tareas</h1>
      <p className="mt-2 text-soft">Tus datos están a salvo. Revisa tu conexión e intenta otra vez.</p>
      <Button className="mt-6" onClick={() => retry()}>Reintentar</Button>
    </div>
  );
}

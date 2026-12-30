'use client';

import type { ReactNode } from 'react';
import type { LocalDate } from '@/domain/dates';
import { downloadBackup } from '@/infra/backup';
import { useStore, useToday } from '@/infra/hooks';
import { clearData, type Data } from '@/infra/store';
import { Button } from '@/components/ui/Button';
import { TaskSkeleton } from '@/components/ui/TaskSkeleton';

/** Muestra el contenido cuando los datos están listos, y qué hacer si no se pueden leer. */
export function Loaded({ children }: { children: (data: Data, today: LocalDate) => ReactNode }) {
  const state = useStore();
  const today = useToday();
  if (!state || !today) return <TaskSkeleton />;
  if (state.status === 'ready') return children(state.data, today);
  return (
    <div role="alert" className="mt-8">
      <h2 className="text-lg font-semibold">No pudimos leer tus datos</h2>
      <p className="mt-2 text-soft">Siguen guardados, pero están incompletos o los cambió otro programa. Descarga una copia antes de empezar de nuevo.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button onClick={() => downloadBackup(today)}>Descargar copia</Button>
        <Button variant="danger" onClick={clearData}>Borrar y empezar de nuevo</Button>
      </div>
    </div>
  );
}
